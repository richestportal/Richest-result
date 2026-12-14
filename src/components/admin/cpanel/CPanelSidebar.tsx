import React from 'react';
import {
  LayoutDashboard,
  Globe,
  FileText,
  Menu,
  MousePointerClick,
  Image,
  HelpCircle,
  GraduationCap,
  Award,
  Users,
  UserCheck,
  UserPlus,
  DollarSign,
  Megaphone,
  Shield,
  Activity,
  Sliders,
  Printer,
  Database,
  ExternalLink,
  ChevronDown,
  Layers,
  Building2,
  Cpu
} from 'lucide-react';

export type CPanelSection =
  | 'overview'
  | 'cms_homepage'
  | 'cms_posts'
  | 'cms_pages'
  | 'cms_menus'
  | 'cms_buttons'
  | 'cms_media'
  | 'cms_faqs'
  | 'academics'
  | 'results'
  | 'students'
  | 'staff'
  | 'admissions'
  | 'finance'
  | 'announcements'
  | 'campus_operations'
  | 'firestore_desks'
  | 'security'
  | 'audit_logs'
  | 'system_settings'
  | 'institution_settings'
  | 'document_center'
  | 'database_tools';

interface CPanelSidebarProps {
  currentSection: CPanelSection;
  onSelectSection: (section: CPanelSection) => void;
  onOpenPublicSite: () => void;
  isCollapsed?: boolean;
}

export const CPanelSidebar: React.FC<CPanelSidebarProps> = ({
  currentSection,
  onSelectSection,
  onOpenPublicSite
}) => {
  const [cmsOpen, setCmsOpen] = React.useState(true);
  const [academicsOpen, setAcademicsOpen] = React.useState(true);
  const [governanceOpen, setGovernanceOpen] = React.useState(true);

  const isCmsActive = [
    'cms_homepage',
    'cms_posts',
    'cms_pages',
    'cms_menus',
    'cms_buttons',
    'cms_media',
    'cms_faqs'
  ].includes(currentSection);

  const isAcademicsActive = ['academics', 'results'].includes(currentSection);
  const isGovernanceActive = ['security', 'audit_logs', 'system_settings', 'database_tools'].includes(currentSection);

  return (
    <aside className="w-72 bg-slate-950 text-slate-200 flex flex-col border-r border-slate-800 shrink-0 select-none h-full overflow-y-auto">
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-800 flex items-center gap-3 bg-slate-900/60 sticky top-0 z-10 backdrop-blur-md">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-emerald-950/60 font-black text-lg">
          RG
        </div>
        <div className="overflow-hidden">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Institutional</span>
            <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-black tracking-widest border border-emerald-500/30">C-PANEL</span>
          </div>
          <h2 className="text-sm font-black text-white truncate">RIGCHEST Kano</h2>
          <p className="text-[11px] text-slate-400 truncate">Root Control & CMS Hub</p>
        </div>
      </div>

      {/* Navigation Groups */}
      <div className="p-3 space-y-6 flex-1 text-xs">
        {/* Core Overview */}
        <div>
          <div className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-300">
            Institutional Intelligence
          </div>
          <button
            id="nav-cpanel-overview"
            onClick={() => onSelectSection('overview')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all ${
              currentSection === 'overview'
                ? 'bg-emerald-600 text-white font-semibold shadow-md shadow-emerald-950'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 text-emerald-400" />
            <span>Control Center Overview</span>
          </button>
        </div>

        {/* Website & CMS Suite */}
        <div>
          <button
            onClick={() => setCmsOpen(!cmsOpen)}
            className="w-full flex items-center justify-between px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-300 hover:text-white"
          >
            <span className="flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-teal-400" />
              Website & CMS Control
            </span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${cmsOpen ? 'rotate-0' : '-rotate-90'}`} />
          </button>

          {cmsOpen && (
            <div className="mt-1 space-y-0.5 pl-2 border-l border-slate-800">
              <button
                id="nav-cms-homepage"
                onClick={() => onSelectSection('cms_homepage')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                  currentSection === 'cms_homepage'
                    ? 'bg-teal-600 text-white font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <Layers className="w-4 h-4 text-teal-300" />
                <span>Homepage Live Builder</span>
              </button>

              <button
                id="nav-cms-posts"
                onClick={() => onSelectSection('cms_posts')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                  currentSection === 'cms_posts'
                    ? 'bg-teal-600 text-white font-semibold shadow-md shadow-teal-950'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <FileText className="w-4 h-4 text-teal-300" />
                <span>Posts & News Articles</span>
              </button>

              <button
                id="nav-cms-pages"
                onClick={() => onSelectSection('cms_pages')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                  currentSection === 'cms_pages'
                    ? 'bg-teal-600 text-white font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <FileText className="w-4 h-4 text-teal-300" />
                <span>Web Pages & Content</span>
              </button>

              <button
                id="nav-cms-menus"
                onClick={() => onSelectSection('cms_menus')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                  currentSection === 'cms_menus'
                    ? 'bg-teal-600 text-white font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <Menu className="w-4 h-4 text-teal-300" />
                <span>Navigation Menus</span>
              </button>

              <button
                id="nav-cms-buttons"
                onClick={() => onSelectSection('cms_buttons')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                  currentSection === 'cms_buttons'
                    ? 'bg-teal-600 text-white font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <MousePointerClick className="w-4 h-4 text-teal-300" />
                <span>CTA Action Buttons</span>
              </button>

              <button
                id="nav-cms-media"
                onClick={() => onSelectSection('cms_media')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                  currentSection === 'cms_media'
                    ? 'bg-teal-600 text-white font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <Image className="w-4 h-4 text-teal-300" />
                <span>Media & Documents</span>
              </button>

              <button
                id="nav-cms-faqs"
                onClick={() => onSelectSection('cms_faqs')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                  currentSection === 'cms_faqs'
                    ? 'bg-teal-600 text-white font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <HelpCircle className="w-4 h-4 text-teal-300" />
                <span>FAQs & Knowledge Base</span>
              </button>
            </div>
          )}
        </div>

        {/* Academics, Examinations & Curriculum */}
        <div>
          <button
            onClick={() => setAcademicsOpen(!academicsOpen)}
            className="w-full flex items-center justify-between px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-300 hover:text-white"
          >
            <span className="flex items-center gap-2">
              <GraduationCap className="w-3.5 h-3.5 text-blue-400" />
              Academics & Records
            </span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${academicsOpen ? 'rotate-0' : '-rotate-90'}`} />
          </button>

          {academicsOpen && (
            <div className="mt-1 space-y-0.5 pl-2 border-l border-slate-800">
              <button
                id="nav-academics-main"
                onClick={() => onSelectSection('academics')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                  currentSection === 'academics'
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <Layers className="w-4 h-4 text-blue-300" />
                <span>Faculties, Depts & Courses</span>
              </button>

              <button
                id="nav-academics-results"
                onClick={() => onSelectSection('results')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                  currentSection === 'results'
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <Award className="w-4 h-4 text-blue-300" />
                <span>Results Moderation</span>
              </button>
            </div>
          )}
        </div>

        {/* Institutional Stakeholders */}
        <div>
          <div className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-300">
            Stakeholders & Operations
          </div>
          <div className="space-y-0.5">
            <button
              id="nav-students"
              onClick={() => onSelectSection('students')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                currentSection === 'students'
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Users className="w-4 h-4 text-indigo-400" />
              <span>Students Directory & SIMS</span>
            </button>

            <button
              id="nav-staff"
              onClick={() => onSelectSection('staff')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                currentSection === 'staff'
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <UserCheck className="w-4 h-4 text-indigo-400" />
              <span>Staff & Faculty Records</span>
            </button>

            <button
              id="nav-admissions"
              onClick={() => onSelectSection('admissions')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                currentSection === 'admissions'
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <UserPlus className="w-4 h-4 text-indigo-400" />
              <span>Admissions & Screening</span>
            </button>

            <button
              id="nav-finance"
              onClick={() => onSelectSection('finance')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                currentSection === 'finance'
                  ? 'bg-emerald-700 text-white font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <DollarSign className="w-4 h-4 text-emerald-400" />
              <span>Bursary & Fee Schedules</span>
            </button>

            <button
              id="nav-announcements"
              onClick={() => onSelectSection('announcements')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                currentSection === 'announcements'
                  ? 'bg-amber-600 text-white font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Megaphone className="w-4 h-4 text-amber-400" />
              <span>Broadcasts & Bulletins</span>
            </button>

            <button
              id="nav-campus-operations"
              onClick={() => onSelectSection('campus_operations')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                currentSection === 'campus_operations'
                  ? 'bg-emerald-700 text-white font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Building2 className="w-4 h-4 text-emerald-400" />
              <span>Campus Operations Hub</span>
            </button>

            <button
              id="nav-firestore-desks"
              onClick={() => onSelectSection('firestore_desks')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                currentSection === 'firestore_desks'
                  ? 'bg-cyan-700 text-white font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span>Cloud Desks & Newsletter</span>
            </button>

            <button
              id="nav-document-center"
              onClick={() => onSelectSection('document_center')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                currentSection === 'document_center'
                  ? 'bg-purple-600 text-white font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Printer className="w-4 h-4 text-purple-400" />
              <span>Official Document Center</span>
            </button>
          </div>
        </div>

        {/* Security, Governance & Settings */}
        <div>
          <button
            onClick={() => setGovernanceOpen(!governanceOpen)}
            className="w-full flex items-center justify-between px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-300 hover:text-white"
          >
            <span className="flex items-center gap-2">
              <Shield className="w-3.5 h-3.5 text-rose-400" />
              System Governance & Security
            </span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${governanceOpen ? 'rotate-0' : '-rotate-90'}`} />
          </button>

          {governanceOpen && (
            <div className="mt-1 space-y-0.5 pl-2 border-l border-slate-800">
              <button
                id="nav-security-rbac"
                onClick={() => onSelectSection('security')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                  currentSection === 'security'
                    ? 'bg-rose-700 text-white font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <Shield className="w-4 h-4 text-rose-400" />
                <span>RBAC & Permissions</span>
              </button>

              <button
                id="nav-audit-logs"
                onClick={() => onSelectSection('audit_logs')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                  currentSection === 'audit_logs'
                    ? 'bg-rose-700 text-white font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <Activity className="w-4 h-4 text-rose-400" />
                <span>Security Audit Trail</span>
              </button>

              <button
                id="nav-system-settings"
                onClick={() => onSelectSection('system_settings')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                  currentSection === 'system_settings'
                    ? 'bg-emerald-700 text-white font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <Sliders className="w-4 h-4 text-emerald-400" />
                <span>All Features & Maintenance</span>
              </button>

              <button
                id="nav-institution-settings"
                onClick={() => onSelectSection('institution_settings')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                  currentSection === 'institution_settings'
                    ? 'bg-teal-700 text-white font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <Building2 className="w-4 h-4 text-teal-400" />
                <span>Institution Profile & Officers</span>
              </button>

              <button
                id="nav-database-tools"
                onClick={() => onSelectSection('database_tools')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                  currentSection === 'database_tools'
                    ? 'bg-red-800 text-white font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <Database className="w-4 h-4 text-red-400" />
                <span>Backups & Disaster Recovery</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Footer Utility */}
      <div className="p-3 border-t border-slate-800 bg-slate-900/50">
        <button
          onClick={onOpenPublicSite}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-emerald-800/80 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition-all group"
        >
          <ExternalLink className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform" />
          <span>View Live Public Website</span>
        </button>
      </div>
    </aside>
  );
};
