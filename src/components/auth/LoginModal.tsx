import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { BiometricAuthModal } from './BiometricAuthModal';
import { PasswordResetModal } from './PasswordResetModal';
import {
  X,
  Lock,
  Mail,
  GraduationCap,
  Shield,
  Stethoscope,
  Briefcase,
  Award,
  DollarSign,
  FileCheck,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Fingerprint,
  ScanFace,
  Zap,
  Smartphone
} from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: string) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onNavigate }) => {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRoleTab, setSelectedRoleTab] = useState<'student' | 'staff' | 'admin'>('student');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [biometricModalOpen, setBiometricModalOpen] = useState(false);
  const [biometricRole, setBiometricRole] = useState<'student' | 'staff'>('student');
  const [passwordResetOpen, setPasswordResetOpen] = useState(false);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier) {
      setError('Please enter your Email, Matric Number, or Staff ID.');
      return;
    }

    setError(null);
    setLoading(true);

    const success = await login(identifier);
    setLoading(false);

    if (success) {
      onClose();
      // Redirect based on selected tab or role
      if (selectedRoleTab === 'student') onNavigate('student_portal');
      else if (selectedRoleTab === 'staff') onNavigate('staff_portal');
      else onNavigate('admin_portal');
    } else {
      setError('Invalid credentials. Please verify your Email or ID and try again.');
    }
  };

  const handleQuickDemoLogin = async (role: UserRole, targetView: string) => {
    setLoading(true);
    setError(null);
    const success = await login('', role);
    setLoading(false);
    if (success) {
      onClose();
      onNavigate(targetView);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 px-6 py-5 text-white flex justify-between items-start">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-medium border border-emerald-500/30">
              <Lock className="w-3 h-3" /> Secure Institutional Login
            </div>
            <h3 className="text-lg font-bold text-white">RGCHST Portal Access</h3>
            <p className="text-xs text-slate-300">
              Select your portal and enter your registered credentials
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role Tabs */}
        <div className="grid grid-cols-3 border-b border-slate-200 text-xs font-semibold text-center bg-slate-50">
          <button
            onClick={() => setSelectedRoleTab('student')}
            className={`py-3 px-2 flex items-center justify-center gap-1.5 border-b-2 transition-colors ${selectedRoleTab === 'student' ? 'border-emerald-600 text-emerald-800 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <GraduationCap className="w-4 h-4 text-emerald-600" />
            <span>Student</span>
          </button>
          <button
            onClick={() => setSelectedRoleTab('staff')}
            className={`py-3 px-2 flex items-center justify-center gap-1.5 border-b-2 transition-colors ${selectedRoleTab === 'staff' ? 'border-emerald-600 text-emerald-800 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <Briefcase className="w-4 h-4 text-teal-600" />
            <span>Staff / Faculty</span>
          </button>
          <button
            onClick={() => setSelectedRoleTab('admin')}
            className={`py-3 px-2 flex items-center justify-center gap-1.5 border-b-2 transition-colors ${selectedRoleTab === 'admin' ? 'border-emerald-600 text-emerald-800 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <Shield className="w-4 h-4 text-indigo-600" />
            <span>Executive / Admin</span>
          </button>
        </div>

        {/* Login Form */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Instant Mobile Biometric Login Banner */}
          <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white flex items-center justify-between border border-emerald-800 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                {selectedRoleTab === 'staff' ? <ScanFace className="w-4 h-4" /> : <Fingerprint className="w-4 h-4" />}
              </div>
              <div>
                <div className="text-[11px] font-bold text-emerald-300 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-emerald-400" />
                  <span>Mobile Biometric Login</span>
                </div>
                <div className="text-[10px] text-slate-300">
                  Touch ID • Face Recognition • Passkey
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setBiometricRole(selectedRoleTab === 'staff' ? 'staff' : 'student');
                setBiometricModalOpen(true);
              }}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-xs transition-all flex items-center gap-1 cursor-pointer"
            >
              <span>Scan & Sign In</span>
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {selectedRoleTab === 'student' ? 'Email or Matric / Application Number' : selectedRoleTab === 'staff' ? 'Official Staff Email or Staff ID' : 'Administrator Email'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    selectedRoleTab === 'student'
                      ? 'e.g. fatima.umar@student.rgchst.edu.ng or RGCHST/NS/2025/0018'
                      : selectedRoleTab === 'staff'
                      ? 'e.g. lecturer@rgchst.edu.ng or RGCHST/STAFF/009'
                      : 'e.g. admin@rgchst.edu.ng'
                  }
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <button
                  type="button"
                  id="btn-forgot-password"
                  onClick={() => setPasswordResetOpen(true)}
                  className="text-[11px] text-emerald-600 hover:text-emerald-700 hover:underline font-medium cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 rounded-lg text-xs shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>Sign In to {selectedRoleTab.toUpperCase()} Portal</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Access Badges */}
          <div className="pt-3 border-t border-slate-100">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2 text-center">
              Quick 1-Click Instant Demo Login
            </p>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('student', 'student_portal')}
                className="p-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-left transition-colors flex items-center gap-1.5"
              >
                <GraduationCap className="w-4 h-4 text-emerald-700 shrink-0" />
                <span className="truncate font-medium text-[11px]">Nursing Student</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoLogin('applicant', 'applicant_portal')}
                className="p-2 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 text-left transition-colors flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4 text-sky-700 shrink-0" />
                <span className="truncate font-medium text-[11px]">Admitted Applicant</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoLogin('lecturer', 'staff_portal')}
                className="p-2 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 text-left transition-colors flex items-center gap-1.5"
              >
                <Briefcase className="w-4 h-4 text-teal-700 shrink-0" />
                <span className="truncate font-medium text-[11px]">Lecturer / Faculty</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoLogin('hod', 'staff_portal')}
                className="p-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 text-left transition-colors flex items-center gap-1.5"
              >
                <Award className="w-4 h-4 text-indigo-700 shrink-0" />
                <span className="truncate font-medium text-[11px]">HOD Nursing</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoLogin('provost', 'provost_portal')}
                className="p-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 text-left transition-colors flex items-center gap-1.5"
              >
                <Award className="w-4 h-4 text-blue-700 shrink-0" />
                <span className="truncate font-medium text-[11px]">Provost & CEO</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIdentifier('admin1');
                  setPassword('Yakasai123@');
                  setSelectedRoleTab('admin');
                }}
                className="p-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-left transition-colors flex items-center gap-1.5 col-span-2"
              >
                <KeyRound className="w-4 h-4 text-amber-700 shrink-0" />
                <div className="flex justify-between items-center w-full">
                  <span className="font-bold text-[11px]">Super Admin Login: admin1</span>
                  <span className="text-[10px] bg-amber-200/80 px-1.5 py-0.5 rounded font-mono">Pass: Yakasai123@</span>
                </div>
              </button>
            </div>
          </div>

          <div className="pt-2 text-center">
            <p className="text-xs text-slate-500">
              New applicant?{' '}
              <button
                onClick={() => { onClose(); onNavigate('admission_wizard'); }}
                className="text-emerald-700 font-semibold hover:underline"
              >
                Start New Online Application
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* Biometric Scan Modal */}
      <BiometricAuthModal
        isOpen={biometricModalOpen}
        onClose={() => setBiometricModalOpen(false)}
        onNavigate={(view) => {
          setBiometricModalOpen(false);
          onClose();
          onNavigate(view);
        }}
        defaultRole={biometricRole}
      />

      {/* Password Reset Modal with Firebase Authentication integration */}
      <PasswordResetModal
        isOpen={passwordResetOpen}
        onClose={() => setPasswordResetOpen(false)}
        initialIdentifier={identifier}
        onSuccessLogin={(resolvedEmail) => {
          if (resolvedEmail) {
            setIdentifier(resolvedEmail);
          }
          setPasswordResetOpen(false);
        }}
      />
    </div>
  );
};
