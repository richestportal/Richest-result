import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  UserPlus,
  MonitorCheck,
  Award,
  Sliders,
  Bell,
  History,
  Save,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Lock,
  Eye,
  RotateCcw
} from 'lucide-react';
import { SystemSettingsVersionRecord } from '../../../types';
import { SystemSettingsOverviewPayload } from '../types';

interface Props {
  mode: 'academic' | 'admission' | 'cbt' | 'results' | 'modules' | 'notifications' | 'history';
  overview: SystemSettingsOverviewPayload;
  onSaved: () => Promise<void>;
}

export const OperationsModulesHistoryTab: React.FC<Props> = ({
  mode,
  overview,
  onSaved
}) => {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Academic Settings
  const [currentSession, setCurrentSession] = useState('');
  const [currentSemester, setCurrentSemester] = useState<1 | 2>(1);
  const [courseRegOpen, setCourseRegOpen] = useState(true);
  const [matricFormat, setMatricFormat] = useState('');
  const [regStart, setRegStart] = useState('');
  const [regEnd, setRegEnd] = useState('');
  const [examStart, setExamStart] = useState('');
  const [examEnd, setExamEnd] = useState('');
  const [calendarNote, setCalendarNote] = useState('');

  // Admission Settings
  const [admissionOpen, setAdmissionOpen] = useState(true);
  const [appNumberFormat, setAppNumberFormat] = useState('');
  const [appStart, setAppStart] = useState('');
  const [appEnd, setAppEnd] = useState('');
  const [generalRequirements, setGeneralRequirements] = useState('');
  const [defaultConditions, setDefaultConditions] = useState('');
  const [admWorkflow, setAdmWorkflow] = useState<'admissions_officer_then_registrar' | 'direct_registrar_approval'>('admissions_officer_then_registrar');
  const [admPrefix, setAdmPrefix] = useState('');
  const [defaultAdmTplId, setDefaultAdmTplId] = useState('');
  const [admAnnouncement, setAdmAnnouncement] = useState('');

  // CBT Settings
  const [cbtActive, setCbtActive] = useState(true);
  const [cbtDuration, setCbtDuration] = useState(60);
  const [cbtNav, setCbtNav] = useState<'free' | 'sequential' | 'no_backtrack'>('free');
  const [cbtRandQ, setCbtRandQ] = useState(true);
  const [cbtRandOpt, setCbtRandOpt] = useState(true);
  const [cbtAutoSubmit, setCbtAutoSubmit] = useState(true);
  const [cbtVisibility, setCbtVisibility] = useState<'immediate' | 'after_close' | 'manual_release' | 'hidden'>('after_close');
  const [cbtInstructions, setCbtInstructions] = useState('');
  const [cbtOnline, setCbtOnline] = useState(true);
  const [cbtOfflineSync, setCbtOfflineSync] = useState(true);
  const [cbtSyncMins, setCbtSyncMins] = useState(5);
  const [confirmActiveExamSafe, setConfirmActiveExamSafe] = useState(false);

  // Results Settings
  const [resWorkflow, setResWorkflow] = useState<'lecturer_hod_exam_publish' | 'lecturer_exam_publish'>('lecturer_hod_exam_publish');
  const [resVisibleToStudents, setResVisibleToStudents] = useState(true);
  const [resSheetNote, setResSheetNote] = useState('');
  const [resIncludeBreakdown, setResIncludeBreakdown] = useState(true);
  const [resShowStanding, setResShowStanding] = useState(false);
  const [sorPrefix, setSorPrefix] = useState('');
  const [defaultSorTplId, setDefaultSorTplId] = useState('');
  const [resultsConfirmed, setResultsConfirmed] = useState(false);

  // Module Control
  const [flagsForm, setFlagsForm] = useState(overview.featureFlags);

  // Notifications
  const [notifForm, setNotifForm] = useState({
    systemAnnouncementEnabled: true,
    admissionNotificationsEnabled: true,
    examAnnouncementsEnabled: true,
    resultPublicationAlertsEnabled: true,
    adminAlertsEnabled: true,
    maintenanceAnnouncementsEnabled: true,
    bannerAnnouncement: '',
    maintenanceNotice: '',
    publishBannerAnnouncement: false
  });

  // Settings History & Rollback
  const [previewVer, setPreviewVer] = useState<SystemSettingsVersionRecord | null>(null);
  const [rollbackTarget, setRollbackTarget] = useState<SystemSettingsVersionRecord | null>(null);
  const [rollbackReason, setRollbackReason] = useState('');
  const [rollbackConfirmed, setRollbackConfirmed] = useState(false);

  useEffect(() => {
    setFeedback(null);
    setConfirmActiveExamSafe(false);
    setResultsConfirmed(false);

    const s = overview.settings;
    setCurrentSession(s.currentSession || '2025/2026');
    setCurrentSemester(s.currentSemester || 1);
    setCourseRegOpen(Boolean(s.courseRegistrationOpen));
    setMatricFormat(s.matricFormat || '');
    setRegStart(s.academicSettings?.registrationStartDate || '');
    setRegEnd(s.academicSettings?.registrationEndDate || '');
    setExamStart(s.academicSettings?.examPeriodStartDate || '');
    setExamEnd(s.academicSettings?.examPeriodEndDate || '');
    setCalendarNote(s.academicSettings?.calendarSummaryNote || '');

    setAdmissionOpen(Boolean(s.admissionOpen));
    setAppNumberFormat(s.appNumberFormat || '');
    setAppStart(s.admissionSettings?.applicationStartDate || '');
    setAppEnd(s.admissionSettings?.applicationEndDate || '');
    setGeneralRequirements(s.admissionSettings?.generalRequirements || '');
    setDefaultConditions(s.admissionSettings?.defaultConditions || '');
    setAdmWorkflow(s.admissionSettings?.approvalWorkflow || 'admissions_officer_then_registrar');
    setAdmAnnouncement(s.admissionSettings?.admissionAnnouncement || '');
    setAdmPrefix(overview.documentBranding?.numbering?.admissionLetterPrefix || 'RIGCHEST/ADM');
    const admDef = overview.documentTemplates.find(
      (t) => t.documentType === 'admission_letter' && t.isDefault
    );
    setDefaultAdmTplId(admDef?.id || '');

    setCbtActive(Boolean(s.cbtActive));
    setCbtDuration(s.cbtSettings?.defaultDurationMinutes ?? 60);
    setCbtNav(s.cbtSettings?.defaultNavigationRule || 'free');
    setCbtRandQ(s.cbtSettings?.defaultRandomizeQuestions ?? true);
    setCbtRandOpt(s.cbtSettings?.defaultRandomizeOptions ?? true);
    setCbtAutoSubmit(s.cbtSettings?.defaultAutoSubmitOnTimeout ?? true);
    setCbtVisibility(s.cbtSettings?.defaultResultVisibility || 'after_close');
    setCbtInstructions(s.cbtSettings?.defaultInstructions || '');
    setCbtOnline(s.cbtSettings?.onlineEnabled ?? true);
    setCbtOfflineSync(s.cbtSettings?.offlineSyncEnabled ?? true);
    setCbtSyncMins(s.cbtSettings?.offlineSyncIntervalMinutes ?? 5);

    setResWorkflow(s.resultsSettings?.approvalWorkflow || 'lecturer_hod_exam_publish');
    setResVisibleToStudents(s.resultsSettings?.defaultPublishedVisibleToStudents ?? true);
    setResSheetNote(s.resultsSettings?.resultSheetHeaderNote || '');
    setResIncludeBreakdown(s.resultsSettings?.includeGradeBreakdownOnSheet ?? true);
    setResShowStanding(s.resultsSettings?.showRankOrStanding ?? false);
    setSorPrefix(overview.documentBranding?.numbering?.statementOfResultsPrefix || 'RIGCHEST/SOR');
    const sorDef = overview.documentTemplates.find(
      (t) => t.documentType === 'statement_of_results' && t.isDefault
    );
    setDefaultSorTplId(sorDef?.id || '');

    setFlagsForm(overview.featureFlags);

    setNotifForm({
      systemAnnouncementEnabled: s.notificationSettings?.systemAnnouncementEnabled ?? true,
      admissionNotificationsEnabled: s.notificationSettings?.admissionNotificationsEnabled ?? true,
      examAnnouncementsEnabled: s.notificationSettings?.examAnnouncementsEnabled ?? true,
      resultPublicationAlertsEnabled: s.notificationSettings?.resultPublicationAlertsEnabled ?? true,
      adminAlertsEnabled: s.notificationSettings?.adminAlertsEnabled ?? true,
      maintenanceAnnouncementsEnabled: s.notificationSettings?.maintenanceAnnouncementsEnabled ?? true,
      bannerAnnouncement: s.notificationSettings?.bannerAnnouncement || '',
      maintenanceNotice: s.notificationSettings?.maintenanceNotice || '',
      publishBannerAnnouncement: false
    });
  }, [overview, mode]);

  const submitPut = async (url: string, body: Record<string, any>, successLabel: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(url, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Update failed.');
      await onSaved();
      window.dispatchEvent(new Event('rigchest:cpanel-updated'));
      setFeedback({
        type: 'success',
        text: `${successLabel} (Saved as Configuration v${data.version.version}).`
      });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Unable to save configuration.' });
    } finally {
      setBusy(false);
    }
  };

  const renderFeedback = () =>
    feedback ? (
      <div
        className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
          feedback.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : 'bg-rose-50 border-rose-200 text-rose-900'
        }`}
      >
        {feedback.type === 'success' ? (
          <CheckCircle2 className="w-4 h-4 shrink-0" />
        ) : (
          <AlertTriangle className="w-4 h-4 shrink-0" />
        )}
        <span>{feedback.text}</span>
      </div>
    ) : null;

  // =========================================================================
  // 1. ACADEMIC CONFIGURATION
  // =========================================================================
  if (mode === 'academic') {
    return (
      <div className="space-y-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitPut(
              '/api/super-admin/settings/academic',
              {
                currentSession,
                currentSemester,
                courseRegistrationOpen: courseRegOpen,
                matricFormat,
                registrationStartDate: regStart,
                registrationEndDate: regEnd,
                examPeriodStartDate: examStart,
                examPeriodEndDate: examEnd,
                calendarSummaryNote: calendarNote
              },
              'Academic configuration saved safely'
            );
          }}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <BookOpen className="w-4 h-4 text-[#062E22]" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">Academic Settings & Calendar Periods</h2>
              <p className="text-xs text-slate-500">
                Manage active session, semester, registration windows, and exam schedules without altering historical student or result records.
              </p>
            </div>
          </div>

          {renderFeedback()}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Active Academic Session</label>
              <select
                value={currentSession}
                onChange={(e) => setCurrentSession(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              >
                {overview.academic.sessions.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name} {s.isCurrent ? '(Current)' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Current Semester</label>
              <select
                value={currentSemester}
                onChange={(e) => setCurrentSemester(Number(e.target.value) as 1 | 2)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              >
                <option value={1}>First Semester</option>
                <option value={2}>Second Semester</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Matric Number Pattern</label>
              <input
                value={matricFormat}
                onChange={(e) => setMatricFormat(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Registration Start</label>
              <input
                type="date"
                value={regStart}
                onChange={(e) => setRegStart(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Registration Closing</label>
              <input
                type="date"
                value={regEnd}
                onChange={(e) => setRegEnd(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={courseRegOpen}
                  onChange={(e) => setCourseRegOpen(e.target.checked)}
                />
                <span>Course Registration Portal Open</span>
              </label>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Examination Period Start</label>
              <input
                type="date"
                value={examStart}
                onChange={(e) => setExamStart(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Examination Period End</label>
              <input
                type="date"
                value={examEnd}
                onChange={(e) => setExamEnd(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Calendar Policy Note</label>
              <input
                value={calendarNote}
                onChange={(e) => setCalendarNote(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-200">
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-950 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Academic Settings</span>
            </button>
          </div>
        </form>

        {/* Read-Only Academic Structure Summary (Preserved from Batch 3) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="font-bold text-slate-900 mb-2">
              Academic Levels ({overview.academic.levels.length})
            </p>
            <div className="space-y-1">
              {overview.academic.levels.map((lvl) => (
                <div key={lvl.id} className="flex justify-between text-slate-600 tabular-nums">
                  <span>{lvl.name}</span>
                  <span>{lvl.isActive ? 'Active' : 'Inactive'}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="font-bold text-slate-900 mb-2">
              Departments ({overview.academic.departments.length})
            </p>
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {overview.academic.departments.map((d) => (
                <div key={d.id} className="text-slate-600 truncate">
                  <strong className="font-mono text-slate-800">{d.code}</strong> — {d.name}
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="font-bold text-slate-900 mb-2">
              Courses & Credit Units ({overview.academic.coursesCount})
            </p>
            <div className="space-y-1 max-h-40 overflow-y-auto tabular-nums">
              {overview.academic.coursesSample.map((c) => (
                <div key={c.id} className="flex justify-between text-slate-600">
                  <span className="truncate pr-2">
                    <strong className="font-mono">{c.code}</strong> · {c.title}
                  </span>
                  <span className="shrink-0">{c.creditUnits}U</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. ADMISSION SETTINGS
  // =========================================================================
  if (mode === 'admission') {
    const admTemplates = overview.documentTemplates.filter((t) => t.documentType === 'admission_letter');
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitPut(
            '/api/super-admin/settings/admission',
            {
              admissionOpen,
              appNumberFormat,
              applicationStartDate: appStart,
              applicationEndDate: appEnd,
              generalRequirements,
              defaultConditions,
              approvalWorkflow: admWorkflow,
              admissionLetterPrefix: admPrefix,
              defaultAdmissionTemplateId: defaultAdmTplId,
              admissionAnnouncement: admAnnouncement
            },
            'Admission settings saved'
          );
        }}
        className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 max-w-4xl"
      >
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <UserPlus className="w-4 h-4 text-[#062E22]" />
          <div>
            <h2 className="text-sm font-bold text-slate-900">Admission Configuration & Letter Defaults</h2>
            <p className="text-xs text-slate-500">
              Control admission intake window, requirements, approval workflow, letter template defaults, and numbering.
            </p>
          </div>
        </div>

        {renderFeedback()}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="sm:col-span-2 p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <p className="font-bold text-slate-900">Admission Application Portal</p>
              <p className="text-[11px] text-slate-500">Controls whether prospective students can submit new applications.</p>
            </div>
            <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={admissionOpen}
                onChange={(e) => setAdmissionOpen(e.target.checked)}
              />
              <span>{admissionOpen ? 'Intake Open' : 'Intake Closed'}</span>
            </label>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Application Window Start</label>
            <input
              type="date"
              value={appStart}
              onChange={(e) => setAppStart(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Application Window End</label>
            <input
              type="date"
              value={appEnd}
              onChange={(e) => setAppEnd(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Application Number Pattern</label>
            <input
              value={appNumberFormat}
              onChange={(e) => setAppNumberFormat(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Admission Letter Ref Prefix</label>
            <input
              value={admPrefix}
              onChange={(e) => setAdmPrefix(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Default Admission Letter Template</label>
            <select
              value={defaultAdmTplId}
              onChange={(e) => setDefaultAdmTplId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
            >
              {admTemplates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} (v{t.currentVersion})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Admission Approval Workflow</label>
            <select
              value={admWorkflow}
              onChange={(e) => setAdmWorkflow(e.target.value as any)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
            >
              <option value="admissions_officer_then_registrar">Admissions Officer Review -&gt; Registrar Approval</option>
              <option value="direct_registrar_approval">Direct Registrar Approval</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">General Admission Requirements</label>
            <textarea
              rows={3}
              value={generalRequirements}
              onChange={(e) => setGeneralRequirements(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Standard Provisional Admission Conditions</label>
            <textarea
              rows={2}
              value={defaultConditions}
              onChange={(e) => setDefaultConditions(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Admission Portal Announcement</label>
            <input
              value={admAnnouncement}
              onChange={(e) => setAdmAnnouncement(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>
        </div>

        <div className="flex justify-end pt-3 border-t border-slate-200">
          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-950 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Admission Settings</span>
          </button>
        </div>
      </form>
    );
  }

  // =========================================================================
  // 3. CBT SYSTEM SETTINGS
  // =========================================================================
  if (mode === 'cbt') {
    const needsActiveGuard = overview.activeExamsCount > 0 && (!cbtActive || !cbtOnline);
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitPut(
            '/api/super-admin/settings/cbt',
            {
              cbtActive,
              defaultDurationMinutes: cbtDuration,
              defaultNavigationRule: cbtNav,
              defaultRandomizeQuestions: cbtRandQ,
              defaultRandomizeOptions: cbtRandOpt,
              defaultAutoSubmitOnTimeout: cbtAutoSubmit,
              defaultResultVisibility: cbtVisibility,
              defaultInstructions: cbtInstructions,
              onlineEnabled: cbtOnline,
              offlineSyncEnabled: cbtOfflineSync,
              offlineSyncIntervalMinutes: cbtSyncMins,
              confirmActiveExamSafe
            },
            'CBT system settings saved safely'
          );
        }}
        className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 max-w-4xl"
      >
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <MonitorCheck className="w-4 h-4 text-[#062E22]" />
          <div>
            <h2 className="text-sm font-bold text-slate-900">CBT Examination Default Settings</h2>
            <p className="text-xs text-slate-500">
              Defaults apply to newly created CBT assessments and never interrupt ongoing exam sessions unexpectedly.
            </p>
          </div>
        </div>

        {renderFeedback()}

        {overview.activeExamsCount > 0 && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>
              {overview.activeExamsCount} live CBT examination session(s) active. Safe default updates will not interrupt candidates in progress.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <label className="p-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between cursor-pointer">
            <span className="font-bold text-slate-900">CBT System Access Enabled</span>
            <input type="checkbox" checked={cbtActive} onChange={(e) => setCbtActive(e.target.checked)} />
          </label>
          <label className="p-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between cursor-pointer">
            <span className="font-bold text-slate-900">Online Web CBT Portal Enabled</span>
            <input type="checkbox" checked={cbtOnline} onChange={(e) => setCbtOnline(e.target.checked)} />
          </label>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Default Duration (Minutes)</label>
            <input
              type="number"
              min={5}
              max={360}
              value={cbtDuration}
              onChange={(e) => setCbtDuration(Number(e.target.value) || 60)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 tabular-nums"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Question Navigation Mode</label>
            <select
              value={cbtNav}
              onChange={(e) => setCbtNav(e.target.value as any)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
            >
              <option value="free">Free Navigation (Jump Anywhere)</option>
              <option value="sequential">Sequential (Ordered Backtrack)</option>
              <option value="no_backtrack">Strict No-Backtrack</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Default Result Visibility</label>
            <select
              value={cbtVisibility}
              onChange={(e) => setCbtVisibility(e.target.value as any)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
            >
              <option value="after_close">After Examination Close</option>
              <option value="immediate">Immediate Upon Submission</option>
              <option value="manual_release">Manual Admin Release Only</option>
              <option value="hidden">Hidden From Candidate Portal</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Offline Sync Interval (Minutes)</label>
            <input
              type="number"
              min={1}
              max={120}
              value={cbtSyncMins}
              onChange={(e) => setCbtSyncMins(Number(e.target.value) || 5)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 tabular-nums"
            />
          </div>

          <div className="sm:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={cbtRandQ} onChange={(e) => setCbtRandQ(e.target.checked)} />
              <span>Randomize Questions</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={cbtRandOpt} onChange={(e) => setCbtRandOpt(e.target.checked)} />
              <span>Randomize Options</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={cbtAutoSubmit} onChange={(e) => setCbtAutoSubmit(e.target.checked)} />
              <span>Auto-Submit Timeout</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={cbtOfflineSync} onChange={(e) => setCbtOfflineSync(e.target.checked)} />
              <span>Offline Sync Package</span>
            </label>
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Default Examination Instructions</label>
            <textarea
              rows={3}
              value={cbtInstructions}
              onChange={(e) => setCbtInstructions(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>

          {needsActiveGuard && (
            <label className="sm:col-span-2 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 font-semibold flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={confirmActiveExamSafe}
                onChange={(e) => setConfirmActiveExamSafe(e.target.checked)}
              />
              <span>
                Confirm disabling CBT portal access while {overview.activeExamsCount} live session(s) exist.
              </span>
            </label>
          )}
        </div>

        <div className="flex justify-end pt-3 border-t border-slate-200">
          <button
            type="submit"
            disabled={busy || (needsActiveGuard && !confirmActiveExamSafe)}
            className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-950 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save CBT Settings</span>
          </button>
        </div>
      </form>
    );
  }

  // =========================================================================
  // 4. RESULTS SETTINGS (PRESERVES BATCH 5 GRADING + CONFIRMATION)
  // =========================================================================
  if (mode === 'results') {
    const sorTemplates = overview.documentTemplates.filter((t) => t.documentType === 'statement_of_results');
    const gp = overview.settings.gradingPolicy;
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitPut(
            '/api/super-admin/settings/results',
            {
              confirmed: resultsConfirmed,
              approvalWorkflow: resWorkflow,
              defaultPublishedVisibleToStudents: resVisibleToStudents,
              resultSheetHeaderNote: resSheetNote,
              includeGradeBreakdownOnSheet: resIncludeBreakdown,
              showRankOrStanding: resShowStanding,
              statementOfResultsPrefix: sorPrefix,
              defaultSorTemplateId: defaultSorTplId,
              resultsCheckingEnabled: flagsForm.resultsChecking
            },
            'Results configuration updated'
          );
        }}
        className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 max-w-4xl"
      >
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <Award className="w-4 h-4 text-[#062E22]" />
          <div>
            <h2 className="text-sm font-bold text-slate-900">Results Publication & Report Configuration</h2>
            <p className="text-xs text-slate-500">
              Controls result approval workflow, portal visibility, and Statement of Results defaults while preserving Batch 5 grading rules.
            </p>
          </div>
        </div>

        {renderFeedback()}

        {/* Preserved Batch 5 Grading Policy Read-Only Snapshot */}
        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
          <p className="font-bold text-slate-900">
            Batch 5 Official Grading Policy Status:{' '}
            <span className={gp?.isConfigured ? 'text-emerald-700' : 'text-amber-700'}>
              {gp?.isConfigured ? `Configured (${gp.scaleName || 'Official'})` : 'Pending Official Approval in Results Management'}
            </span>
          </p>
          <p className="text-slate-600 tabular-nums">
            Pass Mark: {gp?.passMark ?? 'Not configured'} · GPA/CGPA Engine: {gp?.enableGpaCgpa ? 'Enabled' : 'Disabled'} · Scale Bands: {overview.settings.gradingScale?.length || 0}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Result Approval Workflow</label>
            <select
              value={resWorkflow}
              onChange={(e) => setResWorkflow(e.target.value as any)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
            >
              <option value="lecturer_hod_exam_publish">Lecturer -&gt; HOD -&gt; Exam Officer -&gt; Publish</option>
              <option value="lecturer_exam_publish">Lecturer -&gt; Exam Officer -&gt; Publish</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Statement of Results Template</label>
            <select
              value={defaultSorTplId}
              onChange={(e) => setDefaultSorTplId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
            >
              {sorTemplates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} (v{t.currentVersion})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Statement Ref Prefix</label>
            <input
              value={sorPrefix}
              onChange={(e) => setSorPrefix(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Result Sheet Header Note</label>
            <input
              value={resSheetNote}
              onChange={(e) => setResSheetNote(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>

          <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={resVisibleToStudents}
                onChange={(e) => setResVisibleToStudents(e.target.checked)}
              />
              <span>Visible to Students Once Published</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={resIncludeBreakdown}
                onChange={(e) => setResIncludeBreakdown(e.target.checked)}
              />
              <span>Include CA/Exam Score Breakdown</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={resShowStanding}
                onChange={(e) => setResShowStanding(e.target.checked)}
              />
              <span>Display Academic Standing Note</span>
            </label>
          </div>

          <label className="sm:col-span-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-semibold flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={resultsConfirmed}
              onChange={(e) => setResultsConfirmed(e.target.checked)}
            />
            <span>Confirm applying sensitive results workflow and publication visibility settings.</span>
          </label>
        </div>

        <div className="flex justify-end pt-3 border-t border-slate-200">
          <button
            type="submit"
            disabled={busy || !resultsConfirmed}
            className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-950 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Confirmed Results Settings</span>
          </button>
        </div>
      </form>
    );
  }

  // =========================================================================
  // 5. MODULE CONTROL CENTRE
  // =========================================================================
  if (mode === 'modules') {
    const moduleItems: Array<{
      key: keyof typeof flagsForm;
      label: string;
      desc: string;
    }> = [
      { key: 'programmesDirectory', label: 'Public Website & Programmes Directory', desc: 'Public programmes, info pages, and landing showcase.' },
      { key: 'studentRegistration', label: 'Student Management & Registration', desc: 'Student portal profile & registration access.' },
      { key: 'courseRegistration', label: 'Course Registration Portal', desc: 'Allows students to register semester courses.' },
      { key: 'admissionsPortal', label: 'Admission Management Portal', desc: 'Public applicant intake & online forms.' },
      { key: 'admissionStatusChecker', label: 'Admission Status Checker', desc: 'Public admission offer status lookup.' },
      { key: 'cbtExaminations', label: 'CBT Examination System', desc: 'Candidate CBT assessment portal availability.' },
      { key: 'resultsChecking', label: 'Results Management Portal Access', desc: 'Student result portal & checking access.' },
      { key: 'documentVerification', label: 'Document Management & Verification', desc: 'Public QR & reference verification registry.' },
      { key: 'downloadCenter', label: 'Student ID Card & Download Center', desc: 'Official brochures, ID passes, and circular downloads.' },
      { key: 'newsAndEvents', label: 'Reports, Circulars & Announcements', desc: 'Live announcements ticker and institutional news.' }
    ];

    const needsGuard =
      overview.activeExamsCount > 0 &&
      (Boolean(flagsForm.maintenanceMode) || flagsForm.cbtExaminations === false);

    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitPut(
            '/api/super-admin/settings/modules',
            { featureFlags: flagsForm, confirmActiveExamSafe },
            'Module controls updated'
          );
        }}
        className="space-y-5 max-w-4xl"
      >
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <Sliders className="w-4 h-4 text-[#062E22]" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">System Module Control Centre</h2>
              <p className="text-xs text-slate-500">
                Enable or pause portal modules safely. Core Authentication, RBAC, Audit Logs, and Database services remain permanently locked ON.
              </p>
            </div>
          </div>

          {renderFeedback()}

          {/* Critical Services Lock Indicator */}
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-2.5 text-xs text-slate-700">
            <Lock className="w-4 h-4 text-[#062E22] shrink-0" />
            <span>
              <strong>Protected Infrastructure:</strong> Authentication, Role-Based Access Control, Audit Logging, and Database Persistence cannot be disabled.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {moduleItems.map((item) => {
              const enabled = flagsForm[item.key] !== false;
              return (
                <label
                  key={String(item.key)}
                  className="p-3 rounded-lg border border-slate-200 flex items-start justify-between gap-3 cursor-pointer hover:bg-slate-50"
                >
                  <div>
                    <p className="font-bold text-slate-900">{item.label}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) =>
                      setFlagsForm((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="mt-1 shrink-0"
                  />
                </label>
              );
            })}
          </div>

          {/* Maintenance Mode Section */}
          <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/70 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-amber-950">Safe Portal Maintenance Mode</p>
                <p className="text-[11px] text-amber-800">
                  Redirects public/student views to an official notice while keeping Super Admin access online.
                </p>
              </div>
              <label className="flex items-center gap-2 font-bold text-amber-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(flagsForm.maintenanceMode)}
                  onChange={(e) =>
                    setFlagsForm((prev) => ({ ...prev, maintenanceMode: e.target.checked }))
                  }
                />
                <span>{flagsForm.maintenanceMode ? 'ACTIVE' : 'OFF'}</span>
              </label>
            </div>
            {flagsForm.maintenanceMode && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={flagsForm.maintenanceNotice || ''}
                  onChange={(e) =>
                    setFlagsForm((prev) => ({ ...prev, maintenanceNotice: e.target.value }))
                  }
                  placeholder="Official maintenance notice message..."
                  className="px-3 py-2 rounded-lg border border-amber-300 bg-white"
                />
                <input
                  value={flagsForm.maintenanceUntil || ''}
                  onChange={(e) =>
                    setFlagsForm((prev) => ({ ...prev, maintenanceUntil: e.target.value }))
                  }
                  placeholder="Estimated resumption window..."
                  className="px-3 py-2 rounded-lg border border-amber-300 bg-white"
                />
              </div>
            )}
          </div>

          {needsGuard && (
            <label className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs font-semibold flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={confirmActiveExamSafe}
                onChange={(e) => setConfirmActiveExamSafe(e.target.checked)}
              />
              <span>
                Explicit confirmation: {overview.activeExamsCount} active CBT exam(s) detected. Proceed safely without deleting active sessions.
              </span>
            </label>
          )}

          <div className="flex justify-end pt-2 border-t border-slate-200">
            <button
              type="submit"
              disabled={busy || (needsGuard && !confirmActiveExamSafe)}
              className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-950 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Apply Module Controls</span>
            </button>
          </div>
        </div>
      </form>
    );
  }

  // =========================================================================
  // 6. NOTIFICATION SETTINGS (HONEST SUPPORTED CHANNELS ONLY)
  // =========================================================================
  if (mode === 'notifications') {
    const ch = overview.channelStatus;
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitPut('/api/super-admin/settings/notifications', notifForm, 'Notification settings updated');
        }}
        className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 max-w-4xl"
      >
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <Bell className="w-4 h-4 text-[#062E22]" />
          <div>
            <h2 className="text-sm font-bold text-slate-900">Notification & Announcement Settings</h2>
            <p className="text-xs text-slate-500">
              Configure supported portal announcements and administrative alert categories.
            </p>
          </div>
        </div>

        {renderFeedback()}

        {/* Honest Channel Status Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-lg border border-emerald-200 bg-emerald-50">
            <p className="font-bold text-emerald-900">In-App Portal Notices</p>
            <p className="text-[11px] text-emerald-700 mt-0.5">Active & Supported</p>
          </div>
          <div className="p-3 rounded-lg border border-emerald-200 bg-emerald-50">
            <p className="font-bold text-emerald-900">Public Ticker Banner</p>
            <p className="text-[11px] text-emerald-700 mt-0.5">Active & Supported</p>
          </div>
          <div className="p-3 rounded-lg border border-slate-200 bg-slate-50">
            <p className="font-bold text-slate-900">Email Gateway (SMTP)</p>
            <p className="text-[11px] text-slate-600 mt-0.5">
              {ch.emailConfigured ? 'Configured on Server' : 'Not Configured (Unavailable)'}
            </p>
          </div>
          <div className="p-3 rounded-lg border border-slate-200 bg-slate-50">
            <p className="font-bold text-slate-900">SMS Gateway</p>
            <p className="text-[11px] text-slate-600 mt-0.5">
              {ch.smsConfigured ? 'Configured on Server' : 'Not Configured (Unavailable)'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
          {(
            [
              ['systemAnnouncementEnabled', 'System-Wide Announcements'],
              ['admissionNotificationsEnabled', 'Admission Status & Offer Notices'],
              ['examAnnouncementsEnabled', 'CBT Examination Announcements'],
              ['resultPublicationAlertsEnabled', 'Result Publication Alerts'],
              ['adminAlertsEnabled', 'Super Admin Security & Operational Alerts'],
              ['maintenanceAnnouncementsEnabled', 'Scheduled Maintenance Notices']
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="p-3 rounded-lg border border-slate-200 flex items-center justify-between cursor-pointer"
            >
              <span className="font-semibold text-slate-800">{label}</span>
              <input
                type="checkbox"
                checked={notifForm[key]}
                onChange={(e) => setNotifForm((p) => ({ ...p, [key]: e.target.checked }))}
              />
            </label>
          ))}
        </div>

        <div className="space-y-3 text-xs pt-2 border-t border-slate-200">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Portal Announcement Message</label>
            <textarea
              rows={2}
              value={notifForm.bannerAnnouncement}
              onChange={(e) => setNotifForm((p) => ({ ...p, bannerAnnouncement: e.target.value }))}
              placeholder="Write official college announcement text..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
            <label className="flex items-center gap-2 mt-1.5 text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={notifForm.publishBannerAnnouncement}
                onChange={(e) =>
                  setNotifForm((p) => ({ ...p, publishBannerAnnouncement: e.target.checked }))
                }
              />
              <span>Broadcast immediately to active Circular Announcements feed upon saving</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end pt-3 border-t border-slate-200">
          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-950 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Notification Settings</span>
          </button>
        </div>
      </form>
    );
  }

  // =========================================================================
  // 7. SETTINGS HISTORY & VERSIONED ROLLBACK
  // =========================================================================
  const handleRollback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rollbackTarget) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/super-admin/settings/rollback', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          versionId: rollbackTarget.id,
          confirmed: rollbackConfirmed,
          reason: rollbackReason
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Rollback failed.');
      setRollbackTarget(null);
      setRollbackReason('');
      setRollbackConfirmed(false);
      await onSaved();
      window.dispatchEvent(new Event('rigchest:cpanel-updated'));
      setFeedback({
        type: 'success',
        text: `Rolled back cleanly to Version #${rollbackTarget.version} (logged as v${data.version.version}).`
      });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Rollback failed.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {renderFeedback()}

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <History className="w-4 h-4 text-[#062E22]" />
          <div>
            <h2 className="text-sm font-bold text-slate-900">Configuration Version History & Safe Rollback</h2>
            <p className="text-xs text-slate-500">
              Preview any saved configuration snapshot or roll back to a previous state without touching student, result, CBT, or issued document records.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-600">
                <th className="px-4 py-2.5">Version</th>
                <th className="px-4 py-2.5">Section</th>
                <th className="px-4 py-2.5">Summary / Change Note</th>
                <th className="px-4 py-2.5">Saved By</th>
                <th className="px-4 py-2.5">Timestamp</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {overview.versions.map((ver, index) => (
                <tr key={ver.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono font-bold text-slate-900 tabular-nums">
                    v{ver.version}
                    {index === 0 && (
                      <span className="ml-2 text-[10px] font-sans font-semibold text-emerald-700">
                        Active
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-800">{ver.section}</td>
                  <td className="px-4 py-3 text-slate-700">
                    <div>{ver.summary}</div>
                    {ver.changeNote && ver.changeNote !== ver.summary && (
                      <div className="text-[11px] text-slate-500">{ver.changeNote}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{ver.savedBy}</td>
                  <td className="px-4 py-3 text-slate-500 tabular-nums">
                    {new Date(ver.savedAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setPreviewVer(ver)}
                      className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Preview</span>
                    </button>
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setRollbackTarget(ver);
                          setRollbackReason('');
                          setRollbackConfirmed(false);
                        }}
                        className="px-2.5 py-1 rounded border border-amber-300 bg-amber-50 hover:bg-amber-100 font-semibold text-amber-900 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Rollback</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Preview Snapshot Drawer / Panel */}
      {previewVer && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <p className="font-bold text-slate-900">
              Snapshot Preview — Version v{previewVer.version} ({previewVer.section})
            </p>
            <button
              type="button"
              onClick={() => setPreviewVer(null)}
              className="text-slate-500 hover:text-slate-900 font-semibold cursor-pointer"
            >
              Close Preview
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="font-bold text-slate-700 mb-1">School Identity</p>
              <p>{previewVer.snapshot.settings.institutionName}</p>
              <p className="text-slate-500">
                Session: {previewVer.snapshot.settings.currentSession} · Sem {previewVer.snapshot.settings.currentSemester}
              </p>
            </div>
            <div>
              <p className="font-bold text-slate-700 mb-1">Branding & Access</p>
              <p className="font-mono">
                Colors: {previewVer.snapshot.settings.branding?.primaryColor || '#062E22'} /{' '}
                {previewVer.snapshot.settings.branding?.secondaryColor || '#10B981'}
              </p>
              <p className="text-slate-500">
                Admission: {previewVer.snapshot.settings.admissionOpen ? 'Open' : 'Closed'} · CBT:{' '}
                {previewVer.snapshot.settings.cbtActive ? 'Active' : 'Disabled'}
              </p>
            </div>
            <div>
              <p className="font-bold text-slate-700 mb-1">Maintenance & Flags</p>
              <p>Maintenance Mode: {previewVer.snapshot.featureFlags.maintenanceMode ? 'ON' : 'OFF'}</p>
              <p className="text-slate-500">
                Results Checking: {previewVer.snapshot.featureFlags.resultsChecking !== false ? 'Enabled' : 'Disabled'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Rollback Confirmation Modal */}
      {rollbackTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleRollback}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl text-xs"
          >
            <h3 className="text-sm font-bold text-slate-900">
              Confirm Settings Rollback to Version v{rollbackTarget.version}
            </h3>
            <p className="text-slate-600">
              Restoring configuration from <strong>{rollbackTarget.section}</strong> will reinstate those settings safely without overwriting students, academic results, CBT attempts, or generated documents.
            </p>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Rollback Justification (Min 5 characters)
              </label>
              <textarea
                required
                minLength={5}
                rows={3}
                value={rollbackReason}
                onChange={(e) => setRollbackReason(e.target.value)}
                placeholder="Reason for restoring previous configuration..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
            <label className="flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={rollbackConfirmed}
                onChange={(e) => setRollbackConfirmed(e.target.checked)}
              />
              <span>Confirm restoring Version v{rollbackTarget.version} as active configuration.</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRollbackTarget(null)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy || !rollbackConfirmed || rollbackReason.trim().length < 5}
                className="px-4 py-1.5 rounded-lg bg-[#062E22] hover:bg-emerald-950 disabled:opacity-50 text-white font-bold cursor-pointer"
              >
                {busy ? 'Rolling Back...' : 'Confirm Rollback'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
