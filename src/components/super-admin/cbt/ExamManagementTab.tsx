import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Search,
  Calendar,
  Settings,
  Users,
  CheckCircle2,
  XCircle,
  PauseCircle,
  PlayCircle,
  Archive,
  Edit3,
  ListChecks,
  AlertTriangle,
  X,
  Tag,
  ShieldCheck
} from 'lucide-react';
import {
  CBTExamCategoryItem,
  CBTOverviewPayload,
  CBTQuestionBankItem,
  CBTScheduleConflict,
  CBTStudentGroupItem,
  EnrichedCBTExamRecord
} from '../types';

interface ExamManagementTabProps {
  exams: EnrichedCBTExamRecord[];
  categories: CBTExamCategoryItem[];
  studentGroups: CBTStudentGroupItem[];
  lookups: CBTOverviewPayload['lookups'];
  initialMode?: 'list' | 'schedule';
  onRefresh: () => void;
}

const STATUS_BADGE: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  scheduled: 'bg-sky-50 text-sky-800 border-sky-200',
  draft: 'bg-slate-100 text-slate-700 border-slate-200',
  paused: 'bg-amber-50 text-amber-800 border-amber-200',
  completed: 'bg-slate-100 text-slate-700 border-slate-300',
  cancelled: 'bg-rose-50 text-rose-800 border-rose-200',
  archived: 'bg-slate-100 text-slate-500 border-slate-200'
};

export const ExamManagementTab: React.FC<ExamManagementTabProps> = ({
  exams,
  categories,
  studentGroups,
  lookups,
  initialMode = 'list',
  onRefresh
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'schedule'>(initialMode);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [notice, setNotice] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  useEffect(() => {
    setViewMode(initialMode);
  }, [initialMode]);

  // Create / Edit / Schedule Modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<EnrichedCBTExamRecord | null>(null);
  const [savingExam, setSavingExam] = useState(false);
  const [editorError, setEditorError] = useState<string | null>(null);
  const [conflicts, setConflicts] = useState<CBTScheduleConflict[]>([]);
  const [confirmConflictOverride, setConfirmConflictOverride] = useState(false);

  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [level, setLevel] = useState(100);
  const [session, setSession] = useState('');
  const [examType, setExamType] = useState('Examination');
  const [examDate, setExamDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('17:00');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [passMarkPct, setPassMarkPct] = useState(50);
  const [venue, setVenue] = useState('College CBT Hall');
  const [instructions, setInstructions] = useState(
    'Read every question carefully before selecting your answer. Leaving the examination window is logged.'
  );
  const [publishNow, setPublishNow] = useState(false);

  // Exam Settings inside modal
  const [randomizeQuestions, setRandomizeQuestions] = useState(true);
  const [randomizeOptions, setRandomizeOptions] = useState(true);
  const [navigationRule, setNavigationRule] = useState<'free' | 'sequential' | 'no_backtrack'>('free');
  const [attemptLimit, setAttemptLimit] = useState(1);
  const [autoSubmitOnTimeout, setAutoSubmitOnTimeout] = useState(true);
  const [resultVisibility, setResultVisibility] = useState<'immediate' | 'after_close' | 'manual_release' | 'hidden'>('immediate');
  const [deliveryMode, setDeliveryMode] = useState<'online' | 'offline' | 'hybrid'>('hybrid');
  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>([]);
  const [requireRegistered, setRequireRegistered] = useState(false);
  const [requireFeeClearance, setRequireFeeClearance] = useState(false);

  // Cancel Exam Modal
  const [cancelTarget, setCancelTarget] = useState<EnrichedCBTExamRecord | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // Categories Config Modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatWeight, setNewCatWeight] = useState(30);
  const [savingCat, setSavingCat] = useState(false);

  // Student Groups Modal
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupDeptId, setGroupDeptId] = useState('');
  const [groupLevel, setGroupLevel] = useState(100);
  const [groupStudentIds, setGroupStudentIds] = useState<string[]>([]);
  const [savingGroup, setSavingGroup] = useState(false);

  // Question Assignment Drawer/Modal
  const [assignQTarget, setAssignQTarget] = useState<EnrichedCBTExamRecord | null>(null);
  const [bankQuestions, setBankQuestions] = useState<CBTQuestionBankItem[]>([]);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);
  const [savingAssignQ, setSavingAssignQ] = useState(false);

  // Eligible Students Preview Modal
  const [eligTarget, setEligTarget] = useState<EnrichedCBTExamRecord | null>(null);
  const [eligLoading, setEligLoading] = useState(false);
  const [eligData, setEligData] = useState<{
    eligibleCount: number;
    ineligibleCount: number;
    students: Array<{
      id: string;
      fullName: string;
      matricNumber: string;
      level: number;
      status: string;
      eligible: boolean;
      reasons: string[];
      attemptsCount: number;
    }>;
  } | null>(null);

  const openCreateExam = () => {
    const firstCourse = lookups.courses[0];
    setEditingExam(null);
    setTitle('');
    setCourseId(firstCourse?.id || '');
    setDepartmentId(firstCourse?.departmentId || lookups.departments[0]?.id || '');
    setLevel(firstCourse?.level || 100);
    setSession(lookups.sessions.find((s) => s.isCurrent)?.name || lookups.sessions[0]?.name || '2025/2026');
    setExamType(categories.find((c) => c.isActive)?.name || 'Examination');
    const today = new Date().toISOString().slice(0, 10);
    setExamDate(today);
    setStartTime('08:00');
    setEndTime('17:00');
    setDurationMinutes(45);
    setPassMarkPct(50);
    setVenue('College CBT Hall');
    setInstructions('Read every question carefully before selecting your answer. Leaving the examination window is logged.');
    setPublishNow(false);
    setRandomizeQuestions(true);
    setRandomizeOptions(true);
    setNavigationRule('free');
    setAttemptLimit(1);
    setAutoSubmitOnTimeout(true);
    setResultVisibility('immediate');
    setDeliveryMode('hybrid');
    setSelectedGroupIds([]);
    setRequireRegistered(false);
    setRequireFeeClearance(false);
    setConflicts([]);
    setConfirmConflictOverride(false);
    setEditorError(null);
    setEditorOpen(true);
  };

  const openEditExam = (ex: EnrichedCBTExamRecord) => {
    setEditingExam(ex);
    setTitle(ex.title);
    setCourseId(ex.courseId);
    setDepartmentId(ex.departmentId || '');
    setLevel(ex.level || 100);
    setSession(ex.session || '2025/2026');
    setExamType(ex.examType || 'Examination');
    setExamDate(ex.examDate || ex.startDate.slice(0, 10));
    setStartTime(ex.startTime || ex.startDate.slice(11, 16) || '08:00');
    setEndTime(ex.endTime || ex.endDate.slice(11, 16) || '17:00');
    setDurationMinutes(ex.durationMinutes || 45);
    setPassMarkPct(ex.passMarkPercentage || 50);
    setVenue(ex.venue || 'College CBT Hall');
    setInstructions(ex.instructions || '');
    setPublishNow(ex.isPublished);
    setRandomizeQuestions(Boolean(ex.settings?.randomizeQuestions));
    setRandomizeOptions(Boolean(ex.settings?.randomizeOptions));
    setNavigationRule(ex.settings?.navigationRule || 'free');
    setAttemptLimit(ex.settings?.attemptLimit || 1);
    setAutoSubmitOnTimeout(ex.settings?.autoSubmitOnTimeout !== false);
    setResultVisibility(ex.settings?.resultVisibility || 'immediate');
    setDeliveryMode(ex.settings?.deliveryMode || 'hybrid');
    setSelectedGroupIds(ex.assignmentRules?.approvedGroupIds || []);
    setRequireRegistered(Boolean(ex.assignmentRules?.requireRegistered));
    setRequireFeeClearance(Boolean(ex.assignmentRules?.requireFeeClearance));
    setConflicts(ex.conflicts || []);
    setConfirmConflictOverride(false);
    setEditorError(null);
    setEditorOpen(true);
  };

  const handleSaveExam = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingExam(true);
    setEditorError(null);
    try {
      const startIso = `${examDate}T${startTime}:00Z`;
      const endIso = `${examDate}T${endTime}:00Z`;
      const payload = {
        title,
        courseId,
        departmentId,
        level,
        session,
        examType,
        examDate,
        startTime,
        endTime,
        startDate: startIso,
        endDate: endIso,
        durationMinutes,
        passMarkPercentage: passMarkPct,
        venue,
        instructions,
        isPublished: publishNow,
        confirmScheduleConflict: confirmConflictOverride,
        assignmentRules: {
          courseIds: courseId ? [courseId] : [],
          departmentIds: departmentId ? [departmentId] : [],
          levels: [level],
          sessions: session ? [session] : [],
          approvedGroupIds: selectedGroupIds,
          requireRegistered,
          requireFeeClearance
        },
        settings: {
          randomizeQuestions,
          randomizeOptions,
          navigationRule,
          attemptLimit,
          autoSubmitOnTimeout,
          resultVisibility,
          deliveryMode
        }
      };

      const url = editingExam
        ? `/api/super-admin/cbt/exams/${editingExam.id}`
        : '/api/super-admin/cbt/exams';
      const method = editingExam ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (res.status === 409 && data.code === 'SCHEDULE_CONFLICT') {
        setConflicts(data.conflicts || []);
        setEditorError(data.error || 'Schedule conflict detected. Review conflicts and confirm override if intended.');
        setSavingExam(false);
        return;
      }
      if (!res.ok) throw new Error(data?.error || 'Failed to save examination.');

      setEditorOpen(false);
      setNotice(editingExam ? `Updated "${title}" successfully.` : `Created CBT examination "${title}".`);
      onRefresh();
    } catch (err: any) {
      setEditorError(err?.message || 'Unable to save examination.');
    } finally {
      setSavingExam(false);
    }
  };

  const patchExamStatus = async (ex: EnrichedCBTExamRecord, body: Record<string, unknown>, successMsg: string) => {
    setErrorBanner(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/super-admin/cbt/exams/${ex.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Action failed.');
      setNotice(successMsg);
      onRefresh();
    } catch (err: any) {
      setErrorBanner(err?.message || 'Unable to update examination status.');
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/super-admin/cbt/exams/${cancelTarget.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          status: 'cancelled',
          cancellationReason: cancelReason,
          confirmCancellation: true
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Cancellation failed.');
      setCancelTarget(null);
      setCancelReason('');
      setNotice(`Examination "${cancelTarget.title}" cancelled and recorded in audit logs.`);
      onRefresh();
    } catch (err: any) {
      setErrorBanner(err?.message || 'Unable to cancel examination.');
    } finally {
      setCancelling(false);
    }
  };

  const openAssignQuestions = async (ex: EnrichedCBTExamRecord) => {
    setAssignQTarget(ex);
    setSelectedQuestionIds((ex.questions || []).map((q) => q.id));
    try {
      const res = await fetch('/api/super-admin/cbt/questions', { credentials: 'include' });
      const data = await res.json();
      if (res.ok) setBankQuestions(data.questions || []);
    } catch {
      // handled gracefully
    }
  };

  const handleSaveAssignedQuestions = async () => {
    if (!assignQTarget) return;
    setSavingAssignQ(true);
    try {
      const res = await fetch(`/api/super-admin/cbt/exams/${assignQTarget.id}/assign-questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ questionIds: selectedQuestionIds })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Assignment failed.');
      setAssignQTarget(null);
      setNotice(`Assigned ${selectedQuestionIds.length} question(s) to ${assignQTarget.courseCode}.`);
      onRefresh();
    } catch (err: any) {
      setErrorBanner(err?.message || 'Failed to assign questions.');
    } finally {
      setSavingAssignQ(false);
    }
  };

  const openEligiblePreview = async (ex: EnrichedCBTExamRecord) => {
    setEligTarget(ex);
    setEligLoading(true);
    setEligData(null);
    try {
      const res = await fetch(`/api/super-admin/cbt/exams/${ex.id}/eligible-students`, {
        credentials: 'include'
      });
      const data = await res.json();
      if (res.ok) setEligData(data);
    } finally {
      setEligLoading(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCat(true);
    try {
      const res = await fetch('/api/super-admin/cbt/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: newCatName, defaultWeightPercent: newCatWeight })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Unable to add category.');
      setNewCatName('');
      setNotice(`Added examination category "${data.category.name}".`);
      onRefresh();
    } catch (err: any) {
      setErrorBanner(err?.message || 'Unable to add category.');
    } finally {
      setSavingCat(false);
    }
  };

  const handleToggleCategory = async (cat: CBTExamCategoryItem) => {
    const res = await fetch(`/api/super-admin/cbt/categories/${cat.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ isActive: !cat.isActive })
    });
    if (res.ok) onRefresh();
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGroup(true);
    try {
      const res = await fetch('/api/super-admin/cbt/student-groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: groupName,
          departmentId: groupDeptId || undefined,
          level: groupLevel,
          studentIds: groupStudentIds,
          isApproved: true
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Unable to create group.');
      setGroupModalOpen(false);
      setGroupName('');
      setGroupStudentIds([]);
      setNotice(`Approved student group "${data.group.name}" created.`);
      onRefresh();
    } catch (err: any) {
      setErrorBanner(err?.message || 'Failed to create group.');
    } finally {
      setSavingGroup(false);
    }
  };

  const filtered = exams.filter((ex) => {
    if (search.trim()) {
      const hay = `${ex.title} ${ex.courseCode} ${ex.courseTitle} ${ex.departmentName || ''}`.toLowerCase();
      if (!hay.includes(search.trim().toLowerCase())) return false;
    }
    if (statusFilter !== 'all' && ex.effectiveStatus !== statusFilter) return false;
    if (typeFilter !== 'all' && (ex.examType || '').toLowerCase() !== typeFilter.toLowerCase()) return false;
    if (deptFilter !== 'all' && ex.departmentId !== deptFilter) return false;
    return true;
  });

  const sortedSchedule = [...filtered].sort((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate));

  return (
    <div className="space-y-4">
      {notice && (
        <div className="px-4 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-center justify-between gap-2">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="cursor-pointer"><X className="w-3.5 h-3.5" /></button>
        </div>
      )}
      {errorBanner && (
        <div className="px-4 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center justify-between gap-2">
          <span>{errorBanner}</span>
          <button type="button" onClick={() => setErrorBanner(null)} className="cursor-pointer"><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {/* Control Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                viewMode === 'list' ? 'bg-[#062E22] text-white' : 'border border-slate-300 text-slate-700 bg-white'
              }`}
            >
              Examinations Registry
            </button>
            <button
              type="button"
              onClick={() => setViewMode('schedule')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'schedule' ? 'bg-[#062E22] text-white' : 'border border-slate-300 text-slate-700 bg-white'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" /> Timetable & Conflicts
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCatModalOpen(true)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Tag className="w-3.5 h-3.5" /> Exam Types ({categories.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setGroupDeptId(lookups.departments[0]?.id || '');
                setGroupModalOpen(true);
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" /> Student Groups ({studentGroups.length})
            </button>
            <button
              type="button"
              onClick={openCreateExam}
              className="px-3.5 py-1.5 rounded-lg bg-[#062E22] hover:bg-emerald-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Create Examination
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-slate-100">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exam title, course..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="scheduled">Scheduled</option>
            <option value="draft">Draft</option>
            <option value="paused">Paused</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="archived">Archived</option>
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
          >
            <option value="all">All Departments</option>
            {lookups.departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* View Switch: List vs Timetable */}
      {viewMode === 'list' ? (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-800">No CBT Examinations Found</p>
              <p className="text-xs text-slate-500">Create a new examination or clear search filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Examination & Course</th>
                    <th className="px-4 py-3">Type & Level</th>
                    <th className="px-4 py-3">Schedule Window</th>
                    <th className="px-4 py-3 text-right">Questions / Marks</th>
                    <th className="px-4 py-3 text-right">Eligible / Attempts</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((ex) => (
                    <tr key={ex.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900">{ex.title}</p>
                        <p className="text-[11px] text-slate-500">
                          <span className="font-mono font-semibold text-emerald-800">{ex.courseCode}</span> • {ex.departmentName || 'General'}
                        </p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700 font-medium">
                          {ex.examType || 'Examination'}
                        </span>
                        <span className="ml-1.5 text-slate-500 tabular-nums">{ex.level || 100}L</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                        <p className="text-slate-800 font-medium">{ex.examDate || ex.startDate.slice(0, 10)}</p>
                        <p className="text-[11px] text-slate-500">
                          {ex.durationMinutes} min • Pass {ex.passMarkPercentage}%
                        </p>
                        {ex.conflictsCount > 0 && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded mt-0.5">
                            <AlertTriangle className="w-3 h-3" /> {ex.conflictsCount} Overlap(s)
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                        <span className="font-semibold text-slate-900">{ex.totalQuestions} Qs</span>
                        <span className="block text-[11px] text-slate-500">{ex.totalMarks || ex.totalQuestions} Marks</span>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEligiblePreview(ex)}
                          className="text-emerald-800 hover:underline font-semibold cursor-pointer"
                        >
                          {ex.eligibleStudentsCount} Eligible
                        </button>
                        <span className="block text-[11px] text-slate-500">{ex.attemptsCount} Submitted</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded border text-[11px] font-bold uppercase ${
                            STATUS_BADGE[ex.effectiveStatus] || STATUS_BADGE.draft
                          }`}
                        >
                          {ex.effectiveStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditExam(ex)}
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                            title="Edit / Schedule / Settings"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openAssignQuestions(ex)}
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                            title="Assign Questions"
                          >
                            <ListChecks className="w-3.5 h-3.5" />
                          </button>
                          {!ex.isPublished && ex.effectiveStatus !== 'cancelled' && ex.effectiveStatus !== 'archived' && (
                            <button
                              type="button"
                              onClick={() => patchExamStatus(ex, { isPublished: true }, `Published "${ex.title}".`)}
                              className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                              title="Publish Examination"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {ex.effectiveStatus === 'active' || ex.effectiveStatus === 'scheduled' ? (
                            <button
                              type="button"
                              onClick={() => patchExamStatus(ex, { isActive: false, status: 'paused' }, `Paused "${ex.title}".`)}
                              className="p-1.5 rounded-lg text-amber-700 hover:bg-amber-50 cursor-pointer"
                              title="Pause Examination"
                            >
                              <PauseCircle className="w-3.5 h-3.5" />
                            </button>
                          ) : ex.effectiveStatus === 'paused' ? (
                            <button
                              type="button"
                              onClick={() => patchExamStatus(ex, { isActive: true, status: 'active' }, `Activated "${ex.title}".`)}
                              className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                              title="Activate Examination"
                            >
                              <PlayCircle className="w-3.5 h-3.5" />
                            </button>
                          ) : null}
                          {ex.effectiveStatus !== 'cancelled' && ex.effectiveStatus !== 'archived' && (
                            <button
                              type="button"
                              onClick={() => {
                                setCancelReason('');
                                setCancelTarget(ex);
                              }}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                              title="Cancel Examination"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {ex.effectiveStatus !== 'archived' && (
                            <button
                              type="button"
                              onClick={() => patchExamStatus(ex, { status: 'archived' }, `Archived "${ex.title}".`)}
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                              title="Archive Examination"
                            >
                              <Archive className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* Timetable & Schedule Conflict View */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedSchedule.map((ex) => (
            <div key={ex.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono font-bold text-emerald-800">{ex.courseCode} • {ex.examType}</span>
                  <h4 className="text-sm font-bold text-slate-900">{ex.title}</h4>
                </div>
                <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${STATUS_BADGE[ex.effectiveStatus] || STATUS_BADGE.draft}`}>
                  {ex.effectiveStatus}
                </span>
              </div>
              <div className="text-xs text-slate-600 space-y-1 tabular-nums">
                <p><strong>Window:</strong> {new Date(ex.startDate).toLocaleString()} — {new Date(ex.endDate).toLocaleString()}</p>
                <p><strong>Duration:</strong> {ex.durationMinutes} mins • <strong>Venue:</strong> {ex.venue || 'College CBT Hall'}</p>
              </div>
              {ex.conflictsCount > 0 && (
                <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                  <strong>Schedule Conflict Warning:</strong> Overlaps with {ex.conflicts.map((c) => c.courseCode).join(', ')}
                </div>
              )}
              <div className="pt-2 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEditExam(ex)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Reschedule / Settings
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit / Settings Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveExam}
            className="bg-white rounded-xl border border-slate-200 max-w-3xl w-full p-5 space-y-4 shadow-xl max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="text-base font-bold text-slate-900">
                {editingExam ? `Manage Examination: ${editingExam.courseCode}` : 'Create & Schedule CBT Examination'}
              </h4>
              <button type="button" onClick={() => setEditorOpen(false)} className="text-slate-500 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {editorError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs space-y-2">
                <p className="font-semibold">{editorError}</p>
                {conflicts.length > 0 && (
                  <div className="space-y-1.5">
                    <ul className="list-disc pl-4 text-[11px]">
                      {conflicts.map((c) => (
                        <li key={c.examId}>
                          {c.courseCode} — {c.title} ({c.overlapReason})
                        </li>
                      ))}
                    </ul>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-rose-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={confirmConflictOverride}
                        onChange={(e) => setConfirmConflictOverride(e.target.checked)}
                        className="accent-rose-700"
                      />
                      Confirm schedule conflict override and save anyway
                    </label>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Examination Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="e.g., First Semester Anatomy Examination"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Course</label>
                <select
                  value={courseId}
                  onChange={(e) => {
                    setCourseId(e.target.value);
                    const c = lookups.courses.find((item) => item.id === e.target.value);
                    if (c) {
                      setDepartmentId(c.departmentId);
                      setLevel(c.level);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  {lookups.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  {lookups.departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  {lookups.levels.map((l) => (
                    <option key={l.level} value={l.level}>{l.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Session</label>
                <select
                  value={session}
                  onChange={(e) => setSession(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  {lookups.sessions.map((s) => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Exam Type</label>
                <select
                  value={examType}
                  onChange={(e) => setExamType(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  {categories.filter((c) => c.isActive).map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Exam Date</label>
                <input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Start Time</label>
                <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">End Time</label>
                <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (Min)</label>
                <input type="number" min={5} max={360} value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value) || 45)} className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Pass Mark (%)</label>
                <input type="number" min={1} max={100} value={passMarkPct} onChange={(e) => setPassMarkPct(Number(e.target.value) || 50)} className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs" />
              </div>
            </div>

            {/* Security & Delivery Settings */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Settings className="w-3.5 h-3.5 text-emerald-800" />
                Examination Rules, Delivery & Security Settings
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Navigation Rule</label>
                  <select
                    value={navigationRule}
                    onChange={(e) => setNavigationRule(e.target.value as 'free' | 'sequential' | 'no_backtrack')}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="free">Free Navigation</option>
                    <option value="sequential">Sequential Only</option>
                    <option value="no_backtrack">No Backtracking</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Result Visibility</label>
                  <select
                    value={resultVisibility}
                    onChange={(e) => setResultVisibility(e.target.value as 'immediate' | 'after_close' | 'manual_release' | 'hidden')}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="immediate">Immediate on Submit</option>
                    <option value="after_close">After Exam Window Closes</option>
                    <option value="manual_release">Manual Admin Release</option>
                    <option value="hidden">Hidden from Candidate</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Attempt Limit</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={attemptLimit}
                    onChange={(e) => setAttemptLimit(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Delivery Mode</label>
                  <select
                    value={deliveryMode}
                    onChange={(e) => setDeliveryMode(e.target.value as 'online' | 'offline' | 'hybrid')}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="hybrid">Online & Offline</option>
                    <option value="online">Online Only</option>
                    <option value="offline">Offline Lab Bundle</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-700">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={randomizeQuestions} onChange={(e) => setRandomizeQuestions(e.target.checked)} className="accent-emerald-700" />
                  Randomize Questions
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={randomizeOptions} onChange={(e) => setRandomizeOptions(e.target.checked)} className="accent-emerald-700" />
                  Randomize Options
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={autoSubmitOnTimeout} onChange={(e) => setAutoSubmitOnTimeout(e.target.checked)} className="accent-emerald-700" />
                  Auto-Submit on Timeout
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={requireRegistered} onChange={(e) => setRequireRegistered(e.target.checked)} className="accent-emerald-700" />
                  Require Approved Registration
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={requireFeeClearance} onChange={(e) => setRequireFeeClearance(e.target.checked)} className="accent-emerald-700" />
                  Require Fee Clearance
                </label>
              </div>

              {studentGroups.length > 0 && (
                <div className="pt-2 border-t border-slate-200">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Optional Approved Student Group Restriction</label>
                  <div className="flex flex-wrap gap-2">
                    {studentGroups.map((g) => {
                      const active = selectedGroupIds.includes(g.id);
                      return (
                        <button
                          type="button"
                          key={g.id}
                          onClick={() =>
                            setSelectedGroupIds((prev) =>
                              active ? prev.filter((id) => id !== g.id) : [...prev, g.id]
                            )
                          }
                          className={`px-2.5 py-1 rounded border text-[11px] font-medium cursor-pointer ${
                            active ? 'bg-emerald-800 text-white border-emerald-900' : 'bg-white text-slate-700 border-slate-300'
                          }`}
                        >
                          {g.name} ({g.studentIds.length})
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Examination Venue</label>
                <input type="text" value={venue} onChange={(e) => setVenue(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" />
              </div>
              <div className="flex items-end pb-1.5">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                  <input type="checkbox" checked={publishNow} onChange={(e) => setPublishNow(e.target.checked)} className="accent-emerald-700" />
                  Publish Examination immediately (requires attached questions)
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Candidate Instructions</label>
              <textarea rows={2} value={instructions} onChange={(e) => setInstructions(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setEditorOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">
                Cancel
              </button>
              <button type="submit" disabled={savingExam} className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-950 text-white text-xs font-semibold cursor-pointer disabled:opacity-60">
                {savingExam ? 'Saving...' : editingExam ? 'Save Exam Updates' : 'Create Examination'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Cancel Exam Confirmation Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-5 space-y-4 shadow-xl">
            <h4 className="text-base font-bold text-slate-900">Confirm Examination Cancellation</h4>
            <p className="text-xs text-slate-600">
              Cancelling <strong>{cancelTarget.title}</strong> ({cancelTarget.courseCode}) immediately blocks student access and records the reason in the audit log.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Reason for Cancellation (required)</label>
              <textarea
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g., Rescheduled to accommodate clinical ward rotation"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setCancelTarget(null)} className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">
                Keep Exam
              </button>
              <button
                type="button"
                disabled={cancelling || cancelReason.trim().length < 4}
                onClick={handleConfirmCancel}
                className="px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Questions Modal */}
      {assignQTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full p-5 space-y-4 shadow-xl max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h4 className="text-base font-bold text-slate-900">Assign Question Bank Items</h4>
                <p className="text-xs text-slate-500">{assignQTarget.courseCode} — {assignQTarget.title}</p>
              </div>
              <button type="button" onClick={() => setAssignQTarget(null)} className="text-slate-500 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="overflow-y-auto flex-1 border border-slate-200 rounded-lg divide-y divide-slate-100">
              {bankQuestions.map((q) => {
                const checked = selectedQuestionIds.includes(q.id);
                return (
                  <label key={q.id} className="flex items-start gap-3 p-3 hover:bg-slate-50 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedQuestionIds((prev) =>
                          checked ? prev.filter((id) => id !== q.id) : [...prev, q.id]
                        )
                      }
                      className="mt-0.5 accent-emerald-700"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-slate-900">{q.questionText}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        <span className="font-mono">{q.courseCode || 'GEN'}</span> • {q.topic} • {q.questionType} • {q.marks} mk
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs font-semibold text-slate-700 tabular-nums">
                {selectedQuestionIds.length} question(s) selected
              </span>
              <div className="flex gap-2">
                <button type="button" onClick={() => setAssignQTarget(null)} className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer">
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={savingAssignQ}
                  onClick={handleSaveAssignedQuestions}
                  className="px-4 py-2 rounded-lg bg-[#062E22] text-white text-xs font-semibold cursor-pointer"
                >
                  {savingAssignQ ? 'Saving...' : 'Apply Questions'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Eligible Students Preview Modal */}
      {eligTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full p-5 space-y-4 shadow-xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h4 className="text-base font-bold text-slate-900">Eligible Candidates Preview</h4>
                <p className="text-xs text-slate-500">{eligTarget.courseCode} — {eligTarget.title}</p>
              </div>
              <button type="button" onClick={() => setEligTarget(null)} className="text-slate-500 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            {eligLoading || !eligData ? (
              <div className="p-8 text-center text-xs text-slate-500">Evaluating student cohort eligibility...</div>
            ) : (
              <>
                <div className="flex gap-3 text-xs">
                  <span className="px-3 py-1 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold tabular-nums">
                    Eligible: {eligData.eligibleCount}
                  </span>
                  <span className="px-3 py-1 rounded bg-slate-100 border border-slate-200 text-slate-700 font-semibold tabular-nums">
                    Excluded: {eligData.ineligibleCount}
                  </span>
                </div>
                <div className="overflow-y-auto flex-1 border border-slate-200 rounded-lg divide-y divide-slate-100 text-xs">
                  {eligData.students.map((st) => (
                    <div key={st.id} className="p-3 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-900">
                          {st.fullName} <span className="font-mono text-slate-500">({st.matricNumber})</span>
                        </p>
                        {!st.eligible && st.reasons.length > 0 && (
                          <p className="text-[11px] text-rose-700 mt-0.5">{st.reasons.join(' ')}</p>
                        )}
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${st.eligible ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
                        {st.eligible ? 'Eligible' : 'Ineligible'}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Categories Modal */}
      {catModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="text-base font-bold text-slate-900">Examination Categories (Super Admin)</h4>
              <button type="button" onClick={() => setCatModalOpen(false)} className="text-slate-500 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg text-xs">
              {categories.map((c) => (
                <div key={c.id} className="p-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-900">{c.name} <span className="font-mono text-slate-500">({c.code})</span></p>
                    <p className="text-[11px] text-slate-500">Default Weight: {c.defaultWeightPercent ?? 0}%</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleCategory(c)}
                    className={`px-2.5 py-1 rounded border text-[11px] font-semibold cursor-pointer ${
                      c.isActive ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Disabled'}
                  </button>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddCategory} className="flex gap-2 pt-2 border-t border-slate-200">
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="New category name (e.g., OSCE)"
                required
                className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
              />
              <input
                type="number"
                min={0}
                max={100}
                value={newCatWeight}
                onChange={(e) => setNewCatWeight(Number(e.target.value) || 0)}
                className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                title="Weight %"
              />
              <button type="submit" disabled={savingCat} className="px-3.5 py-1.5 rounded-lg bg-[#062E22] text-white text-xs font-semibold cursor-pointer">
                Add
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Approved Student Group Modal */}
      {groupModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4">
          <form onSubmit={handleCreateGroup} className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="text-base font-bold text-slate-900">Create Approved CBT Student Group</h4>
              <button type="button" onClick={() => setGroupModalOpen(false)} className="text-slate-500 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Group Name</label>
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                required
                placeholder="e.g., Batch A Nursing Clinical Lab Group"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                <select value={groupDeptId} onChange={(e) => setGroupDeptId(e.target.value)} className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white">
                  {lookups.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Level</label>
                <select value={groupLevel} onChange={(e) => setGroupLevel(Number(e.target.value))} className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white">
                  {lookups.levels.map((l) => <option key={l.level} value={l.level}>{l.name}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Select Approved Students ({groupStudentIds.length})</label>
              <div className="max-h-44 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100 text-xs">
                {lookups.students.map((st) => {
                  const checked = groupStudentIds.includes(st.id);
                  return (
                    <label key={st.id} className="flex items-center gap-2.5 px-3 py-2 hover:bg-slate-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setGroupStudentIds((prev) =>
                            checked ? prev.filter((id) => id !== st.id) : [...prev, st.id]
                          )
                        }
                        className="accent-emerald-700"
                      />
                      <span className="font-medium text-slate-900">{st.fullName}</span>
                      <span className="font-mono text-slate-500 ml-auto">{st.matricNumber}</span>
                    </label>
                  );
                })}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setGroupModalOpen(false)} className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer">
                Cancel
              </button>
              <button type="submit" disabled={savingGroup} className="px-4 py-2 rounded-lg bg-[#062E22] text-white text-xs font-semibold cursor-pointer">
                {savingGroup ? 'Creating...' : 'Save Approved Group'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
