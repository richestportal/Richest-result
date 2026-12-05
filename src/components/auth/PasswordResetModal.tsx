import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  X,
  Mail,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Loader2,
  RefreshCw,
  Eye,
  EyeOff,
  Lock,
  Sparkles,
  Flame,
  Check,
  ExternalLink
} from 'lucide-react';
import { sendInstitutionalPasswordReset } from '../../lib/firebase';

interface PasswordResetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessLogin?: (email?: string) => void;
  initialIdentifier?: string;
}

type Step = 'email_entry' | 'code_verification' | 'new_password' | 'completed';

export const PasswordResetModal: React.FC<PasswordResetModalProps> = ({
  isOpen,
  onClose,
  onSuccessLogin,
  initialIdentifier = ''
}) => {
  const [step, setStep] = useState<Step>('email_entry');
  const [emailOrId, setEmailOrId] = useState(initialIdentifier);
  const [resolvedEmail, setResolvedEmail] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [demoCode, setDemoCode] = useState<string | null>(null);

  // Step 2: Code
  const [verificationCode, setVerificationCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(60);
  const [isResending, setIsResending] = useState(false);

  // Step 3: New Password
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetToken, setResetToken] = useState('');

  // Status & Feedback
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [firebaseSentStatus, setFirebaseSentStatus] = useState<boolean | null>(null);

  // Initialize or reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep('email_entry');
      setEmailOrId(initialIdentifier || '');
      setError(null);
      setVerificationCode('');
      setNewPassword('');
      setConfirmPassword('');
      setDemoCode(null);
      setFirebaseSentStatus(null);
    }
  }, [isOpen, initialIdentifier]);

  // Countdown timer for resend
  useEffect(() => {
    let timer: any;
    if (step === 'code_verification' && resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, resendCooldown]);

  if (!isOpen) return null;

  // Validation checks for password
  const hasMinLength = newPassword.length >= 8;
  const hasUpper = /[A-Z]/.test(newPassword);
  const hasLower = /[a-z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecial = /[^A-Za-z0-9]/.test(newPassword);
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;
  const isPasswordValid = hasMinLength && hasUpper && hasLower && hasNumber && hasSpecial && passwordsMatch;

  const getPasswordStrength = () => {
    let score = 0;
    if (hasMinLength) score += 1;
    if (hasUpper) score += 1;
    if (hasLower) score += 1;
    if (hasNumber) score += 1;
    if (hasSpecial) score += 1;

    if (score <= 2) return { label: 'Weak', color: 'bg-rose-500', width: 'w-1/4', text: 'text-rose-600' };
    if (score === 3) return { label: 'Moderate', color: 'bg-amber-500', width: 'w-2/4', text: 'text-amber-600' };
    if (score === 4) return { label: 'Strong', color: 'bg-emerald-500', width: 'w-3/4', text: 'text-emerald-600' };
    return { label: 'Excellent', color: 'bg-emerald-600', width: 'w-full', text: 'text-emerald-700' };
  };

  // STEP 1: Verify Email & Dispatch Reset Request
  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanInput = emailOrId.trim();
    if (!cleanInput) {
      setError('Please provide your registered institutional email, matric number, or applicant ID.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      // 1. Call server verification endpoint
      const res = await fetch('/api/auth/request-password-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: cleanInput })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Unable to locate an account with this identifier.');
        setLoading(false);
        return;
      }

      setMaskedEmail(data.email || cleanInput);
      setResolvedEmail(data.rawEmail || cleanInput);
      setDemoCode(data.demoCode || null);

      // 2. Dispatch Firebase Authentication password reset email
      const firebaseRes = await sendInstitutionalPasswordReset(data.rawEmail || cleanInput);
      setFirebaseSentStatus(firebaseRes.firebaseAuthSent);

      // Progress to Step 2
      setResendCooldown(60);
      setStep('code_verification');
    } catch (err: any) {
      setError('Network or server connection issue. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: Verify Code
  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationCode.trim()) {
      setError('Please enter the 6-digit recovery code sent to your email.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/verify-reset-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: resolvedEmail,
          code: verificationCode.trim()
        })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Invalid or expired verification code.');
        setLoading(false);
        return;
      }

      setResetToken(data.resetToken);
      setStep('new_password');
    } catch (err) {
      setError('Failed to verify security code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Resend code
  const handleResendCode = async () => {
    if (resendCooldown > 0 || isResending) return;
    setIsResending(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/request-password-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: resolvedEmail || emailOrId })
      });
      const data = await res.json();
      if (data.success) {
        setDemoCode(data.demoCode || null);
        setResendCooldown(60);
        // Also re-trigger Firebase Auth
        await sendInstitutionalPasswordReset(resolvedEmail || emailOrId);
      } else {
        setError(data.error || 'Failed to resend recovery code.');
      }
    } catch {
      setError('Failed to resend recovery code.');
    } finally {
      setIsResending(false);
    }
  };

  // STEP 3: Complete Password Reset
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPasswordValid) {
      setError('Please ensure your new password satisfies all institutional security criteria.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: resolvedEmail,
          resetToken,
          newPassword
        })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Unable to update password. Recovery session may have timed out.');
        setLoading(false);
        return;
      }

      // Trigger celebratory confetti
      confetti({
        particleCount: 75,
        spread: 70,
        origin: { y: 0.6 }
      });

      setStep('completed');
    } catch (err) {
      setError('Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const strength = getPasswordStrength();

  return (
    <div
      id="password-reset-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        id="password-reset-modal-card"
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 dark:border-slate-800 overflow-hidden transition-all flex flex-col"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 px-6 py-5 text-white flex justify-between items-start shrink-0">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold border border-emerald-500/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Firebase Authentication & SIMS Recovery</span>
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">Institutional Password Recovery</h3>
            <p className="text-xs text-slate-300">
              Hajiya Rakiya Gerawa College of Health Sciences & Technology
            </p>
          </div>
          <button
            id="btn-close-password-reset"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stepper indicator */}
        <div className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-6 py-3">
          <div className="flex items-center justify-between">
            {/* Step 1 */}
            <div className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center transition-colors ${
                  step === 'email_entry'
                    ? 'bg-emerald-600 text-white ring-2 ring-emerald-300'
                    : step === 'code_verification' || step === 'new_password' || step === 'completed'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {step !== 'email_entry' ? <Check className="w-3.5 h-3.5" /> : '1'}
              </div>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 hidden sm:inline">
                Verify Email
              </span>
            </div>

            <div className="w-8 h-0.5 bg-slate-200 dark:bg-slate-700" />

            {/* Step 2 */}
            <div className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center transition-colors ${
                  step === 'code_verification'
                    ? 'bg-emerald-600 text-white ring-2 ring-emerald-300'
                    : step === 'new_password' || step === 'completed'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
                    : 'bg-slate-200 text-slate-500'
                }`}
              >
                {step === 'new_password' || step === 'completed' ? <Check className="w-3.5 h-3.5" /> : '2'}
              </div>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 hidden sm:inline">
                Security Code
              </span>
            </div>

            <div className="w-8 h-0.5 bg-slate-200 dark:bg-slate-700" />

            {/* Step 3 */}
            <div className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center transition-colors ${
                  step === 'new_password'
                    ? 'bg-emerald-600 text-white ring-2 ring-emerald-300'
                    : step === 'completed'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
                    : 'bg-slate-200 text-slate-500'
                }`}
              >
                {step === 'completed' ? <Check className="w-3.5 h-3.5" /> : '3'}
              </div>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 hidden sm:inline">
                New Password
              </span>
            </div>

            <div className="w-8 h-0.5 bg-slate-200 dark:bg-slate-700" />

            {/* Step 4 */}
            <div className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center transition-colors ${
                  step === 'completed' ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                }`}
              >
                4
              </div>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 hidden sm:inline">
                Complete
              </span>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto max-h-[75vh]">
          {/* Error Banner */}
          {error && (
            <div
              id="password-reset-error-banner"
              className="mb-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <div className="flex-1 leading-relaxed">{error}</div>
            </div>
          )}

          {/* STEP 1: EMAIL VERIFICATION */}
          {step === 'email_entry' && (
            <form onSubmit={handleRequestReset} className="space-y-4">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Mail className="w-4 h-4 text-emerald-600" />
                  <span>Step 1: Verify Institutional Email or ID</span>
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Enter your registered institutional email, matriculation number, or applicant reference. We will authenticate your profile and dispatch secure recovery credentials.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Email Address / Matriculation / Staff ID
                </label>
                <div className="relative">
                  <input
                    id="input-reset-email"
                    type="text"
                    value={emailOrId}
                    onChange={(e) => setEmailOrId(e.target.value)}
                    placeholder="e.g. fatima.umar@student.rgchst.edu.ng or RGCHST/NS/2025/0018"
                    autoFocus
                    required
                    className="w-full text-xs pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all shadow-xs"
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              {/* Quick suggestions for rapid demo/testing */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 space-y-2">
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block">
                  Quick Select Demo Profiles:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEmailOrId('fatima.umar@student.rgchst.edu.ng')}
                    className="text-[10px] px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 transition-colors cursor-pointer"
                  >
                    Student (Fatima Umar)
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmailOrId('RGCHST/NS/2025/0018')}
                    className="text-[10px] px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-teal-700 dark:text-teal-300 hover:bg-teal-50 transition-colors cursor-pointer"
                  >
                    Matric No (RGCHST/NS/2025/0018)
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmailOrId('lecturer@rgchst.edu.ng')}
                    className="text-[10px] px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 transition-colors cursor-pointer"
                  >
                    Faculty (Lecturer)
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmailOrId('applicant@email.com')}
                    className="text-[10px] px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-amber-700 dark:text-amber-300 hover:bg-amber-50 transition-colors cursor-pointer"
                  >
                    Applicant
                  </button>
                </div>
              </div>

              {/* Security info box */}
              <div className="p-3 bg-emerald-50/70 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800/40 text-emerald-900 dark:text-emerald-200 text-xs flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p className="text-[11px] leading-relaxed">
                  Your recovery request will trigger a Firebase Authentication reset email as well as generate an institutional 6-digit one-time code for immediate online recovery.
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="btn-submit-verify-email"
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Authenticating Identity...</span>
                    </>
                  ) : (
                    <>
                      <span>Verify & Send Recovery Code</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: ENTER VERIFICATION CODE */}
          {step === 'code_verification' && (
            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-emerald-600" />
                  <span>Step 2: Enter 6-Digit Security Code</span>
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  We have dispatched a verification code and Firebase recovery link to{' '}
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{maskedEmail}</span>.
                </p>
              </div>

              {/* Demo preview helper notification */}
              {demoCode && (
                <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/50 rounded-xl text-xs text-indigo-900 dark:text-indigo-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-indigo-700 dark:text-indigo-300">Generated Code:</span>
                    <span className="font-mono tracking-widest text-sm font-bold bg-white dark:bg-indigo-900 px-2.5 py-0.5 rounded-md border border-indigo-300 dark:border-indigo-700">
                      {demoCode}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setVerificationCode(demoCode)}
                    className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    Auto-fill
                  </button>
                </div>
              )}

              {/* Firebase status note */}
              {firebaseSentStatus && (
                <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Firebase Authentication email dispatched successfully to your registered inbox.</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  6-Digit Recovery PIN
                </label>
                <input
                  id="input-verification-code"
                  type="text"
                  maxLength={6}
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="• • • • • •"
                  autoFocus
                  required
                  className="w-full text-center tracking-[0.6em] font-mono text-xl py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-xs"
                />
                <span className="text-[10px] text-slate-400 mt-1 block text-center">
                  Enter the 6 numbers received via email or SMS
                </span>
              </div>

              {/* Resend link & timer */}
              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setStep('email_entry')}
                  className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change Email</span>
                </button>

                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={resendCooldown > 0 || isResending}
                  className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium disabled:opacity-50 disabled:no-underline flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isResending ? 'animate-spin' : ''}`} />
                  <span>
                    {resendCooldown > 0 ? `Resend Code in ${resendCooldown}s` : 'Resend Recovery Code'}
                  </span>
                </button>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="btn-verify-security-code"
                  type="submit"
                  disabled={loading || verificationCode.length < 6}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying Code...</span>
                    </>
                  ) : (
                    <>
                      <span>Verify & Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: CREATE NEW PASSWORD */}
          {step === 'new_password' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Lock className="w-4 h-4 text-emerald-600" />
                  <span>Step 3: Create New Secure Password</span>
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Set a strong institutional password for <span className="font-semibold text-slate-800 dark:text-slate-200">{resolvedEmail}</span>.
                </p>
              </div>

              {/* New Password Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="input-new-password"
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    autoFocus
                    required
                    className="w-full text-xs pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-xs"
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-400 hover:text-slate-600 absolute right-3.5 top-3 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Password Strength Meter */}
              {newPassword.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Security Strength:</span>
                    <span className={`font-bold ${strength.text}`}>{strength.label}</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-300 ${strength.color} ${strength.width}`} />
                  </div>
                </div>
              )}

              {/* Confirm Password Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    id="input-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    required
                    className="w-full text-xs pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-xs"
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="text-slate-400 hover:text-slate-600 absolute right-3.5 top-3 cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Security Checklist */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 space-y-1.5 text-[11px]">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Institutional Password Requirements:
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <div className={`flex items-center gap-1.5 ${hasMinLength ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-slate-400'}`}>
                    <CheckCircle2 className={`w-3.5 h-3.5 ${hasMinLength ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span>8+ characters</span>
                  </div>
                  <div className={`flex items-center gap-1.5 ${hasUpper ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-slate-400'}`}>
                    <CheckCircle2 className={`w-3.5 h-3.5 ${hasUpper ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span>Uppercase (A-Z)</span>
                  </div>
                  <div className={`flex items-center gap-1.5 ${hasLower ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-slate-400'}`}>
                    <CheckCircle2 className={`w-3.5 h-3.5 ${hasLower ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span>Lowercase (a-z)</span>
                  </div>
                  <div className={`flex items-center gap-1.5 ${hasNumber ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-slate-400'}`}>
                    <CheckCircle2 className={`w-3.5 h-3.5 ${hasNumber ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span>Number (0-9)</span>
                  </div>
                  <div className={`flex items-center gap-1.5 ${hasSpecial ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-slate-400'}`}>
                    <CheckCircle2 className={`w-3.5 h-3.5 ${hasSpecial ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span>Special character</span>
                  </div>
                  <div className={`flex items-center gap-1.5 ${passwordsMatch ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-slate-400'}`}>
                    <CheckCircle2 className={`w-3.5 h-3.5 ${passwordsMatch ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span>Passwords match</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="btn-complete-password-reset"
                  type="submit"
                  disabled={loading || !isPasswordValid}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Updating Credentials...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Save New Password</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* STEP 4: SUCCESS & DONE */}
          {step === 'completed' && (
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/80 border-2 border-emerald-500 text-emerald-600 mx-auto flex items-center justify-center animate-bounce">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-1.5">
                <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Password Reset Successfully!
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  Your credentials have been securely updated across Firebase Authentication and the College SIMS portal.
                </p>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-left text-xs space-y-1">
                <div className="flex justify-between text-slate-600 dark:text-slate-300 text-[11px]">
                  <span>Account:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{resolvedEmail}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300 text-[11px]">
                  <span>Security Protocol:</span>
                  <span className="font-semibold text-emerald-600">Firebase Auth + SIMS</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300 text-[11px]">
                  <span>Timestamp:</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300">{new Date().toLocaleTimeString()}</span>
                </div>
              </div>

              <div className="pt-3">
                <button
                  id="btn-proceed-to-login"
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onSuccessLogin) {
                      onSuccessLogin(resolvedEmail);
                    }
                  }}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Proceed to Institutional Login</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
