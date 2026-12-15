import React from 'react';
import {
  Search,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  Bell,
  RefreshCw,
  Sparkles,
  Database,
  Calendar,
  Lock,
  Menu
} from 'lucide-react';
import { CPanelSection } from './CPanelSidebar';

interface CPanelHeaderProps {
  currentSection: CPanelSection;
  onRefresh: () => void;
  isRefreshing: boolean;
  onOpenPublicSite: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  currentSession?: string;
  currentSemester?: number;
  maintenanceMode?: boolean;
  onToggleMobileSidebar?: () => void;
}

const SECTION_TITLES: Record<CPanelSection, { title: string; subtitle: string }> = {
  overview: {
    title: 'Executive Institutional Control Center',
    subtitle: 'Real-time telemetry, operational metrics, revenue ledger, and system health'
  },
  cms_homepage: {
    title: 'Homepage Live Content Builder',
    subtitle: 'Directly modify hero banner, statistics counters, provost message, and section visibility'
  },
  cms_posts: {
    title: 'Posts & News Articles Management',
    subtitle: 'Create, edit, delete, publish/unpublish, and preview verified college news and press releases'
  },
  cms_pages: {
    title: 'Web Pages & Institutional Content',
    subtitle: 'Manage official pages, policies, curriculum summaries, and custom web content'
  },
  cms_menus: {
    title: 'Navigation Architecture & Menus',
    subtitle: 'Configure top-level header links, dropdown cascades, and footer navigation blocks'
  },
  cms_buttons: {
    title: 'Action Buttons & CTA Triggers',
    subtitle: 'Manage institutional call-to-action buttons, target routes, and labels'
  },
  cms_media: {
    title: 'Media Library & Official Documents',
    subtitle: 'Store institutional logos, prospectuses, campus photography, and policy handbooks'
  },
  cms_faqs: {
    title: 'Institutional FAQs & Knowledge Base',
    subtitle: 'Frequently asked questions regarding admissions, fees, hostel, and accreditation'
  },
  academics: {
    title: 'Academics, Faculties & Course Catalogue',
    subtitle: 'Manage faculties, academic departments, accredited programmes, and course unit allocations'
  },
  results: {
    title: 'Examination Moderation & Results Publishing',
    subtitle: 'Review continuous assessment, exam scores, grade point moderation, and official portal release'
  },
  students: {
    title: 'Student Information Management System (SIMS)',
    subtitle: 'Full student directory, matriculation dossiers, status toggles, and password management'
  },
  level100_roster: {
    title: '100 Level Students List (Matriculation Roster)',
    subtitle: 'Official 100 Level matriculated students directory, ward postings, CSV export & slip printing'
  },
  staff: {
    title: 'Staff Directory & Academic Preceptors',
    subtitle: 'Faculty appointments, departmental allocations, credentials, and access credentials'
  },
  admissions: {
    title: 'Admissions Desk & Applicant Dossiers',
    subtitle: 'Applicant screening, document verification, admission letters, and cut-off points'
  },
  finance: {
    title: 'Bursary Ledger & Fee Schedules',
    subtitle: 'Tuition fees, acceptance fees, Remita transactions, invoices, and financial audits'
  },
  announcements: {
    title: 'Institutional Broadcasts & Circulars',
    subtitle: 'Issue real-time live ticker announcements, administrative circulars, and news articles'
  },
  campus_operations: {
    title: 'Campus Operations & Academic Logistics',
    subtitle: 'Manage practical postings, campus events, academic calendar, e-classroom, e-library, CBT & support tickets'
  },
  firestore_desks: {
    title: 'Cloud Firestore Executive & ICT Desks',
    subtitle: 'Unified registry for Newsletter subscribers, ICT helpdesk, Provost secretariat, and School Director desk'
  },
  security: {
    title: 'Role-Based Access Control (RBAC)',
    subtitle: 'Granular administrative permissions matrix, user credentials, and security roles'
  },
  audit_logs: {
    title: 'Security Audit Trail & Telemetry',
    subtitle: 'Immutable record of administrative operations, timestamps, IP addresses, and actions'
  },
  system_settings: {
    title: 'Feature Flags & Maintenance Governance',
    subtitle: 'Control every portal and website module, emergency maintenance mode, and global utilities'
  },
  institution_settings: {
    title: 'Institution Profile & Principal Officers',
    subtitle: 'Edit college identity, active session, Provost, School Director Eng. Nuhu Bala, Registrar & Bursar'
  },
  document_center: {
    title: 'Official Document Printing & Certification',
    subtitle: 'Generate print-ready admission letters, semester result slips, master mark sheets, and ID cards'
  },
  database_tools: {
    title: 'Database Governance & Disaster Recovery',
    subtitle: 'JSON database snapshot backup exports, restore points, and factory resets'
  },
  system_health: {
    title: 'System Health, Integrations & Final QA',
    subtitle: 'Live health checks, telemetry, error tracking, GitHub Pages deployment, maintenance & 25-point QA'
  }
};

export const CPanelHeader: React.FC<CPanelHeaderProps> = ({
  currentSection,
  onRefresh,
  isRefreshing,
  onOpenPublicSite,
  searchQuery,
  onSearchChange,
  currentSession = '2025/2026',
  currentSemester = 1,
  maintenanceMode = false,
  onToggleMobileSidebar
}) => {
  const meta = SECTION_TITLES[currentSection] || {
    title: 'Institutional Administration',
    subtitle: 'Super Administrator Master Control'
  };

  return (
    <header className="bg-slate-900 border-b border-slate-800 px-3.5 sm:px-6 py-3 sm:py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 sticky top-0 z-20 backdrop-blur-md">
      {/* Top row on mobile: Hamburger + Title + Mobile shortcuts */}
      <div className="flex items-start justify-between gap-2.5 min-w-0 w-full md:w-auto">
        <div className="flex items-center gap-2.5 min-w-0">
          {onToggleMobileSidebar && (
            <button
              type="button"
              onClick={onToggleMobileSidebar}
              className="lg:hidden p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors cursor-pointer shrink-0"
              aria-label="Open CPanel navigation drawer"
              title="Open Navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5 sm:mb-1 flex-wrap">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/80 shrink-0">
                C-PANEL
              </span>
              <span className="text-xs text-slate-500 hidden sm:inline">•</span>
              <div className="hidden xs:flex items-center gap-1 text-[11px] sm:text-xs text-slate-300 font-medium">
                <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="tabular-nums">Session: {currentSession}</span>
              </div>
              {maintenanceMode && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-bold uppercase shrink-0">
                  <AlertTriangle className="w-3 h-3" />
                  Maintenance Active
                </span>
              )}
            </div>
            <h1 className="text-base sm:text-lg md:text-xl font-black text-white tracking-tight truncate">
              {meta.title}
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-400 truncate hidden sm:block">
              {meta.subtitle}
            </p>
          </div>
        </div>

        {/* Compact Mobile Website & Avatar Shortcuts */}
        <div className="flex items-center gap-2 md:hidden shrink-0">
          <button
            type="button"
            onClick={onOpenPublicSite}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 cursor-pointer"
            title="View Live Public Website"
          >
            <ExternalLink className="w-4 h-4" />
          </button>
          <img
            src="/assets/aistudio/Screenshot_2026-12-14-11-53-51-283-edit_com.miui.gallery_d461e76c.jpg"
            alt="Abdullahi Saidu Yakasai — Super Admin"
            className="w-8 h-8 rounded-full object-cover object-top border border-emerald-500/60 shadow-inner"
          />
        </div>
      </div>

      {/* Actions & Search Row */}
      <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 w-full md:w-auto">
        {/* Quick Search */}
        <div className="relative flex-1 sm:w-64 sm:flex-initial min-w-0">
          <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="cpanel-global-search"
            type="text"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Search records, pages..."
            className="w-full pl-8 sm:pl-9 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        {/* Live Refresh Button */}
        <button
          id="btn-cpanel-refresh"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh C-Panel Data"
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
        </button>

        {/* Public Website Shortcut (Desktop) */}
        <button
          onClick={onOpenPublicSite}
          className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs shadow-md shadow-emerald-950 transition-colors shrink-0 cursor-pointer"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Live Website</span>
        </button>

        {/* Super Admin Badge (Desktop) */}
        <div className="hidden md:flex items-center gap-2.5 pl-2 border-l border-slate-800 shrink-0">
          <img
            src="/assets/aistudio/Screenshot_2026-12-14-11-53-51-283-edit_com.miui.gallery_d461e76c.jpg"
            alt="Abdullahi Saidu Yakasai — Super Admin"
            className="w-9 h-9 rounded-full object-cover object-top border border-emerald-500/60 shadow-inner shrink-0"
          />
          <div className="text-left">
            <div className="text-xs font-bold text-white leading-tight">Abdullahi Saidu Yakasai</div>
            <div className="text-[10px] text-emerald-400 font-medium">ICT Officer &amp; Super Admin</div>
          </div>
        </div>
      </div>
    </header>
  );
};
