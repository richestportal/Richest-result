import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  UserCog,
  Users,
  BookOpen,
  MonitorCheck,
  Eye,
  Award,
  FileText,
  Settings,
  Database,
  ShieldAlert,
  Activity,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  ExternalLink,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SUPER_ADMIN_NAV_ITEMS, SuperAdminModuleKey } from './types';
import { SuperAdminOverview } from './SuperAdminOverview';
import { AdminManagementView } from './AdminManagementView';
import { StudentManagementView } from './StudentManagementView';
import { AcademicManagementView } from './AcademicManagementView';
import { CBTManagementView } from './CBTManagementView';
import { ExamMonitoringView } from './ExamMonitoringView';
import { ResultsManagementView } from './ResultsManagementView';
import { DocumentManagementView } from './DocumentManagementView';
import { SystemSettingsView } from './SystemSettingsView';
import { DatabaseBackupView } from './DatabaseBackupView';
import { SecurityAuditCentreView } from '../admin/cpanel/views/SecurityAuditCentreView';
import { Level100StudentsView } from '../public/Level100StudentsView';
import { SystemHealthIntegrationsView } from './SystemHealthIntegrationsView';
import { ComingSoonModuleView } from './ComingSoonModuleView';

interface SuperAdminCPanelLayoutProps {
  onExitToPublic: () => void;
}

const MODULE_ICONS: Record<SuperAdminModuleKey, React.ComponentType<{ className?: string }>> = {
  overview: LayoutDashboard,
  admin_management: UserCog,
  student_management: Users,
  level100_roster: GraduationCap,
  academic_management: BookOpen,
  cbt_management: MonitorCheck,
  exam_monitoring: Eye,
  results_management: Award,
  document_management: FileText,
  system_settings: Settings,
  database_backup: Database,
  security_audit_logs: ShieldAlert,
  system_health: Activity
};

function formatRemainingTime(expiresAt: number | null): string {
  if (!expiresAt) return 'Active';
  const diffSec = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  return `${mins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
}

export const SuperAdminCPanelLayout: React.FC<SuperAdminCPanelLayoutProps> = ({
  onExitToPublic
}) => {
  const { user, sessionExpiresAt, logout } = useAuth();
  const [activeModule, setActiveModule] = useState<SuperAdminModuleKey>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [countdownLabel, setCountdownLabel] = useState(() => formatRemainingTime(sessionExpiresAt));

  useEffect(() => {
    setCountdownLabel(formatRemainingTime(sessionExpiresAt));
    if (!sessionExpiresAt) return;
    const interval = window.setInterval(() => {
      setCountdownLabel(formatRemainingTime(sessionExpiresAt));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [sessionExpiresAt]);

  const currentItem =
    SUPER_ADMIN_NAV_ITEMS.find((item) => item.key === activeModule) || SUPER_ADMIN_NAV_ITEMS[0];

  const handleSelectModule = (key: SuperAdminModuleKey) => {
    setActiveModule(key);
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    setLoggingOut(false);
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#062E22] text-emerald-50">
      {/* Brand Block */}
      <div className="h-16 px-5 border-b border-emerald-900/70 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-emerald-800/80 border border-emerald-600/40 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-emerald-200" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-emerald-300 truncate">
              RICHEST Kano
            </p>
            <p className="text-sm font-bold text-white truncate">
              Super Admin CPanel
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-900/60 cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* 12 Primary Modules */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Super Admin Navigation">
        {SUPER_ADMIN_NAV_ITEMS.map((item) => {
          const Icon = MODULE_ICONS[item.key];
          const isActive = activeModule === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleSelectModule(item.key)}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-left text-[13px] font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-emerald-800/90 text-white font-semibold'
                  : 'text-emerald-100/80 hover:text-white hover:bg-emerald-900/60'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-emerald-300' : 'text-emerald-300/70'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {!item.implemented && (
                <span className="text-[10px] text-emerald-300/75 font-normal shrink-0">
                  Soon
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* 13th Item: Logout */}
      <div className="p-3 border-t border-emerald-900/70 shrink-0">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-semibold text-emerald-100 hover:text-white hover:bg-red-950/60 transition-colors cursor-pointer disabled:opacity-60"
        >
          <LogOut className="w-4 h-4 text-emerald-300 shrink-0" />
          <span>{loggingOut ? 'Signing Out...' : 'Logout'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex overflow-x-hidden">
      {/* Desktop Fixed Forest-Green Sidebar */}
      <aside className="hidden lg:block w-[268px] shrink-0 border-r border-emerald-950 print:hidden">
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Slide-over Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex print:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-[272px] max-w-[85vw] h-full z-10 shadow-xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main White/Light Content Area */}
      <div className="flex-1 min-w-0 flex flex-col overflow-x-hidden">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2.5 sm:gap-4 sticky top-0 z-20 print:hidden">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-slate-500 min-w-0">
              <span className="hidden sm:inline font-medium text-slate-500">Super Admin</span>
              <span className="hidden sm:inline text-slate-300">/</span>
              <span className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                {currentItem.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Desktop Admin info */}
            <div className="hidden sm:flex items-center gap-2.5 text-right pr-3 border-r border-slate-200">
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  {user?.fullName || 'Super Administrator'}
                </p>
                <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                  Session: {countdownLabel}
                </p>
              </div>
              {user?.passportUrl ? (
                <img
                  src={user.passportUrl}
                  alt={user.fullName || 'Super Administrator'}
                  className="w-9 h-9 rounded-full object-cover object-top border border-emerald-700/30 shadow-xs shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[#062E22] text-emerald-100 flex items-center justify-center text-xs font-bold shrink-0">
                  {(user?.fullName || 'SA')
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((n) => n[0]?.toUpperCase())
                    .join('')}
                </div>
              )}
            </div>

            {/* Mobile Admin Avatar */}
            {user?.passportUrl && (
              <img
                src={user.passportUrl}
                alt={user.fullName || 'Super Administrator'}
                className="sm:hidden w-7 h-7 rounded-full object-cover object-top border border-emerald-700/30 shrink-0"
              />
            )}

            <button
              type="button"
              onClick={onExitToPublic}
              className="px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main className="flex-1 p-3 sm:p-6 lg:p-8 overflow-x-hidden min-w-0">
          <div className="max-w-7xl mx-auto">
            {activeModule === 'overview' ? (
              <SuperAdminOverview />
            ) : activeModule === 'admin_management' ? (
              <AdminManagementView />
            ) : activeModule === 'student_management' ? (
              <StudentManagementView />
            ) : activeModule === 'level100_roster' ? (
              <Level100StudentsView
                onNavigate={() => setActiveModule('student_management')}
                isCpanelMode={true}
                backLabel="Back to Student Management"
              />
            ) : activeModule === 'academic_management' ? (
              <AcademicManagementView />
            ) : activeModule === 'cbt_management' ? (
              <CBTManagementView />
            ) : activeModule === 'exam_monitoring' ? (
              <ExamMonitoringView />
            ) : activeModule === 'results_management' ? (
              <ResultsManagementView />
            ) : activeModule === 'document_management' ? (
              <DocumentManagementView />
            ) : activeModule === 'system_settings' ? (
              <SystemSettingsView />
            ) : activeModule === 'database_backup' ? (
              <DatabaseBackupView />
            ) : activeModule === 'security_audit_logs' ? (
              <SecurityAuditCentreView />
            ) : activeModule === 'system_health' ? (
              <SystemHealthIntegrationsView />
            ) : (
              <ComingSoonModuleView
                moduleItem={currentItem}
                onReturnToOverview={() => setActiveModule('overview')}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
