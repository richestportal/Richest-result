import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Clock,
  Terminal,
  ArrowLeft,
  KeyRound
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SuperAdminLoginPageProps {
  onExitToPublic: () => void;
}

interface ProvisionStatus {
  provisioned: boolean;
  mode: 'database' | 'env' | 'unprovisioned';
  activeAdminCount: number;
  sessionTtlSeconds: number;
}

export const SuperAdminLoginPage: React.FC<SuperAdminLoginPageProps> = ({ onExitToPublic }) => {
  const { loginSuperAdmin, sessionExpired, clearAuthNotices } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [provisionStatus, setProvisionStatus] = useState<ProvisionStatus | null>(null);

  useEffect(() => {
    let active = true;
    const checkStatus = async () => {
      try {
        const res = await fetch('/api/super-admin/status');
        if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
          const data = await res.json();
          if (active) setProvisionStatus(data);
        }
      } catch {
        // Leave null on transient network error
      } finally {
        if (active) setStatusLoading(false);
      }
    };
    checkStatus();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    clearAuthNotices();

    if (!identifier.trim() || !password) {
      setError('Enter both your Super Admin email or ID and password.');
      return;
    }

    setSubmitting(true);
    const result = await loginSuperAdmin(identifier.trim(), password);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || 'Authentication failed.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Institutional Bar */}
      <header className="bg-[#062E22] text-white border-b border-emerald-900/60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-800/80 border border-emerald-600/50 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-emerald-200" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300 truncate">
                RICHEST Kano
              </p>
              <h1 className="text-sm font-bold text-white truncate">
                Super Admin Control Panel
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={onExitToPublic}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-100 hover:text-white px-3 py-1.5 rounded-lg border border-emerald-700/70 hover:bg-emerald-900/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>College Website</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 uppercase tracking-wider">
                <Lock className="w-3.5 h-3.5" />
                <span>Restricted Executive Route</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                Super Admin Sign In
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Hajiya Rakiya Gerawa College of Health Science and Technology Kano (RICHEST). Authorized Super Administrators only.
              </p>
            </div>

            {sessionExpired && (
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Session Expired</p>
                  <p className="text-amber-800 mt-0.5">
                    Your Super Admin session timed out for security. Please sign in again.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {!statusLoading && provisionStatus && !provisionStatus.provisioned && (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-2.5">
                <div className="flex items-center gap-2 font-semibold text-slate-900">
                  <Terminal className="w-4 h-4 text-emerald-800 shrink-0" />
                  <span>Secure Account Provisioning Required</span>
                </div>
                <p className="leading-relaxed text-slate-600">
                  Public Super Admin registration is disabled and no default password exists. Configure an authorized Super Admin credential on the server using one of these procedures:
                </p>
                <ol className="list-decimal pl-4 space-y-1.5 text-slate-700">
                  <li>
                    Set <code className="font-mono text-[11px] bg-white border border-slate-200 px-1 py-0.5 rounded">SUPER_ADMIN_PASSWORD</code> (and optionally <code className="font-mono text-[11px] bg-white border border-slate-200 px-1 py-0.5 rounded">SUPER_ADMIN_EMAIL</code>) in server environment secrets.
                  </li>
                  <li>
                    Or run the server CLI utility: <code className="font-mono text-[11px] bg-white border border-slate-200 px-1 py-0.5 rounded">npx tsx server/provision_super_admin.ts</code>
                  </li>
                </ol>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="super-admin-identifier"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Super Admin Email or Admin ID
                </label>
                <input
                  id="super-admin-identifier"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="wizardmaster979@gmail.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                />
              </div>

              <div>
                <label
                  htmlFor="super-admin-password"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="super-admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter provisioned password"
                    className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-lg bg-[#062E22] hover:bg-[#0A4030] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {submitting ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <KeyRound className="w-4 h-4" />
                )}
                <span>{submitting ? 'Verifying Authorization...' : 'Sign In to Super Admin'}</span>
              </button>
            </form>
          </div>

          <p className="text-center text-[11px] text-slate-500">
            All Super Admin authentication events are verified on the backend and recorded in the institutional audit log.
          </p>
        </div>
      </main>
    </div>
  );
};
