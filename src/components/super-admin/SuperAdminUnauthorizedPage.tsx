import React from 'react';
import { ShieldAlert, Home, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SuperAdminUnauthorizedPageProps {
  onExitToPublic: () => void;
}

export const SuperAdminUnauthorizedPage: React.FC<SuperAdminUnauthorizedPageProps> = ({
  onExitToPublic
}) => {
  const { logout, clearAuthNotices } = useAuth();

  const handleReturnToLogin = async () => {
    await logout();
    clearAuthNotices();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center shadow-xs space-y-5">
        <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-mono uppercase tracking-wider text-red-700 font-semibold">
            HTTP 403 • Access Restricted
          </p>
          <h1 className="text-xl font-bold text-slate-900">
            Unauthorized Access
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Your current session or account does not hold verified Super Administrator privileges on the backend. Access to the RICHEST Super Admin Control Panel is denied.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
          <button
            type="button"
            onClick={handleReturnToLogin}
            className="px-4 py-2.5 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Super Admin Sign In</span>
          </button>
          <button
            type="button"
            onClick={onExitToPublic}
            className="px-4 py-2.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Return to Website</span>
          </button>
        </div>
      </div>
    </div>
  );
};
