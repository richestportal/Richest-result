import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { PasswordResetModal } from './PasswordResetModal';
import {
  X,
  Lock,
  Shield,
  AlertCircle,
  KeyRound,
  GraduationCap,
  Briefcase,
  FileCheck,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: string) => void;
}

type LoginTab = 'super_admin' | 'student' | 'staff' | 'applicant';

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onNavigate }) => {
  const { loginSuperAdmin, loginStudent, loginStaff, loginApplicant } = useAuth();
  const [activeTab, setActiveTab] = useState<LoginTab>('super_admin');

  // Super Admin / Staff form state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Student form state
  const [studentRegNo, setStudentRegNo] = useState('RGCHST/NS/2025/0018');

  // Staff form state
  const [staffId, setStaffId] = useState('RGCHST/STAFF/004');

  // Applicant form state
  const [appNumber, setAppNumber] = useState('RGCHST/APP/2026/000101');

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [passwordResetOpen, setPasswordResetOpen] = useState(false);

  if (!isOpen) return null;

  const handleSuperAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError('Please enter your Super Admin Email or Admin ID and Password.');
      return;
    }

    setError(null);
    setLoading(true);

    const result = await loginSuperAdmin(identifier.trim(), password);
    setLoading(false);

    if (result.ok) {
      onClose();
      onNavigate('admin_portal');
    } else {
      setError(result.error || 'Invalid Super Admin credentials. Please check your Email/ID and password.');
    }
  };

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentRegNo.trim()) {
      setError('Please enter your Matriculation or Registration Number.');
      return;
    }

    setError(null);
    setLoading(true);

    const result = await loginStudent(studentRegNo.trim());
    setLoading(false);

    if (result.ok) {
      onClose();
      onNavigate('student_portal');
    } else {
      setError(result.error || 'Student registration number not found. Verify your ID card or admission slip.');
    }
  };

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffId.trim()) {
      setError('Please enter your Staff ID or registered institutional email.');
      return;
    }

    setError(null);
    setLoading(true);

    const result = await loginStaff(staffId.trim(), password);
    setLoading(false);

    if (result.ok) {
      onClose();
      onNavigate('staff_portal');
    } else {
      setError(result.error || 'Staff member record not found.');
    }
  };

  const handleApplicantLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appNumber.trim()) {
      setError('Please enter your Application Number (e.g., RGCHST/APP/2026/000101).');
      return;
    }

    setError(null);
    setLoading(true);

    const result = await loginApplicant(appNumber.trim());
    setLoading(false);

    if (result.ok) {
      onClose();
      onNavigate('applicant_portal');
    } else {
      setError(result.error || 'Application number not found. Verify your application slip.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 px-6 py-5 text-white flex justify-between items-start">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-medium border border-emerald-500/30">
              <Lock className="w-3 h-3" /> Institutional Portals
            </div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-400" />
              <span>RICHEST Secure Sign-In</span>
            </h3>
            <p className="text-xs text-slate-300">
              Select your institutional role to access exams, records, or administration
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close login modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Portal Role Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-1.5 gap-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => { setActiveTab('super_admin'); setError(null); }}
            className={`flex-1 py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'super_admin'
                ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-xs border border-slate-200 dark:border-slate-700 font-extrabold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span className="truncate">Super Admin</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('student'); setError(null); }}
            className={`flex-1 py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'student'
                ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-xs border border-slate-200 dark:border-slate-700 font-extrabold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span className="truncate">Student CBT</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('staff'); setError(null); }}
            className={`flex-1 py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'staff'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs border border-slate-200 dark:border-slate-700 font-extrabold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span className="truncate">Staff</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('applicant'); setError(null); }}
            className={`flex-1 py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'applicant'
                ? 'bg-white dark:bg-slate-800 text-amber-600 dark:text-amber-400 shadow-xs border border-slate-200 dark:border-slate-700 font-extrabold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <FileCheck className="w-3.5 h-3.5" />
            <span className="truncate">Applicant</span>
          </button>
        </div>

        {/* Login Form Body */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* TAB 1: Super Admin */}
          {activeTab === 'super_admin' && (
            <form onSubmit={handleSuperAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Super Admin Email or Admin ID
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="superadmin@richest.edu.ng"
                  autoFocus
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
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
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 rounded-lg text-xs shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    <span>Sign In to Super Admin CPanel</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* TAB 2: Student CBT & Academic Portal */}
          {activeTab === 'student' && (
            <form onSubmit={handleStudentLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Student Registration / Matriculation Number
                </label>
                <input
                  type="text"
                  value={studentRegNo}
                  onChange={(e) => setStudentRegNo(e.target.value)}
                  placeholder="e.g. RGCHST/NS/2025/0018"
                  autoFocus
                  className="w-full text-xs font-mono font-bold px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 uppercase"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Enter your official matriculation or registration number as issued on your ID card.
                </p>
              </div>

              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800/60 text-xs text-emerald-900 dark:text-emerald-200 space-y-1.5">
                <p className="font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Quick CBT Access Roster:
                </p>
                <div className="flex flex-wrap gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setStudentRegNo('RGCHST/NS/2025/0018')}
                    className="text-[11px] font-mono px-2 py-0.5 bg-white dark:bg-slate-800 rounded border border-emerald-300 dark:border-emerald-700 font-bold hover:bg-emerald-100 cursor-pointer text-emerald-800 dark:text-emerald-300"
                  >
                    RGCHST/NS/2025/0018 (Fatima Umar)
                  </button>
                  <button
                    type="button"
                    onClick={() => setStudentRegNo('RGCHST/CHE/2025/0045')}
                    className="text-[11px] font-mono px-2 py-0.5 bg-white dark:bg-slate-800 rounded border border-emerald-300 dark:border-emerald-700 font-bold hover:bg-emerald-100 cursor-pointer text-emerald-800 dark:text-emerald-300"
                  >
                    RGCHST/CHE/2025/0045 (Usman Kabir)
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 rounded-lg text-xs shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <GraduationCap className="w-4 h-4" />
                    <span>Launch Student CBT & Academic Portal</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* TAB 3: Staff Portal */}
          {activeTab === 'staff' && (
            <form onSubmit={handleStaffLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Staff ID or Institutional Email
                </label>
                <input
                  type="text"
                  value={staffId}
                  onChange={(e) => setStaffId(e.target.value)}
                  placeholder="e.g. RGCHST/STAFF/004"
                  autoFocus
                  className="w-full text-xs font-mono font-bold px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 uppercase"
                />
              </div>

              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl border border-indigo-200 dark:border-indigo-800/60 text-xs text-indigo-900 dark:text-indigo-200 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  Staff Members:
                </p>
                <button
                  type="button"
                  onClick={() => setStaffId('RGCHST/STAFF/004')}
                  className="text-[11px] font-mono px-2 py-0.5 bg-white dark:bg-slate-800 rounded border border-indigo-300 dark:border-indigo-700 font-bold hover:bg-indigo-100 cursor-pointer text-indigo-800 dark:text-indigo-300"
                >
                  RGCHST/STAFF/004 (Hajiya Amina Bello)
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-700 hover:bg-indigo-800 text-white font-semibold py-2.5 rounded-lg text-xs shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Briefcase className="w-4 h-4" />
                    <span>Enter Academic Staff Portal</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* TAB 4: Applicant Desk */}
          {activeTab === 'applicant' && (
            <form onSubmit={handleApplicantLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Application Number
                </label>
                <input
                  type="text"
                  value={appNumber}
                  onChange={(e) => setAppNumber(e.target.value)}
                  placeholder="e.g. RGCHST/APP/2026/000101"
                  autoFocus
                  className="w-full text-xs font-mono font-bold px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500 uppercase"
                />
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  Sample Applicant:
                </p>
                <button
                  type="button"
                  onClick={() => setAppNumber('RGCHST/APP/2026/000101')}
                  className="text-[11px] font-mono px-2 py-0.5 bg-white dark:bg-slate-800 rounded border border-amber-300 dark:border-amber-700 font-bold hover:bg-amber-100 cursor-pointer text-amber-800 dark:text-amber-300"
                >
                  RGCHST/APP/2026/000101 (Dr. Mansur Gerawa)
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2.5 rounded-lg text-xs shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <FileCheck className="w-4 h-4" />
                    <span>Check Admission & Open Desk</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Password Reset Modal for Super Admin */}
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
