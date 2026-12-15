import React, { useState, useEffect } from 'react';
import {
  Sliders,
  Database,
  Download,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Save,
  ShieldAlert,
  Power,
  Building2,
  Users,
  Globe,
  Cpu,
  GraduationCap,
  Bot,
  ToggleRight
} from 'lucide-react';
import { FeatureFlags, SystemSettings } from '../../../../types';

interface SystemSettingsCPanelViewProps {
  featureFlags?: Partial<FeatureFlags>;
  systemSettings?: Partial<SystemSettings>;
  initialTab?: 'flags' | 'institution' | 'backup';
  onRefresh: () => void;
}

const DEFAULT_FEATURE_FLAGS: FeatureFlags = {
  admissionsPortal: true,
  admissionStatusChecker: true,
  studentRegistration: true,
  courseRegistration: true,
  resultsChecking: true,
  cbtExaminations: true,
  onlinePayments: true,
  digitalLibrary: true,
  eclassrooms: true,
  alumniPortal: true,
  practicalPostings: true,
  programmesDirectory: true,
  staffDirectory: true,
  academicCalendar: true,
  newsAndEvents: true,
  facilityReservation: true,
  campusMap: true,
  downloadCenter: true,
  documentVerification: true,
  level100StudentsList: true,
  newsletterSignup: true,
  provostOffice: true,
  directorOffice: true,
  ictDepartment: true,
  aiAssistant: true,
  remitaLookup: true,
  emergencyHelpFab: true,
  darkModeToggle: true,
  roleSwitcherBar: false,
  maintenanceMode: false,
  maintenanceNotice: 'Portal undergoing scheduled ICT maintenance. Normal operations resume shortly.',
  maintenanceUntil: ''
};

const DEFAULT_SETTINGS: Partial<SystemSettings> = {
  institutionName: 'Richest Gerawa College of Health Science & Technology, Kano',
  shortName: 'RIGCHEST Kano',
  motto: 'Knowledge For Serving Humanity',
  address: 'Zaria Road, Kano State, Nigeria',
  state: 'Kano State',
  email: 'admissions@rigchest.edu.ng',
  phone: '+234 803 123 4567',
  website: 'https://rigchest.edu.ng',
  currentSession: '2025/2026',
  currentSemester: 1,
  admissionOpen: true,
  courseRegistrationOpen: true,
  cbtActive: true,
  matricFormat: 'RGCHST/YYYY/DEPT/0001',
  appNumberFormat: 'APP/2025/0001',
  currency: 'NGN',
  provostName: 'Mal. Ismail Abdulrasheed',
  provostTitle: 'School Provost & Chief Executive Officer',
  directorName: 'Eng. Nuhu Bala',
  directorTitle: 'School Director',
  ictOfficerName: 'Abdullahi Saidu Yakasai',
  ictOfficerTitle: 'Chief ICT Officer & Head of Digital Infrastructure',
  registrarName: 'Mal. Abubakar Sadiq Umar, MNIM',
  bursarName: 'Hajiya Maryam Garba Kano, FCNA',
  aiProviderMode: 'auto'
};

type BooleanFlagKey = {
  [K in keyof FeatureFlags]: FeatureFlags[K] extends boolean ? K : never;
}[keyof FeatureFlags];

interface FlagItemDef {
  key: BooleanFlagKey;
  label: string;
  desc: string;
}

const PORTAL_ACADEMIC_FLAGS: FlagItemDef[] = [
  { key: 'admissionsPortal', label: 'Online Admissions Application', desc: 'Allow prospective candidates to apply and submit admission forms' },
  { key: 'admissionStatusChecker', label: 'Admission Status Checker', desc: 'Allow applicants to check admission lists and print offer letters' },
  { key: 'studentRegistration', label: 'Student Portal & Clearance', desc: 'Enable student portal onboarding, clearance, and registration workflows' },
  { key: 'courseRegistration', label: 'Semester Course Registration', desc: 'Allow students to register and drop semester course units online' },
  { key: 'resultsChecking', label: 'Results & Transcript Checker', desc: 'Expose Senate-approved semester results and GPA records' },
  { key: 'cbtExaminations', label: 'CBT Examination System', desc: 'Enable computerized screening and semester testing modules' },
  { key: 'onlinePayments', label: 'Remita & Online Fee Payments', desc: 'Permit online card payments and Bursary RRR invoice generation' },
  { key: 'digitalLibrary', label: 'Digital E-Library Repository', desc: 'Provide access to health journals, textbooks, and reading lists' },
  { key: 'eclassrooms', label: 'E-Classroom & LMS Portal', desc: 'Enable lecture slides, study groups, assignments, and LMS tools' },
  { key: 'alumniPortal', label: 'Alumni Connection Hub', desc: 'Enable graduate network directory, stories, and job placements' },
  { key: 'practicalPostings', label: 'Clinical & Practical Postings', desc: 'Enable hospital rotation schedules, rosters, and clinical logbooks' }
];

const PUBLIC_SERVICE_FLAGS: FlagItemDef[] = [
  { key: 'programmesDirectory', label: 'Accredited Programmes Catalog', desc: 'Show public accredited health programmes and entry requirements' },
  { key: 'staffDirectory', label: 'Staff & Preceptors Directory', desc: 'Display academic faculty profiles and consultation hours' },
  { key: 'academicCalendar', label: 'Academic Calendar & Timetable', desc: 'Show statutory session calendar dates and lecture timetables' },
  { key: 'newsAndEvents', label: 'News, Events & Circulars', desc: 'Expose public institutional news stories, circulars, and events' },
  { key: 'facilityReservation', label: 'Facility & Lab Reservation', desc: 'Allow booking simulation rooms, laboratories, and study spaces' },
  { key: 'campusMap', label: 'Interactive Campus Map', desc: 'Display interactive building directory and emergency assembly points' },
  { key: 'downloadCenter', label: 'Public Download Center', desc: 'Provide downloadable prospectuses, forms, and handbooks' },
  { key: 'documentVerification', label: 'Document & Certificate Verification', desc: 'Enable public verification of transcripts, IDs, and certificates' },
  { key: 'level100StudentsList', label: '100 Level Matriculation Roster', desc: 'Super Admin CPanel 100 Level matriculated students roster module' },
  { key: 'newsletterSignup', label: 'Footer Newsletter Signup', desc: 'Display email subscription card syncing to Cloud Firestore' }
];

const EXECUTIVE_DESK_FLAGS: FlagItemDef[] = [
  { key: 'provostOffice', label: 'Office of the Provost & CEO', desc: 'Enable Provost desk, appointment requests, and official memos' },
  { key: 'directorOffice', label: 'Office of the School Director', desc: 'Enable Eng. Nuhu Bala directorate desk, consultations & proposals' },
  { key: 'ictDepartment', label: 'ICT & CBT Department Desk', desc: 'Enable ICT support tickets, infrastructure status & bookings' }
];

const UTILITY_FLAGS: FlagItemDef[] = [
  { key: 'aiAssistant', label: 'Campus AI Assistant (Amina)', desc: 'Show AI Assistant page, nav CTA, and floating chat guide' },
  { key: 'remitaLookup', label: 'Header Remita RRR Verification', desc: 'Show instant RRR verification modal button in the top bar' },
  { key: 'emergencyHelpFab', label: 'Emergency Help & SOS Button', desc: 'Show 24/7 floating campus security and clinic hotline button' },
  { key: 'darkModeToggle', label: 'Light / Dark Theme Switcher', desc: 'Expose site-wide light/dark theme controls in navigation bars' }
];

export const SystemSettingsCPanelView: React.FC<SystemSettingsCPanelViewProps> = ({
  featureFlags: propFlags,
  systemSettings: propSettings,
  initialTab = 'flags',
  onRefresh
}) => {
  const [activeTab, setActiveTab] = useState<'flags' | 'institution' | 'backup'>(initialTab);
  const [flags, setFlags] = useState<FeatureFlags>({
    ...DEFAULT_FEATURE_FLAGS,
    ...(propFlags || {})
  });
  const [settings, setSettings] = useState<Partial<SystemSettings>>({
    ...DEFAULT_SETTINGS,
    ...(propSettings || {})
  });
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (propFlags) {
      setFlags({ ...DEFAULT_FEATURE_FLAGS, ...propFlags });
    }
  }, [propFlags]);

  useEffect(() => {
    if (propSettings) {
      setSettings({ ...DEFAULT_SETTINGS, ...propSettings });
    }
  }, [propSettings]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 5000);
  };

  const broadcastPublicRefresh = () => {
    window.dispatchEvent(new CustomEvent('rigchest:cpanel-updated'));
  };

  const handleSaveFlags = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/feature-flags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ featureFlags: flags })
      });
      if (!res.ok) throw new Error('Failed to update feature flags');
      showToast('success', 'All site & portal feature flags saved and enforced live!');
      broadcastPublicRefresh();
      onRefresh();
    } catch (e: any) {
      showToast('error', e.message || 'Unable to save feature flags.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveInstitutionSettings = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/cpanel/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings })
      });
      if (!res.ok) throw new Error('Failed to save institutional settings');
      showToast('success', 'Institutional profile, principal officers, and session settings updated live!');
      broadcastPublicRefresh();
      onRefresh();
    } catch (e: any) {
      showToast('error', e.message || 'Unable to save institutional profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleEnableAllModules = () => {
    const next = { ...flags };
    [...PORTAL_ACADEMIC_FLAGS, ...PUBLIC_SERVICE_FLAGS, ...EXECUTIVE_DESK_FLAGS, ...UTILITY_FLAGS].forEach(
      item => {
        next[item.key] = true;
      }
    );
    next.maintenanceMode = false;
    setFlags(next);
  };

  const handleResetDatabase = async () => {
    setResetting(true);
    try {
      const res = await fetch('/api/admin/reset-db', { method: 'POST' });
      if (!res.ok) throw new Error('Database reset failed');
      setConfirmReset(false);
      showToast('success', 'Institutional database re-seeded to factory baseline!');
      broadcastPublicRefresh();
      onRefresh();
    } catch (e: any) {
      showToast('error', e.message || 'Database reset error.');
    } finally {
      setResetting(false);
    }
  };

  const renderFlagGroup = (title: string, icon: React.ReactNode, items: FlagItemDef[]) => {
    const enabledCount = items.filter(item => Boolean(flags[item.key])).length;
    return (
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            {icon}
            <h4 className="text-sm font-black text-white">{title}</h4>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="font-mono text-emerald-400 font-bold tabular-nums">
              {enabledCount}/{items.length} Enabled
            </span>
            <button
              type="button"
              onClick={() => {
                const allOn = enabledCount === items.length;
                const next = { ...flags };
                items.forEach(i => {
                  next[i.key] = !allOn;
                });
                setFlags(next);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold whitespace-nowrap"
            >
              {enabledCount === items.length ? 'Disable Group' : 'Enable Group'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {items.map(item => {
            const isChecked = Boolean(flags[item.key]);
            return (
              <label
                key={item.key}
                className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                  isChecked
                    ? 'bg-slate-950 border-slate-800 hover:border-emerald-700/60'
                    : 'bg-slate-950/50 border-rose-900/40 opacity-85 hover:border-rose-700/60'
                }`}
              >
                <div>
                  <div className="font-bold text-white flex items-center gap-2">
                    <span>{item.label}</span>
                    {!isChecked && (
                      <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold uppercase">
                        Off
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{item.desc}</div>
                </div>
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={e => setFlags({ ...flags, [item.key]: e.target.checked })}
                  className="rounded accent-emerald-500 w-4 h-4 shrink-0"
                />
              </label>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {notice && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between text-xs font-semibold shadow-lg ${
            notice.type === 'success'
              ? 'bg-emerald-950 text-emerald-200 border border-emerald-800'
              : 'bg-rose-950 text-rose-200 border border-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{notice.text}</span>
          </div>
          <button onClick={() => setNotice(null)} className="text-slate-400 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* Sub-navigation Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('flags')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'flags'
                ? 'bg-emerald-700 text-white shadow-md shadow-emerald-950'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>All Site Features & Maintenance</span>
          </button>

          <button
            onClick={() => setActiveTab('institution')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'institution'
                ? 'bg-teal-700 text-white shadow-md shadow-teal-950'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Institution Profile & Principal Officers</span>
          </button>

          <button
            onClick={() => setActiveTab('backup')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'backup'
                ? 'bg-red-800 text-white shadow-md shadow-red-950'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Database Backup & Disaster Recovery</span>
          </button>
        </div>

        {activeTab === 'flags' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleEnableAllModules}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 whitespace-nowrap border border-slate-700"
            >
              <ToggleRight className="w-4 h-4 text-emerald-400" />
              <span>Enable All Features</span>
            </button>
            <button
              type="button"
              onClick={handleSaveFlags}
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save & Enforce Live'}</span>
            </button>
          </div>
        )}

        {activeTab === 'institution' && (
          <button
            type="button"
            onClick={handleSaveInstitutionSettings}
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Institution Profile'}</span>
          </button>
        )}
      </div>

      {/* TAB 1: FEATURE FLAGS & MAINTENANCE */}
      {activeTab === 'flags' && (
        <div className="space-y-6">
          {/* Maintenance Mode Callout */}
          <div
            className={`p-5 rounded-2xl border transition-all ${
              flags.maintenanceMode
                ? 'bg-rose-950/60 border-rose-600/60 text-rose-200'
                : 'bg-slate-900 border-slate-800 text-slate-300'
            }`}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`p-3 rounded-xl shrink-0 ${
                    flags.maintenanceMode ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  <Power className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-white">Institutional Maintenance Mode</h4>
                  <p className="text-xs text-slate-400">
                    When active, public visitors and non-admin portal users see the scheduled maintenance notice. Super Admins bypass automatically.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={Boolean(flags.maintenanceMode)}
                  onChange={e => setFlags({ ...flags, maintenanceMode: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-600" />
              </label>
            </div>

            {flags.maintenanceMode && (
              <div className="mt-4 pt-3 border-t border-rose-800/40 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="md:col-span-2">
                  <label className="font-bold text-rose-300 block mb-1">Maintenance Notice Message</label>
                  <input
                    type="text"
                    value={flags.maintenanceNotice ?? ''}
                    onChange={e => setFlags({ ...flags, maintenanceNotice: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-rose-700/50 rounded-xl text-white font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-rose-300 block mb-1">Estimated Resumption Window</label>
                  <input
                    type="text"
                    placeholder="e.g. Today at 6:00 PM WAT"
                    value={flags.maintenanceUntil ?? ''}
                    onChange={e => setFlags({ ...flags, maintenanceUntil: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-rose-700/50 rounded-xl text-white font-medium"
                  />
                </div>
              </div>
            )}
          </div>

          {renderFlagGroup(
            'Portals, Admissions & Academic Modules',
            <GraduationCap className="w-4 h-4 text-emerald-400" />,
            PORTAL_ACADEMIC_FLAGS
          )}

          {renderFlagGroup(
            'Public Website & Campus Services',
            <Globe className="w-4 h-4 text-teal-400" />,
            PUBLIC_SERVICE_FLAGS
          )}

          {renderFlagGroup(
            'Executive Offices & ICT Infrastructure Desks',
            <Cpu className="w-4 h-4 text-cyan-400" />,
            EXECUTIVE_DESK_FLAGS
          )}

          {renderFlagGroup(
            'AI Assistant, Utilities & Site Controls',
            <Bot className="w-4 h-4 text-amber-400" />,
            UTILITY_FLAGS
          )}
        </div>
      )}

      {/* TAB 2: INSTITUTION PROFILE & PRINCIPAL OFFICERS */}
      {activeTab === 'institution' && (
        <div className="space-y-6">
          {/* College Identity & Contact */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h4 className="text-sm font-black text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-teal-400" />
                <span>College Identity, Contacts & Session Defaults</span>
              </h4>
              <p className="text-xs text-slate-400">
                Updates reflected across headers, footers, admission slips, transcripts, and portal banners.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="lg:col-span-2 space-y-1">
                <label className="font-bold text-slate-300">Official Institution Name</label>
                <input
                  type="text"
                  value={settings.institutionName ?? ''}
                  onChange={e => setSettings({ ...settings, institutionName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Short Name / Acronym</label>
                <input
                  type="text"
                  value={settings.shortName ?? ''}
                  onChange={e => setSettings({ ...settings, shortName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                />
              </div>
              <div className="lg:col-span-2 space-y-1">
                <label className="font-bold text-slate-300">Institutional Motto</label>
                <input
                  type="text"
                  value={settings.motto ?? ''}
                  onChange={e => setSettings({ ...settings, motto: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Currency Code</label>
                <input
                  type="text"
                  value={settings.currency ?? 'NGN'}
                  onChange={e => setSettings({ ...settings, currency: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono uppercase"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Official Admissions Email</label>
                <input
                  type="email"
                  value={settings.email ?? ''}
                  onChange={e => setSettings({ ...settings, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Official Phone Hotline</label>
                <input
                  type="text"
                  value={settings.phone ?? ''}
                  onChange={e => setSettings({ ...settings, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Campus Location / Address</label>
                <input
                  type="text"
                  value={settings.address ?? ''}
                  onChange={e => setSettings({ ...settings, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Active Academic Session</label>
                <input
                  type="text"
                  value={settings.currentSession ?? '2025/2026'}
                  onChange={e => setSettings({ ...settings, currentSession: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono font-bold tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Active Semester</label>
                <select
                  value={settings.currentSemester ?? 1}
                  onChange={e => setSettings({ ...settings, currentSemester: Number(e.target.value) === 2 ? 2 : 1 })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                >
                  <option value={1}>First Semester</option>
                  <option value={2}>Second Semester</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Campus AI Provider Engine</label>
                <select
                  value={settings.aiProviderMode ?? 'auto'}
                  onChange={e => setSettings({ ...settings, aiProviderMode: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                >
                  <option value="auto">Auto (Gemini → OpenAI → Offline KB)</option>
                  <option value="gemini">Google Gemini Priority</option>
                  <option value="openai">OpenAI Priority</option>
                  <option value="offline_kb">Institutional Knowledge Base Only</option>
                </select>
              </div>
            </div>
          </div>

          {/* Principal Officers Roster */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h4 className="text-sm font-black text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-400" />
                <span>Principal College Officers & Signatories</span>
              </h4>
              <p className="text-xs text-slate-400">
                Manage official executive names printed across admission letters, transcripts, and college leadership spotlights.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-300">School Provost & Chief Executive Officer</label>
                <input
                  type="text"
                  value={settings.provostName ?? ''}
                  onChange={e => setSettings({ ...settings, provostName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Provost Official Designation</label>
                <input
                  type="text"
                  value={settings.provostTitle ?? ''}
                  onChange={e => setSettings({ ...settings, provostTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-300">School Director Name</label>
                <input
                  type="text"
                  value={settings.directorName ?? ''}
                  onChange={e => setSettings({ ...settings, directorName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-300">School Director Designation</label>
                <input
                  type="text"
                  value={settings.directorTitle ?? ''}
                  onChange={e => setSettings({ ...settings, directorTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Chief ICT Officer</label>
                <input
                  type="text"
                  value={settings.ictOfficerName ?? ''}
                  onChange={e => setSettings({ ...settings, ictOfficerName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-300">ICT Officer Designation</label>
                <input
                  type="text"
                  value={settings.ictOfficerTitle ?? ''}
                  onChange={e => setSettings({ ...settings, ictOfficerTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Academic Registrar</label>
                <input
                  type="text"
                  value={settings.registrarName ?? ''}
                  onChange={e => setSettings({ ...settings, registrarName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-300">College Bursar</label>
                <input
                  type="text"
                  value={settings.bursarName ?? ''}
                  onChange={e => setSettings({ ...settings, bursarName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DATABASE BACKUP & RESTORE */}
      {activeTab === 'backup' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
          <div className="border-b border-slate-800 pb-3">
            <h4 className="text-base font-black text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-red-400" />
              Database Backup Snapshot & Recovery Center
            </h4>
            <p className="text-xs text-slate-400">
              Download complete institutional JSON data archives or trigger authorized factory re-seeding
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Export */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Download className="w-5 h-5" />
              </div>
              <h5 className="font-bold text-white text-sm">Download Institutional Snapshot</h5>
              <p className="text-slate-400 leading-relaxed">
                Generates an instant, complete JSON archive of all website pages, navigation links, student profiles, academic courses, fee ledgers, and audit logs.
              </p>
              <a
                href="/api/admin/backup/export"
                download
                className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold flex items-center justify-center gap-2 transition-colors shadow-md shadow-emerald-950"
              >
                <Download className="w-4 h-4" />
                <span>Download Database JSON Backup</span>
              </a>
            </div>

            {/* Factory Re-seed */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-red-900/40 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h5 className="font-bold text-rose-300 text-sm">Factory Re-seed & Reset</h5>
              <p className="text-slate-400 leading-relaxed">
                Restores the institutional database schema and seed data to the initial factory baseline. All custom edits in JSON storage will be reset.
              </p>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full py-2.5 rounded-xl bg-rose-800 hover:bg-rose-700 text-white font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Factory Re-seed Institutional Database</span>
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-700/60 space-y-2">
                  <p className="text-rose-200 font-bold text-[11px]">
                    Confirm factory reset? Custom local database records will revert to baseline seeds.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="flex-1 py-2 rounded-lg bg-slate-800 text-slate-300 font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleResetDatabase}
                      disabled={resetting}
                      className="flex-1 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold disabled:opacity-50"
                    >
                      {resetting ? 'Resetting...' : 'Confirm Reset'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
