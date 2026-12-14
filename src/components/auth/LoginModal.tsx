import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { PasswordResetModal } from './PasswordResetModal';
import {
  X,
  Lock,
  Shield,
  AlertCircle,
  KeyRound
} from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: string) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onNavigate }) => {
  const { loginSuperAdmin } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [passwordResetOpen, setPasswordResetOpen] = useState(false);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 px-6 py-5 text-white flex justify-between items-start">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-medium border border-emerald-500/30">
              <Lock className="w-3 h-3" /> Super Admin Authentication
            </div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-400" />
              <span>Super Admin CPanel Login</span>
            </h3>
            <p className="text-xs text-slate-300">
              Authorized college administrator access only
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

        {/* Login Form */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Admin Email or Admin ID
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter Super Admin email or ID"
                autoFocus
                className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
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
        </div>
      </div>

      {/* Password Reset Modal */}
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
