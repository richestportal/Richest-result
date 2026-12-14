import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SuperAdminLoginPage } from './SuperAdminLoginPage';
import { SuperAdminUnauthorizedPage } from './SuperAdminUnauthorizedPage';
import { SuperAdminCPanelLayout } from './SuperAdminCPanelLayout';

interface SuperAdminRouteShellProps {
  onExitToPublic: () => void;
}

export const SuperAdminRouteShell: React.FC<SuperAdminRouteShellProps> = ({
  onExitToPublic
}) => {
  const { isLoading, authStatus, user } = useAuth();

  if (isLoading || authStatus === 'loading') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-11 h-11 rounded-xl bg-[#062E22] text-emerald-200 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 animate-pulse" />
          </div>
          <p className="text-sm font-semibold text-slate-900">
            Verifying Super Admin Session...
          </p>
          <p className="text-xs text-slate-500">
            Checking backend authorization credentials
          </p>
        </div>
      </div>
    );
  }

  if (authStatus === 'unauthorized') {
    return <SuperAdminUnauthorizedPage onExitToPublic={onExitToPublic} />;
  }

  if (authStatus !== 'authenticated' || user?.role !== 'super_admin') {
    return <SuperAdminLoginPage onExitToPublic={onExitToPublic} />;
  }

  return <SuperAdminCPanelLayout onExitToPublic={onExitToPublic} />;
};
