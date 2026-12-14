import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Building2,
  Layers,
  Calendar,
  Plus,
  Edit3,
  Search,
  RefreshCw,
  Users,
  CheckCircle2,
  AlertCircle,
  PauseCircle,
  PlayCircle,
  Trash2,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  AcademicCourseRecord,
  AcademicDepartmentRecord,
  AcademicLevelOverviewRecord,
  AcademicOverviewPayload,
  AcademicSessionOverviewRecord,
  EnrichedStudentRecord
} from './types';

type AcademicSubTab = 'courses' | 'departments' | 'levels' | 'sessions';
const PAGE_SIZE = 10;

export const AcademicManagementView: React.FC = () => {
  const { token, handleSessionExpired, handleUnauthorized } = useAuth();
  const [subTab, setSubTab] = useState<AcademicSubTab>('courses');
  const [data, setData] = useState<AcademicOverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Course Filters & Pagination
  const [courseSearch, setCourseSearch] = useState('');
  const [courseDeptFilter, setCourseDeptFilter] = useState('');
  const [courseLevelFilter, setCourseLevelFilter] = useState('');
  const [courseStatusFilter, setCourseStatusFilter] = useState('all');
  const [coursePage, setCoursePage] = useState(1);

  // Department Search & Pagination
  const [deptSearch, setDeptSearch] = useState('');
  const [deptPage, setDeptPage] = useState(1);

  // Course Create / Edit Modal
  const [courseModalMode, setCourseModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingCourse, setEditingCourse] = useState<AcademicCourseRecord | null>(null);
  const [cCode, setCCode] = useState('');
  const [cTitle, setCTitle] = useState('');
  const [cUnits, setCUnits] = useState('3');
  const [cDeptId, setCDeptId] = useState('');
  const [cProgId, setCProgId] = useState('');
  const [cLevel, setCLevel] = useState('100');
  const [cSemester, setCSemester] = useState<'1' | '2'>('1');
  const [cType, setCType] = useState('Core');
  const [cLecturer, setCLecturer] = useState('');
  const [cSaving, setCSaving] = useState(false);

  // Course Enrolled Modal
  const [enrolledModal, setEnrolledModal] = useState<{
    course: AcademicCourseRecord;
    enrolled: EnrichedStudentRecord[];
  } | null>(null);

  // Safe Course Delete / Migrate Modal
  const [deleteCourseTarget, setDeleteCourseTarget] = useState<AcademicCourseRecord | null>(null);
  const [migrateToCourseId, setMigrateToCourseId] = useState('');
  const [confirmMigration, setConfirmMigration] = useState(false);
  const [deletingCourse, setDeletingCourse] = useState(false);

  // Department Create / Edit Modal & Course Assignment
  const [deptModalMode, setDeptModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingDept, setEditingDept] = useState<AcademicDepartmentRecord | null>(null);
  const [dCode, setDCode] = useState('');
  const [dName, setDName] = useState('');
  const [dFacultyId, setDFacultyId] = useState('');
  const [dHodName, setDHodName] = useState('');
  const [dHodEmail, setDHodEmail] = useState('');
  const [dDesc, setDDesc] = useState('');
  const [dSaving, setDSaving] = useState(false);

  const [assignCoursesDept, setAssignCoursesDept] = useState<AcademicDepartmentRecord | null>(null);
  const [selectedCourseIdsForDept, setSelectedCourseIdsForDept] = useState<string[]>([]);

  // Level Modal & Approved Progression Modal
  const [levelModalMode, setLevelModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingLevel, setEditingLevel] = useState<AcademicLevelOverviewRecord | null>(null);
  const [lNumber, setLNumber] = useState('400');
  const [lName, setLName] = useState('');
  const [lDesc, setLDesc] = useState('');
  const [lNext, setLNext] = useState('');
  const [lMinCredits, setLMinCredits] = useState('24');
  const [lMinCgpa, setLMinCgpa] = useState('1.5');
  const [lSaving, setLSaving] = useState(false);

  const [promoteModalLevel, setPromoteModalLevel] = useState<AcademicLevelOverviewRecord | null>(null);
  const [promoteCandidates, setPromoteCandidates] = useState<EnrichedStudentRecord[]>([]);
  const [selectedPromoteIds, setSelectedPromoteIds] = useState<string[]>([]);
  const [promoteApprovalRef, setPromoteApprovalRef] = useState('');
  const [promoteConfirmChecked, setPromoteConfirmChecked] = useState(false);
  const [promoting, setPromoting] = useState(false);

  // Session Create / Edit Modal & Historical Records Modal
  const [sessModalMode, setSessModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingSess, setEditingSess] = useState<AcademicSessionOverviewRecord | null>(null);
  const [sName, setSName] = useState('');
  const [sStart, setSStart] = useState('');
  const [sEnd, setSEnd] = useState('');
  const [sSem, setSSem] = useState<'1' | '2'>('1');
  const [sAdmOpen, setSAdmOpen] = useState(false);
  const [sRegOpen, setSRegOpen] = useState(true);
  const [sDesc, setSDesc] = useState('');
  const [sSaving, setSSaving] = useState(false);

  const [confirmCurrentSess, setConfirmCurrentSess] = useState<AcademicSessionOverviewRecord | null>(null);
  const [sessionRecordsModal, setSessionRecordsModal] = useState<{
    session: AcademicSessionOverviewRecord;
    students: EnrichedStudentRecord[];
    exams: Array<{
      id: string;
      title: string;
      courseCode: string;
      courseTitle: string;
      startDate: string;
      isPublished: boolean;
      attemptsCount: number;
    }>;
  } | null>(null);

  const loadAcademicOverview = useCallback(
    async (manual = false) => {
      try {
        if (manual) setRefreshing(true);
        else setLoading(true);
        const res = await fetch('/api/super-admin/academic/overview', {
          credentials: 'include',
          headers: token ? { Authorization: `Bearer ${token}` } : undefined
        });
        if (res.status === 401) {
          handleSessionExpired();
          return;
        }
        if (res.status === 403) {
          handleUnauthorized();
          return;
        }
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(payload.error || 'Failed to load academic governance data.');
          return;
        }
        setData(payload);
        setError(null);
      } catch (err: any) {
        setError(err?.message || 'Unable to connect to academic management service.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token, handleSessionExpired, handleUnauthorized]
  );

  useEffect(() => {
    loadAcademicOverview(false);
  }, [loadAcademicOverview]);

  const filteredCourses = useMemo(() => {
    const q = courseSearch.trim().toLowerCase();
    return (data?.courses || []).filter((c) => {
      if (q && !`${c.code} ${c.title} ${c.departmentName} ${c.lecturerName || ''}`.toLowerCase().includes(q)) {
        return false;
      }
      if (courseDeptFilter && c.departmentId !== courseDeptFilter) return false;
      if (courseLevelFilter && String(c.level) !== courseLevelFilter) return false;
      if (courseStatusFilter === 'active' && !c.isActive) return false;
      if (courseStatusFilter === 'inactive' && c.isActive) return false;
      return true;
    });
  }, [data?.courses, courseSearch, courseDeptFilter, courseLevelFilter, courseStatusFilter]);

  useEffect(() => {
    setCoursePage(1);
  }, [courseSearch, courseDeptFilter, courseLevelFilter, courseStatusFilter]);

  const paginatedCourses = useMemo(() => {
    const start = (coursePage - 1) * PAGE_SIZE;
    return filteredCourses.slice(start, start + PAGE_SIZE);
  }, [filteredCourses, coursePage]);

  const filteredDepartments = useMemo(() => {
    const q = deptSearch.trim().toLowerCase();
    return (data?.departments || []).filter((d) => {
      if (!q) return true;
      return `${d.code} ${d.name} ${d.hodName} ${d.facultyName}`.toLowerCase().includes(q);
    });
  }, [data?.departments, deptSearch]);

  useEffect(() => {
    setDeptPage(1);
  }, [deptSearch]);

  const paginatedDepartments = useMemo(() => {
    const start = (deptPage - 1) * PAGE_SIZE;
    return filteredDepartments.slice(start, start + PAGE_SIZE);
  }, [filteredDepartments, deptPage]);

  // COURSE HANDLERS
  const openCourseCreate = () => {
    const firstDept = data?.departments[0];
    const firstProg = data?.programmes.find((p) => p.departmentId === firstDept?.id) || data?.programmes[0];
    setEditingCourse(null);
    setCCode('');
    setCTitle('');
    setCUnits('3');
    setCDeptId(firstDept?.id || '');
    setCProgId(firstProg?.id || '');
    setCLevel('100');
    setCSemester('1');
    setCType('Core');
    setCLecturer('');
    setCourseModalMode('create');
  };

  const openCourseEdit = (c: AcademicCourseRecord) => {
    setEditingCourse(c);
    setCCode(c.code);
    setCTitle(c.title);
    setCUnits(String(c.creditUnits));
    setCDeptId(c.departmentId);
    setCProgId(c.programmeId);
    setCLevel(String(c.level));
    setCSemester(c.semester === 2 ? '2' : '1');
    setCType(c.courseType || 'Core');
    setCLecturer(c.lecturerName || '');
    setCourseModalMode('edit');
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setCSaving(true);
    setError(null);
    try {
      const isCreate = courseModalMode === 'create';
      const url = isCreate
        ? '/api/super-admin/courses'
        : `/api/super-admin/courses/${encodeURIComponent(editingCourse!.id)}`;
      const res = await fetch(url, {
        method: isCreate ? 'POST' : 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          code: cCode,
          title: cTitle,
          creditUnits: Number(cUnits),
          departmentId: cDeptId,
          programmeId: cProgId,
          level: Number(cLevel),
          semester: Number(cSemester),
          courseType: cType,
          lecturerName: cLecturer
        })
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(payload.error || 'Failed to save course.');
        return;
      }
      setCourseModalMode(null);
      setFeedback(`Saved course ${payload.course.code} — ${payload.course.title}.`);
      await loadAcademicOverview(true);
    } finally {
      setCSaving(false);
    }
  };

  const handleToggleCourseActive = async (course: AcademicCourseRecord) => {
    setError(null);
    const res = await fetch(`/api/super-admin/courses/${encodeURIComponent(course.id)}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ isActive: !course.isActive })
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(payload.error || 'Failed to update course status.');
      return;
    }
    setFeedback(`${course.code} ${!course.isActive ? 'activated' : 'deactivated'}.`);
    await loadAcademicOverview(true);
  };

  const openEnrolledStudents = async (course: AcademicCourseRecord) => {
    const res = await fetch(`/api/super-admin/courses/${encodeURIComponent(course.id)}/enrolled`, {
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined
    });
    const payload = await res.json().catch(() => ({}));
    if (res.ok) {
      setEnrolledModal({ course, enrolled: payload.enrolled || [] });
    }
  };

  const handleDeleteOrMigrateCourse = async () => {
    if (!deleteCourseTarget) return;
    setDeletingCourse(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/super-admin/courses/${encodeURIComponent(deleteCourseTarget.id)}`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            migrateToCourseId: deleteCourseTarget.hasAcademicRecords ? migrateToCourseId : undefined,
            confirmMigration: deleteCourseTarget.hasAcademicRecords ? confirmMigration : true
          })
        }
      );
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(payload.error || 'Cannot remove course.');
        return;
      }
      setDeleteCourseTarget(null);
      setMigrateToCourseId('');
      setConfirmMigration(false);
      setFeedback(payload.message || 'Course removed safely.');
      await loadAcademicOverview(true);
    } finally {
      setDeletingCourse(false);
    }
  };

  // DEPARTMENT HANDLERS
  const openDeptCreate = () => {
    setEditingDept(null);
    setDCode('');
    setDName('');
    setDFacultyId(data?.faculties[0]?.id || 'fac-1');
    setDHodName('');
    setDHodEmail('');
    setDDesc('');
    setDeptModalMode('create');
  };

  const openDeptEdit = (d: AcademicDepartmentRecord) => {
    setEditingDept(d);
    setDCode(d.code);
    setDName(d.name);
    setDFacultyId(d.facultyId);
    setDHodName(d.hodName);
    setDHodEmail(d.hodEmail || '');
    setDDesc(d.description || '');
    setDeptModalMode('edit');
  };

  const handleSaveDept = async (e: React.FormEvent) => {
    e.preventDefault();
    setDSaving(true);
    setError(null);
    try {
      const isCreate = deptModalMode === 'create';
      const url = isCreate
        ? '/api/super-admin/departments'
        : `/api/super-admin/departments/${encodeURIComponent(editingDept!.id)}`;
      const res = await fetch(url, {
        method: isCreate ? 'POST' : 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          code: dCode,
          name: dName,
          facultyId: dFacultyId,
          hodName: dHodName,
          hodEmail: dHodEmail,
          description: dDesc
        })
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(payload.error || 'Failed to save department.');
        return;
      }
      setDeptModalMode(null);
      setFeedback(`Saved department ${payload.department.name}.`);
      await loadAcademicOverview(true);
    } finally {
      setDSaving(false);
    }
  };

  const handleToggleDeptActive = async (dept: AcademicDepartmentRecord) => {
    const res = await fetch(`/api/super-admin/departments/${encodeURIComponent(dept.id)}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ isActive: !dept.isActive })
    });
    if (res.ok) {
      setFeedback(`Department ${dept.name} ${!dept.isActive ? 'activated' : 'deactivated'}.`);
      await loadAcademicOverview(true);
    }
  };

  const openAssignCoursesModal = (dept: AcademicDepartmentRecord) => {
    const currentIds = (data?.courses || [])
      .filter((c) => c.departmentId === dept.id)
      .map((c) => c.id);
    setSelectedCourseIdsForDept(currentIds);
    setAssignCoursesDept(dept);
  };

  const handleSaveDepartmentCourses = async () => {
    if (!assignCoursesDept) return;
    const res = await fetch(
      `/api/super-admin/departments/${encodeURIComponent(assignCoursesDept.id)}`,
      {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ assignCourseIds: selectedCourseIdsForDept })
      }
    );
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(payload.error || 'Failed to assign courses.');
      return;
    }
    setAssignCoursesDept(null);
    setFeedback(`Course assignments updated for ${assignCoursesDept.name}.`);
    await loadAcademicOverview(true);
  };

  // LEVEL HANDLERS
  const openLevelCreate = () => {
    setEditingLevel(null);
    setLNumber('400');
    setLName('400 Level');
    setLDesc('');
    setLNext('');
    setLMinCredits('96');
    setLMinCgpa('1.5');
    setLevelModalMode('create');
  };

  const openLevelEdit = (lvl: AcademicLevelOverviewRecord) => {
    setEditingLevel(lvl);
    setLNumber(String(lvl.level));
    setLName(lvl.name);
    setLDesc(lvl.description);
    setLNext(lvl.nextLevel ? String(lvl.nextLevel) : '');
    setLMinCredits(String(lvl.minCreditsForProgression || 24));
    setLMinCgpa(String(lvl.minCgpaForProgression || 1.5));
    setLevelModalMode('edit');
  };

  const handleSaveLevel = async (e: React.FormEvent) => {
    e.preventDefault();
    setLSaving(true);
    setError(null);
    try {
      const isCreate = levelModalMode === 'create';
      const url = isCreate
        ? '/api/super-admin/academic-levels'
        : `/api/super-admin/academic-levels/${editingLevel!.level}`;
      const res = await fetch(url, {
        method: isCreate ? 'POST' : 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          level: Number(lNumber),
          name: lName,
          description: lDesc,
          nextLevel: lNext ? Number(lNext) : null,
          minCreditsForProgression: Number(lMinCredits),
          minCgpaForProgression: Number(lMinCgpa)
        })
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(payload.error || 'Failed to save academic level.');
        return;
      }
      setLevelModalMode(null);
      setFeedback(`Updated academic level ${payload.level.name}.`);
      await loadAcademicOverview(true);
    } finally {
      setLSaving(false);
    }
  };

  const handleToggleLevelActive = async (lvl: AcademicLevelOverviewRecord) => {
    const res = await fetch(`/api/super-admin/academic-levels/${lvl.level}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ isActive: !lvl.isActive })
    });
    if (res.ok) {
      setFeedback(`${lvl.name} ${!lvl.isActive ? 'activated' : 'deactivated'}.`);
      await loadAcademicOverview(true);
    }
  };

  const openPromoteModal = async (lvl: AcademicLevelOverviewRecord) => {
    const res = await fetch(`/api/super-admin/students?level=${lvl.level}&status=active`, {
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined
    });
    const payload = await res.json().catch(() => ({}));
    setPromoteCandidates(payload.students || []);
    setSelectedPromoteIds([]);
    setPromoteApprovalRef('');
    setPromoteConfirmChecked(false);
    setPromoteModalLevel(lvl);
  };

  const handleApprovedPromote = async () => {
    if (!promoteModalLevel || !promoteModalLevel.nextLevel) return;
    setPromoting(true);
    setError(null);
    try {
      const res = await fetch('/api/super-admin/academic-levels/promote', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          fromLevel: promoteModalLevel.level,
          toLevel: promoteModalLevel.nextLevel,
          studentIds: selectedPromoteIds,
          approvalReference: promoteApprovalRef,
          confirmProgression: promoteConfirmChecked
        })
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(payload.error || 'Level progression rejected.');
        return;
      }
      setPromoteModalLevel(null);
      setFeedback(
        `Promoted ${payload.promotedCount} student(s) from ${promoteModalLevel.name} to ${promoteModalLevel.nextLevel} Level.`
      );
      await loadAcademicOverview(true);
    } finally {
      setPromoting(false);
    }
  };

  // SESSION HANDLERS
  const openSessCreate = () => {
    setEditingSess(null);
    setSName('2026/2027');
    setSStart('2026-10-01');
    setSEnd('2027-08-31');
    setSSem('1');
    setSAdmOpen(false);
    setSRegOpen(false);
    setSDesc('');
    setSessModalMode('create');
  };

  const openSessEdit = (s: AcademicSessionOverviewRecord) => {
    setEditingSess(s);
    setSName(s.name);
    setSStart(s.startDate);
    setSEnd(s.endDate);
    setSSem(s.currentSemester === 2 ? '2' : '1');
    setSAdmOpen(s.admissionOpen);
    setSRegOpen(s.courseRegistrationOpen);
    setSDesc(s.description || '');
    setSessModalMode('edit');
  };

  const handleSaveSess = async (e: React.FormEvent) => {
    e.preventDefault();
    setSSaving(true);
    setError(null);
    try {
      const isCreate = sessModalMode === 'create';
      const url = isCreate
        ? '/api/super-admin/academic-sessions'
        : `/api/super-admin/academic-sessions/${encodeURIComponent(editingSess!.id)}`;
      const res = await fetch(url, {
        method: isCreate ? 'POST' : 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          name: sName,
          startDate: sStart,
          endDate: sEnd,
          currentSemester: Number(sSem),
          admissionOpen: sAdmOpen,
          courseRegistrationOpen: sRegOpen,
          description: sDesc
        })
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(payload.error || 'Failed to save academic session.');
        return;
      }
      setSessModalMode(null);
      setFeedback(`Saved academic session ${payload.session.name}.`);
      await loadAcademicOverview(true);
    } finally {
      setSSaving(false);
    }
  };

  const handleSetCurrentSession = async () => {
    if (!confirmCurrentSess) return;
    const res = await fetch(
      `/api/super-admin/academic-sessions/${encodeURIComponent(confirmCurrentSess.id)}`,
      {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ isCurrent: true })
      }
    );
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(payload.error || 'Failed to switch active session.');
      return;
    }
    setConfirmCurrentSess(null);
    setFeedback(
      `Current academic session set to ${payload.session.name}. Historical records remain preserved.`
    );
    await loadAcademicOverview(true);
  };

  const handleToggleSessActive = async (sess: AcademicSessionOverviewRecord) => {
    const res = await fetch(`/api/super-admin/academic-sessions/${encodeURIComponent(sess.id)}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ isActive: !sess.isActive })
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(payload.error || 'Unable to update session state.');
      return;
    }
    setFeedback(`Session ${sess.name} ${!sess.isActive ? 'activated' : 'deactivated'}.`);
    await loadAcademicOverview(true);
  };

  const openSessionRecords = async (sess: AcademicSessionOverviewRecord) => {
    const res = await fetch(
      `/api/super-admin/academic-sessions/${encodeURIComponent(sess.id)}/records`,
      {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined
      }
    );
    const payload = await res.json().catch(() => ({}));
    if (res.ok) {
      setSessionRecordsModal(payload);
    }
  };

  return (
    <div className="space-y-6">
      {/* Context Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Academic Structure & Curriculum Control</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Current Session:{' '}
            <span className="font-mono font-semibold text-emerald-900">
              {data?.currentSession || '2025/2026'}
            </span>{' '}
            · Semester {data?.currentSemester || 1} · Historical session and academic records are preserved.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadAcademicOverview(true)}
          disabled={refreshing}
          className="self-start md:self-auto px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl w-fit">
        {[
          { id: 'courses' as AcademicSubTab, label: 'Course Management', icon: BookOpen },
          { id: 'departments' as AcademicSubTab, label: 'Department Management', icon: Building2 },
          { id: 'levels' as AcademicSubTab, label: 'Academic Levels', icon: Layers },
          { id: 'sessions' as AcademicSubTab, label: 'Academic Sessions', icon: Calendar }
        ].map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {feedback}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-emerald-800 hover:underline text-[11px] font-semibold cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {loading && !data ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-12 bg-slate-100 rounded animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* 1. COURSE MANAGEMENT */}
          {subTab === 'courses' && data && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 flex-1">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={courseSearch}
                      onChange={(e) => setCourseSearch(e.target.value)}
                      placeholder="Search course code or title..."
                      className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <select
                    value={courseDeptFilter}
                    onChange={(e) => setCourseDeptFilter(e.target.value)}
                    className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="">All Departments</option>
                    {data.departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={courseLevelFilter}
                    onChange={(e) => setCourseLevelFilter(e.target.value)}
                    className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="">All Levels</option>
                    {data.academicLevels.map((l) => (
                      <option key={l.level} value={String(l.level)}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={courseStatusFilter}
                    onChange={(e) => setCourseStatusFilter(e.target.value)}
                    className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active Only</option>
                    <option value="inactive">Inactive Only</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={openCourseCreate}
                  className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Course</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                      <th className="py-2.5 px-4">Code & Title</th>
                      <th className="py-2.5 px-4">Department / Programme</th>
                      <th className="py-2.5 px-4">Level / Sem</th>
                      <th className="py-2.5 px-4 text-right">Units</th>
                      <th className="py-2.5 px-4 text-right">Enrolled</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {paginatedCourses.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4">
                          <p className="font-mono font-bold text-slate-900">{c.code}</p>
                          <p className="text-slate-600">{c.title}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-900">{c.departmentName}</p>
                          <p className="text-[11px] text-slate-500">{c.programmeCode}</p>
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums whitespace-nowrap">
                          {c.level}L · Sem {c.semester}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">{c.creditUnits}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          <button
                            type="button"
                            onClick={() => openEnrolledStudents(c)}
                            className="text-emerald-800 font-semibold hover:underline cursor-pointer"
                          >
                            {c.enrolledCount}
                          </button>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`font-semibold ${
                              c.isActive ? 'text-emerald-800' : 'text-slate-500'
                            }`}
                          >
                            {c.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                          <button
                            type="button"
                            onClick={() => openCourseEdit(c)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleCourseActive(c)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                          >
                            {c.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteCourseTarget(c);
                              setMigrateToCourseId('');
                              setConfirmMigration(false);
                            }}
                            className="p-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 cursor-pointer"
                            title="Safe Delete / Migrate"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredCourses.length > PAGE_SIZE && (
                <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                  <span className="font-mono tabular-nums">
                    {filteredCourses.length} course(s)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={coursePage <= 1}
                      onClick={() => setCoursePage((p) => Math.max(1, p - 1))}
                      className="px-2.5 py-1 rounded border border-slate-300 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono tabular-nums">
                      {coursePage} / {Math.ceil(filteredCourses.length / PAGE_SIZE)}
                    </span>
                    <button
                      type="button"
                      disabled={coursePage >= Math.ceil(filteredCourses.length / PAGE_SIZE)}
                      onClick={() => setCoursePage((p) => p + 1)}
                      className="px-2.5 py-1 rounded border border-slate-300 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 2. DEPARTMENT MANAGEMENT */}
          {subTab === 'departments' && data && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative w-full sm:w-80">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={deptSearch}
                    onChange={(e) => setDeptSearch(e.target.value)}
                    placeholder="Search departments, codes, or HODs..."
                    className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <button
                  type="button"
                  onClick={openDeptCreate}
                  className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Department</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                      <th className="py-2.5 px-4">Code & Department</th>
                      <th className="py-2.5 px-4">Head of Department</th>
                      <th className="py-2.5 px-4 text-right">Students</th>
                      <th className="py-2.5 px-4 text-right">Courses</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {paginatedDepartments.map((d) => (
                      <tr key={d.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-900">
                            <span className="font-mono text-emerald-900">{d.code}</span> · {d.name}
                          </p>
                          <p className="text-[11px] text-slate-500">{d.facultyName}</p>
                        </td>
                        <td className="py-3 px-4 text-slate-700">{d.hodName}</td>
                        <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                          {d.studentCount}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">{d.courseCount}</td>
                        <td className="py-3 px-4">
                          <span className={`font-semibold ${d.isActive ? 'text-emerald-800' : 'text-slate-500'}`}>
                            {d.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                          <button
                            type="button"
                            onClick={() => openAssignCoursesModal(d)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                          >
                            Assign Courses
                          </button>
                          <button
                            type="button"
                            onClick={() => openDeptEdit(d)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleDeptActive(d)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                          >
                            {d.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. ACADEMIC LEVEL MANAGEMENT */}
          {subTab === 'levels' && data && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Academic Levels & Approved Progression Rules</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Students are never promoted automatically. Level progression requires explicit Super Admin approval and an Academic Board reference.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openLevelCreate}
                  className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Level</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {data.academicLevels.map((lvl) => (
                  <div key={lvl.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-base font-bold text-slate-900 font-mono tabular-nums">{lvl.name}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">{lvl.description}</p>
                      </div>
                      <span
                        className={`text-xs font-semibold shrink-0 ${
                          lvl.isActive ? 'text-emerald-800' : 'text-slate-500'
                        }`}
                      >
                        {lvl.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
                      <div>
                        <p className="text-slate-500">Enrolled Students</p>
                        <p className="font-bold font-mono tabular-nums text-slate-900">{lvl.studentCount}</p>
                      </div>
                      <div>
                        <p className="text-slate-500">Assigned Courses</p>
                        <p className="font-bold font-mono tabular-nums text-slate-900">{lvl.courseCount}</p>
                      </div>
                      <div>
                        <p className="text-slate-500">Next Level</p>
                        <p className="font-semibold font-mono text-slate-900">
                          {lvl.nextLevel ? `${lvl.nextLevel} Level` : 'Graduating Year'}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">Min Credits / CGPA</p>
                        <p className="font-semibold font-mono tabular-nums text-slate-900">
                          {lvl.minCreditsForProgression || 24} · {lvl.minCgpaForProgression || 1.5}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => openLevelEdit(lvl)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        Edit Rules
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleLevelActive(lvl)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        {lvl.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      {lvl.nextLevel && (
                        <button
                          type="button"
                          onClick={() => openPromoteModal(lvl)}
                          className="px-3 py-1.5 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <ArrowUpRight className="w-3.5 h-3.5" />
                          <span>Approved Progression</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. ACADEMIC SESSION MANAGEMENT */}
          {subTab === 'sessions' && data && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Academic Sessions & Historical Preservation</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Create academic sessions, switch the current session cleanly, and inspect registered students and exams without overwriting past sessions.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openSessCreate}
                  className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Session</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                      <th className="py-2.5 px-4">Academic Session</th>
                      <th className="py-2.5 px-4">Duration</th>
                      <th className="py-2.5 px-4">Semester / Portals</th>
                      <th className="py-2.5 px-4 text-right">Students</th>
                      <th className="py-2.5 px-4 text-right">Exams</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {data.academicSessions.map((sess) => (
                      <tr key={sess.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">
                          {sess.name}
                          {sess.isCurrent && (
                            <span className="ml-2 text-[11px] font-sans font-semibold text-emerald-800">
                              (Current)
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-600">
                          {sess.startDate} to {sess.endDate}
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          Sem {sess.currentSemester} · Adm: {sess.admissionOpen ? 'Open' : 'Closed'} · Reg:{' '}
                          {sess.courseRegistrationOpen ? 'Open' : 'Closed'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                          {sess.registeredStudentsCount}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">{sess.examCount}</td>
                        <td className="py-3 px-4">
                          <span className={`font-semibold ${sess.isActive ? 'text-emerald-800' : 'text-slate-500'}`}>
                            {sess.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                          <button
                            type="button"
                            onClick={() => openSessionRecords(sess)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                          >
                            View Records
                          </button>
                          <button
                            type="button"
                            onClick={() => openSessEdit(sess)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                          >
                            Edit
                          </button>
                          {!sess.isCurrent && (
                            <>
                              <button
                                type="button"
                                onClick={() => setConfirmCurrentSess(sess)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white font-semibold cursor-pointer"
                              >
                                Set Current
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleSessActive(sess)}
                                className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                              >
                                {sess.isActive ? 'Deactivate' : 'Activate'}
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* COURSE MODAL */}
      {courseModalMode && data && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                {courseModalMode === 'create' ? 'Add New Course' : `Edit Course · ${editingCourse?.code}`}
              </h3>
              <button type="button" onClick={() => setCourseModalMode(null)} className="cursor-pointer">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSaveCourse} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Course Code *</label>
                  <input
                    required
                    value={cCode}
                    onChange={(e) => setCCode(e.target.value)}
                    placeholder="e.g. NUR 205"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Credit Units *</label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    required
                    value={cUnits}
                    onChange={(e) => setCUnits(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Course Title *</label>
                <input
                  required
                  value={cTitle}
                  onChange={(e) => setCTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Department *</label>
                  <select
                    value={cDeptId}
                    onChange={(e) => {
                      const nextD = e.target.value;
                      setCDeptId(nextD);
                      const p = data.programmes.find((pr) => pr.departmentId === nextD);
                      if (p) setCProgId(p.id);
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {data.departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Programme *</label>
                  <select
                    value={cProgId}
                    onChange={(e) => setCProgId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {data.programmes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.code} — {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Level *</label>
                  <select
                    value={cLevel}
                    onChange={(e) => setCLevel(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {data.academicLevels.map((l) => (
                      <option key={l.level} value={String(l.level)}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Semester *</label>
                  <select
                    value={cSemester}
                    onChange={(e) => setCSemester(e.target.value === '2' ? '2' : '1')}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="1">1st Semester</option>
                    <option value="2">2nd Semester</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Course Type</label>
                  <select
                    value={cType}
                    onChange={(e) => setCType(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Core">Core</option>
                    <option value="General">General</option>
                    <option value="Clinical">Clinical</option>
                    <option value="Practical">Practical</option>
                    <option value="Elective">Elective</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Assigned Lecturer</label>
                <input
                  value={cLecturer}
                  onChange={(e) => setCLecturer(e.target.value)}
                  placeholder="Lecturer name"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCourseModalMode(null)}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={cSaving}
                  className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white font-semibold cursor-pointer"
                >
                  {cSaving ? 'Saving...' : 'Save Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ENROLLED STUDENTS MODAL */}
      {enrolledModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                Enrolled Students · {enrolledModal.course.code} ({enrolledModal.enrolled.length})
              </h3>
              <button type="button" onClick={() => setEnrolledModal(null)} className="cursor-pointer">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            {enrolledModal.enrolled.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No students currently registered for this course.</p>
            ) : (
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-200 text-xs">
                {enrolledModal.enrolled.map((st) => (
                  <div key={st.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-900">{st.fullName}</p>
                      <p className="font-mono text-slate-500">{st.matricNumber}</p>
                    </div>
                    <span className="font-mono text-slate-600">{st.level} Level · {st.session}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SAFE COURSE DELETE / MIGRATION MODAL */}
      {deleteCourseTarget && data && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl text-xs">
            <h3 className="text-sm font-bold text-slate-900">
              {deleteCourseTarget.hasAcademicRecords
                ? `Protected Course · ${deleteCourseTarget.code}`
                : `Remove Course · ${deleteCourseTarget.code}`}
            </h3>
            {deleteCourseTarget.hasAcademicRecords ? (
              <div className="space-y-3">
                <p className="text-slate-600">
                  {deleteCourseTarget.code} has{' '}
                  <strong>{deleteCourseTarget.academicReferences.totalCount}</strong> linked academic record(s). Deletion is blocked unless you safely migrate all references to another active course.
                </p>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Migrate Academic Records To:
                  </label>
                  <select
                    value={migrateToCourseId}
                    onChange={(e) => setMigrateToCourseId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="">Select replacement course...</option>
                    {data.courses
                      .filter((c) => c.id !== deleteCourseTarget.id)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.code} — {c.title}
                        </option>
                      ))}
                  </select>
                </div>
                <label className="flex items-start gap-2 text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmMigration}
                    onChange={(e) => setConfirmMigration(e.target.checked)}
                  />
                  <span>
                    I confirm migrating all registrations, results, and CBT exams to the selected course before removing {deleteCourseTarget.code}.
                  </span>
                </label>
              </div>
            ) : (
              <p className="text-slate-600">
                No student registrations, results, or CBT exams are linked to {deleteCourseTarget.code}. Proceed with removal?
              </p>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteCourseTarget(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  deletingCourse ||
                  (deleteCourseTarget.hasAcademicRecords && (!migrateToCourseId || !confirmMigration))
                }
                onClick={handleDeleteOrMigrateCourse}
                className="px-4 py-2 rounded-lg bg-red-700 hover:bg-red-800 text-white font-semibold disabled:opacity-40 cursor-pointer"
              >
                {deletingCourse ? 'Processing...' : 'Confirm Removal'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DEPARTMENT MODAL */}
      {deptModalMode && data && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-5 space-y-4 shadow-xl text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                {deptModalMode === 'create' ? 'Create Department' : `Edit ${editingDept?.name}`}
              </h3>
              <button type="button" onClick={() => setDeptModalMode(null)} className="cursor-pointer">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSaveDept} className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Code *</label>
                  <input
                    required
                    value={dCode}
                    onChange={(e) => setDCode(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Department Name *</label>
                  <input
                    required
                    value={dName}
                    onChange={(e) => setDName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Faculty *</label>
                <select
                  value={dFacultyId}
                  onChange={(e) => setDFacultyId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  {data.faculties.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">HOD Name</label>
                  <input
                    value={dHodName}
                    onChange={(e) => setDHodName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">HOD Email</label>
                  <input
                    type="email"
                    value={dHodEmail}
                    onChange={(e) => setDHodEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={dDesc}
                  onChange={(e) => setDDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeptModalMode(null)}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={dSaving}
                  className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white font-semibold cursor-pointer"
                >
                  {dSaving ? 'Saving...' : 'Save Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ASSIGN COURSES TO DEPARTMENT MODAL */}
      {assignCoursesDept && data && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-5 space-y-4 shadow-xl text-xs">
            <h3 className="text-sm font-bold text-slate-900">
              Assign Courses to {assignCoursesDept.name}
            </h3>
            <div className="max-h-64 overflow-y-auto divide-y divide-slate-200 border border-slate-200 rounded-lg">
              {data.courses.map((c) => {
                const checked = selectedCourseIdsForDept.includes(c.id);
                return (
                  <label key={c.id} className="flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-slate-50">
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          setSelectedCourseIdsForDept((prev) =>
                            e.target.checked ? [...prev, c.id] : prev.filter((x) => x !== c.id)
                          );
                        }}
                      />
                      <span className="font-mono font-semibold text-slate-900">{c.code}</span>
                      <span className="text-slate-600">{c.title}</span>
                    </span>
                    <span className="text-[11px] text-slate-400">{c.departmentCode}</span>
                  </label>
                );
              })}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAssignCoursesDept(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveDepartmentCourses}
                className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white font-semibold cursor-pointer"
              >
                Apply Assignments
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LEVEL RULES MODAL */}
      {levelModalMode && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl text-xs">
            <h3 className="text-sm font-bold text-slate-900">
              {levelModalMode === 'create' ? 'Add Academic Level' : `Edit ${editingLevel?.name} Rules`}
            </h3>
            <form onSubmit={handleSaveLevel} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Level Code *</label>
                  <input
                    type="number"
                    disabled={levelModalMode === 'edit'}
                    required
                    value={lNumber}
                    onChange={(e) => setLNumber(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Display Name *</label>
                  <input
                    required
                    value={lName}
                    onChange={(e) => setLName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Next Level</label>
                  <input
                    type="number"
                    value={lNext}
                    onChange={(e) => setLNext(e.target.value)}
                    placeholder="None"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Min Credits</label>
                  <input
                    type="number"
                    value={lMinCredits}
                    onChange={(e) => setLMinCredits(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Min CGPA</label>
                  <input
                    type="number"
                    step="0.01"
                    value={lMinCgpa}
                    onChange={(e) => setLMinCgpa(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={lDesc}
                  onChange={(e) => setLDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setLevelModalMode(null)}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={lSaving}
                  className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white font-semibold cursor-pointer"
                >
                  {lSaving ? 'Saving...' : 'Save Level'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* APPROVED LEVEL PROGRESSION MODAL */}
      {promoteModalLevel && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-5 space-y-4 shadow-xl text-xs">
            <h3 className="text-sm font-bold text-slate-900">
              Approved Progression: {promoteModalLevel.name} → {promoteModalLevel.nextLevel} Level
            </h3>
            <p className="text-slate-600">
              Select verified active students and provide the Academic Board approval reference. Automatic promotion is disabled.
            </p>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Senate / Academic Board Approval Reference *
              </label>
              <input
                value={promoteApprovalRef}
                onChange={(e) => setPromoteApprovalRef(e.target.value)}
                placeholder="e.g. RIGCHEST/AB/2026/MIN-04"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div className="max-h-48 overflow-y-auto divide-y divide-slate-200 border border-slate-200 rounded-lg">
              {promoteCandidates.length === 0 ? (
                <p className="p-3 text-slate-500">No active students in {promoteModalLevel.name}.</p>
              ) : (
                promoteCandidates.map((st) => (
                  <label key={st.id} className="flex items-center justify-between px-3 py-2 cursor-pointer">
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedPromoteIds.includes(st.id)}
                        onChange={(e) =>
                          setSelectedPromoteIds((prev) =>
                            e.target.checked ? [...prev, st.id] : prev.filter((x) => x !== st.id)
                          )
                        }
                      />
                      <span className="font-semibold text-slate-900">{st.fullName}</span>
                    </span>
                    <span className="font-mono text-slate-500">
                      {st.matricNumber} · CGPA {st.cgpa.toFixed(2)}
                    </span>
                  </label>
                ))
              )}
            </div>
            <label className="flex items-start gap-2 text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={promoteConfirmChecked}
                onChange={(e) => setPromoteConfirmChecked(e.target.checked)}
              />
              <span>Confirm approved progression for the selected student(s).</span>
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPromoteModalLevel(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  promoting ||
                  !promoteConfirmChecked ||
                  !promoteApprovalRef.trim() ||
                  selectedPromoteIds.length === 0
                }
                onClick={handleApprovedPromote}
                className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white font-semibold disabled:opacity-40 cursor-pointer"
              >
                {promoting ? 'Processing...' : `Promote (${selectedPromoteIds.length})`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SESSION MODAL */}
      {sessModalMode && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl text-xs">
            <h3 className="text-sm font-bold text-slate-900">
              {sessModalMode === 'create'
                ? 'Create Academic Session'
                : `Edit Session · ${editingSess?.name}`}
            </h3>
            <form onSubmit={handleSaveSess} className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Session Label (YYYY/YYYY) *</label>
                <input
                  required
                  disabled={sessModalMode === 'edit'}
                  value={sName}
                  onChange={(e) => setSName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono disabled:bg-slate-50"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={sStart}
                    onChange={(e) => setSStart(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">End Date</label>
                  <input
                    type="date"
                    value={sEnd}
                    onChange={(e) => setSEnd(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Semester</label>
                <select
                  value={sSem}
                  onChange={(e) => setSSem(e.target.value === '2' ? '2' : '1')}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="1">1st Semester</option>
                  <option value="2">2nd Semester</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sAdmOpen}
                    onChange={(e) => setSAdmOpen(e.target.checked)}
                  />
                  <span>Admissions Portal Open</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sRegOpen}
                    onChange={(e) => setSRegOpen(e.target.checked)}
                  />
                  <span>Course Registration Open</span>
                </label>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Notes</label>
                <input
                  value={sDesc}
                  onChange={(e) => setSDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSessModalMode(null)}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sSaving}
                  className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white font-semibold cursor-pointer"
                >
                  {sSaving ? 'Saving...' : 'Save Session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM CURRENT SESSION SWITCH */}
      {confirmCurrentSess && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl text-xs">
            <h3 className="text-sm font-bold text-slate-900">
              Set Current Academic Session to {confirmCurrentSess.name}
            </h3>
            <p className="text-slate-600">
              This will switch the active college session to{' '}
              <strong className="font-mono">{confirmCurrentSess.name}</strong> without modifying or overwriting any previous session’s student, registration, result, or examination records.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmCurrentSess(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSetCurrentSession}
                className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white font-semibold cursor-pointer"
              >
                Confirm Switch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SESSION HISTORICAL RECORDS MODAL */}
      {sessionRecordsModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-5 space-y-4 shadow-xl text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                Session Records · {sessionRecordsModal.session.name}
              </h3>
              <button
                type="button"
                onClick={() => setSessionRecordsModal(null)}
                className="cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900">
                  Registered Students ({sessionRecordsModal.students.length})
                </h4>
                <div className="max-h-56 overflow-y-auto divide-y divide-slate-200 border border-slate-200 rounded-lg">
                  {sessionRecordsModal.students.length === 0 ? (
                    <p className="p-3 text-slate-500">No students registered in this session.</p>
                  ) : (
                    sessionRecordsModal.students.map((st) => (
                      <div key={st.id} className="p-2.5">
                        <p className="font-semibold text-slate-900">{st.fullName}</p>
                        <p className="font-mono text-slate-500">
                          {st.matricNumber} · {st.level}L
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-900">
                  Examination Records ({sessionRecordsModal.exams.length})
                </h4>
                <div className="max-h-56 overflow-y-auto divide-y divide-slate-200 border border-slate-200 rounded-lg">
                  {sessionRecordsModal.exams.length === 0 ? (
                    <p className="p-3 text-slate-500">No CBT examinations linked to this session.</p>
                  ) : (
                    sessionRecordsModal.exams.map((ex) => (
                      <div key={ex.id} className="p-2.5">
                        <p className="font-semibold text-slate-900">{ex.title}</p>
                        <p className="font-mono text-slate-500">
                          {ex.courseCode} · {ex.attemptsCount} attempt(s)
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
