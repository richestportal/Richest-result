import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  RefreshCw,
  UserPlus,
  Edit3,
  Eye,
  UserCheck,
  UserX,
  PauseCircle,
  PlayCircle,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Users,
  FileSpreadsheet,
  ClipboardCheck,
  ChevronLeft,
  ChevronRight,
  Camera,
  X,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { EnrichedStudentRecord, StudentProfileDetailsPayload } from './types';
import { StudentProfileViewer } from './StudentProfileViewer';
import { StudentImportExportView } from './StudentImportExportView';
import { Level100StudentsView } from '../public/Level100StudentsView';

type StudentSubTab = 'registry' | 'registration_control' | 'import_export' | 'level100_roster';

interface StudentFiltersMeta {
  departments: Array<{ id: string; code: string; name: string }>;
  programmes: Array<{ id: string; code: string; name: string; departmentId: string }>;
  levels: Array<{ level: number; name: string; isActive: boolean }>;
  sessions: Array<{ id: string; name: string; isCurrent: boolean; isActive: boolean }>;
}

interface DuplicateScanResult {
  duplicateMatrics: Array<{
    value: string;
    count: number;
    students: Array<{ id: string; fullName: string; email: string; level: number }>;
  }>;
  duplicateEmails: Array<{
    value: string;
    count: number;
    students: Array<{ id: string; fullName: string; matricNumber: string }>;
  }>;
  totalConflicts: number;
}

const PAGE_SIZE = 10;

export const StudentManagementView: React.FC = () => {
  const { token, handleSessionExpired, handleUnauthorized } = useAuth();
  const [subTab, setSubTab] = useState<StudentSubTab>('registry');

  const [students, setStudents] = useState<EnrichedStudentRecord[]>([]);
  const [filtersMeta, setFiltersMeta] = useState<StudentFiltersMeta>({
    departments: [],
    programmes: [],
    levels: [],
    sessions: []
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Filters & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [progFilter, setProgFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [sessionFilter, setSessionFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  // Selected Profile Viewer
  const [selectedProfile, setSelectedProfile] = useState<StudentProfileDetailsPayload | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [savingPhoto, setSavingPhoto] = useState(false);

  // Duplicate Scanner (Registration Control)
  const [dupScan, setDupScan] = useState<DuplicateScanResult | null>(null);
  const [dupLoading, setDupLoading] = useState(false);

  // Create / Edit Modal
  const [formMode, setFormMode] = useState<'create' | 'edit' | null>(null);
  const [editingStudent, setEditingStudent] = useState<EnrichedStudentRecord | null>(null);
  const [formFirstName, setFormFirstName] = useState('');
  const [formLastName, setFormLastName] = useState('');
  const [formMatric, setFormMatric] = useState('');
  const [formAutoMatric, setFormAutoMatric] = useState(true);
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formGender, setFormGender] = useState<'Male' | 'Female'>('Female');
  const [formProgrammeId, setFormProgrammeId] = useState('');
  const [formDepartmentId, setFormDepartmentId] = useState('');
  const [formLevel, setFormLevel] = useState('100');
  const [formSession, setFormSession] = useState('');
  const [formStatus, setFormStatus] = useState('Active');
  const [formRegStatus, setFormRegStatus] = useState<'approved' | 'pending' | 'rejected'>('approved');
  const [formPhotoUrl, setFormPhotoUrl] = useState('');
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [matricDupWarning, setMatricDupWarning] = useState<string | null>(null);

  // Status Confirmation Dialog
  const [confirmState, setConfirmState] = useState<{
    student: EnrichedStudentRecord;
    nextStatus: 'Active' | 'Inactive' | 'Suspended';
    title: string;
    description: string;
  } | null>(null);
  const [suspensionReason, setSuspensionReason] = useState('');
  const [confirmBusy, setConfirmBusy] = useState(false);

  const loadStudents = useCallback(
    async (manual = false) => {
      try {
        if (manual) setRefreshing(true);
        else setLoading(true);

        const res = await fetch('/api/super-admin/students', {
          method: 'GET',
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
          setError(payload.error || 'Failed to load student records.');
          return;
        }

        setStudents(payload.students || []);
        if (payload.filters) setFiltersMeta(payload.filters);
        setError(null);
      } catch (err: any) {
        setError(err?.message || 'Unable to reach student records service.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token, handleSessionExpired, handleUnauthorized]
  );

  useEffect(() => {
    loadStudents(false);
  }, [loadStudents]);

  const runDuplicateScan = useCallback(async () => {
    setDupLoading(true);
    try {
      const res = await fetch('/api/super-admin/students/duplicates/check', {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined
      });
      if (res.ok) {
        const data = await res.json();
        setDupScan(data);
      }
    } finally {
      setDupLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (subTab === 'registration_control') {
      runDuplicateScan();
    }
  }, [subTab, runDuplicateScan]);

  const openProfileViewer = async (studentId: string) => {
    setProfileLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/super-admin/students/${encodeURIComponent(studentId)}`, {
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
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Failed to load student academic profile.');
        return;
      }
      setSelectedProfile(data);
    } catch (err: any) {
      setError(err?.message || 'Error loading student profile.');
    } finally {
      setProfileLoading(false);
    }
  };

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      if (q) {
        const hay = `${s.fullName} ${s.firstName} ${s.lastName} ${s.matricNumber} ${s.email}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (deptFilter && s.departmentId !== deptFilter) return false;
      if (progFilter && s.programmeId !== progFilter) return false;
      if (levelFilter && String(s.level) !== levelFilter) return false;
      if (sessionFilter && s.session !== sessionFilter) return false;
      if (statusFilter !== 'all' && s.status.toLowerCase() !== statusFilter) return false;
      return true;
    });
  }, [students, searchQuery, deptFilter, progFilter, levelFilter, sessionFilter, statusFilter]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, deptFilter, progFilter, levelFilter, sessionFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const paginatedStudents = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredStudents.slice(start, start + PAGE_SIZE);
  }, [filteredStudents, page]);

  const activeFiltersQuery = useMemo(() => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (deptFilter) params.set('departmentId', deptFilter);
    if (progFilter) params.set('programmeId', progFilter);
    if (levelFilter) params.set('level', levelFilter);
    if (sessionFilter) params.set('session', sessionFilter);
    if (statusFilter && statusFilter !== 'all') params.set('status', statusFilter);
    return params.toString();
  }, [searchQuery, deptFilter, progFilter, levelFilter, sessionFilter, statusFilter]);

  const checkMatricDuplicate = async (val: string, excludeId?: string) => {
    const clean = val.trim();
    if (!clean) {
      setMatricDupWarning(null);
      return;
    }
    try {
      const qs = new URLSearchParams({ matricNumber: clean });
      if (excludeId) qs.set('excludeId', excludeId);
      const res = await fetch(`/api/super-admin/students/duplicates/check?${qs.toString()}`, {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined
      });
      if (res.ok) {
        const data = await res.json();
        if (data.isDuplicate) {
          setMatricDupWarning(
            `Conflict: "${clean}" is already assigned to ${data.studentMatches?.[0]?.fullName || 'another student'}.`
          );
        } else {
          setMatricDupWarning(null);
        }
      }
    } catch {
      // ignore transient check failure
    }
  };

  const openCreateModal = () => {
    const defaultProg = filtersMeta.programmes[0];
    const defaultSess = filtersMeta.sessions.find((s) => s.isCurrent)?.name || filtersMeta.sessions[0]?.name || '2025/2026';
    setEditingStudent(null);
    setFormFirstName('');
    setFormLastName('');
    setFormMatric('');
    setFormAutoMatric(true);
    setFormEmail('');
    setFormPhone('');
    setFormGender('Female');
    setFormProgrammeId(defaultProg?.id || '');
    setFormDepartmentId(defaultProg?.departmentId || filtersMeta.departments[0]?.id || '');
    setFormLevel('100');
    setFormSession(defaultSess);
    setFormStatus('Active');
    setFormRegStatus('approved');
    setFormPhotoUrl('');
    setFormError(null);
    setMatricDupWarning(null);
    setFormMode('create');
  };

  const openEditModal = (s: EnrichedStudentRecord) => {
    setEditingStudent(s);
    setFormFirstName(s.firstName || '');
    setFormLastName(s.lastName || '');
    setFormMatric(s.matricNumber || '');
    setFormAutoMatric(false);
    setFormEmail(s.email || '');
    setFormPhone(s.phone || '');
    setFormGender(s.gender === 'Male' ? 'Male' : 'Female');
    setFormProgrammeId(s.programmeId || '');
    setFormDepartmentId(s.departmentId || '');
    setFormLevel(String(s.level || 100));
    setFormSession(s.session || '2025/2026');
    setFormStatus(s.status || 'Active');
    setFormRegStatus(s.registrationStatus || 'approved');
    setFormPhotoUrl(s.passportUrl || '');
    setFormError(null);
    setMatricDupWarning(null);
    setFormMode('edit');
  };

  const handleFormPhotoPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setFormError('Photograph must be PNG, JPG, or WEBP.');
      return;
    }
    if (file.size > 600 * 1024) {
      setFormError('Photograph size must be under 600 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSaving(true);
    try {
      const isCreate = formMode === 'create';
      const url = isCreate
        ? '/api/super-admin/students'
        : `/api/super-admin/students/${encodeURIComponent(editingStudent!.id)}`;
      const method = isCreate ? 'POST' : 'PATCH';

      const bodyPayload: Record<string, any> = {
        firstName: formFirstName,
        lastName: formLastName,
        email: formEmail,
        phone: formPhone,
        gender: formGender,
        programmeId: formProgrammeId,
        departmentId: formDepartmentId,
        level: Number(formLevel),
        session: formSession,
        status: formStatus,
        registrationStatus: formRegStatus,
        passportUrl: formPhotoUrl
      };

      if (isCreate) {
        bodyPayload.autoGenerateMatric = formAutoMatric;
        if (!formAutoMatric) bodyPayload.matricNumber = formMatric;
      } else {
        bodyPayload.matricNumber = formMatric;
      }

      const res = await fetch(url, {
        method,
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(bodyPayload)
      });

      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (res.status === 403) {
        handleUnauthorized();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data.error || 'Unable to save student record.');
        return;
      }

      setFormMode(null);
      setFeedback(
        isCreate
          ? `Registered student ${data.student.fullName} (${data.student.matricNumber}).`
          : `Updated profile for ${data.student.fullName}.`
      );
      await loadStudents(true);
      if (selectedProfile && !isCreate && selectedProfile.student.id === data.student.id) {
        await openProfileViewer(data.student.id);
      }
    } catch (err: any) {
      setFormError(err?.message || 'Network error while saving student.');
    } finally {
      setFormSaving(false);
    }
  };

  const handleConfirmStatusChange = async () => {
    if (!confirmState) return;
    setConfirmBusy(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/super-admin/students/${encodeURIComponent(confirmState.student.id)}`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            status: confirmState.nextStatus,
            suspensionReason:
              confirmState.nextStatus === 'Suspended' ? suspensionReason.trim() : undefined
          })
        }
      );
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Failed to update student account status.');
        return;
      }
      const updatedId = confirmState.student.id;
      setConfirmState(null);
      setSuspensionReason('');
      setFeedback(`Updated account status for ${data.student.fullName} to ${data.student.status}.`);
      await loadStudents(true);
      if (selectedProfile && selectedProfile.student.id === updatedId) {
        await openProfileViewer(updatedId);
      }
    } finally {
      setConfirmBusy(false);
    }
  };

  const handleRegistrationReview = async (
    student: EnrichedStudentRecord,
    decision: 'approved' | 'rejected'
  ) => {
    setError(null);
    const res = await fetch(
      `/api/super-admin/students/${encodeURIComponent(student.id)}/registration-review`,
      {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ decision })
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || 'Failed to update registration status.');
      return;
    }
    setFeedback(`Registration marked ${decision} for ${student.fullName}.`);
    await loadStudents(true);
    if (selectedProfile && selectedProfile.student.id === student.id) {
      await openProfileViewer(student.id);
    }
  };

  const handleUploadProfilePhoto = async (studentId: string, dataUrl: string) => {
    setSavingPhoto(true);
    try {
      const res = await fetch(`/api/super-admin/students/${encodeURIComponent(studentId)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ passportUrl: dataUrl })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Unable to update student photograph.');
        return;
      }
      setFeedback('Student photograph updated successfully.');
      await loadStudents(true);
      await openProfileViewer(studentId);
    } finally {
      setSavingPhoto(false);
    }
  };

  if (selectedProfile) {
    return (
      <>
        <StudentProfileViewer
          details={selectedProfile}
          onBack={() => setSelectedProfile(null)}
          onOpenEdit={() => openEditModal(selectedProfile.student)}
          onRequestStatusChange={(nextStatus, title, description) =>
            setConfirmState({
              student: selectedProfile.student,
              nextStatus,
              title,
              description
            })
          }
          onRegistrationDecision={(dec) =>
            handleRegistrationReview(selectedProfile.student, dec)
          }
          onUploadPhoto={(dataUrl) => handleUploadProfilePhoto(selectedProfile.student.id, dataUrl)}
          savingPhoto={savingPhoto}
        />

        {/* Shared Modals */}
        {formMode && renderStudentFormModal()}
        {confirmState && renderConfirmStatusModal()}
      </>
    );
  }

  function renderStudentFormModal() {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-5 space-y-4 shadow-xl my-8">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              {formMode === 'create'
                ? 'Register New Student Record'
                : `Edit Student · ${editingStudent?.matricNumber}`}
            </h3>
            <button
              type="button"
              onClick={() => setFormMode(null)}
              className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {formError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleFormSubmitWrapper} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">First Name *</label>
                <input
                  type="text"
                  required
                  value={formFirstName}
                  onChange={(e) => setFormFirstName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-hidden focus:border-emerald-800"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Last Name *</label>
                <input
                  type="text"
                  required
                  value={formLastName}
                  onChange={(e) => setFormLastName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-hidden focus:border-emerald-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">Registration / Matric Number</label>
                  {formMode === 'create' && (
                    <label className="inline-flex items-center gap-1 text-[11px] text-emerald-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formAutoMatric}
                        onChange={(e) => {
                          setFormAutoMatric(e.target.checked);
                          if (e.target.checked) setMatricDupWarning(null);
                        }}
                      />
                      Auto-generate
                    </label>
                  )}
                </div>
                <input
                  type="text"
                  disabled={formMode === 'create' && formAutoMatric}
                  required={!(formMode === 'create' && formAutoMatric)}
                  value={formMode === 'create' && formAutoMatric ? 'RGCHST/{PROG}/{YEAR}/{SEQ}' : formMatric}
                  onChange={(e) => {
                    setFormMatric(e.target.value);
                    checkMatricDuplicate(e.target.value, editingStudent?.id);
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono disabled:bg-slate-50 disabled:text-slate-400"
                />
                {matricDupWarning && (
                  <p className="text-[11px] text-amber-800 mt-1 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                    {matricDupWarning}
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Gender</label>
                <select
                  value={formGender}
                  onChange={(e) => setFormGender(e.target.value === 'Male' ? 'Male' : 'Female')}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Student Status</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Suspended">Suspended</option>
                  <option value="Graduated">Graduated</option>
                  <option value="Withdrawn">Withdrawn</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Course / Programme *</label>
                <select
                  required
                  value={formProgrammeId}
                  onChange={(e) => {
                    const nextProgId = e.target.value;
                    setFormProgrammeId(nextProgId);
                    const matched = filtersMeta.programmes.find((p) => p.id === nextProgId);
                    if (matched) setFormDepartmentId(matched.departmentId);
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  {filtersMeta.programmes.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} — {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Department *</label>
                <select
                  required
                  value={formDepartmentId}
                  onChange={(e) => setFormDepartmentId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  {filtersMeta.departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Academic Level *</label>
                <select
                  value={formLevel}
                  onChange={(e) => setFormLevel(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  {(filtersMeta.levels.length > 0
                    ? filtersMeta.levels
                    : [
                        { level: 100, name: '100 Level', isActive: true },
                        { level: 200, name: '200 Level', isActive: true },
                        { level: 300, name: '300 Level', isActive: true }
                      ]
                  ).map((l) => (
                    <option key={l.level} value={String(l.level)}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Academic Session *</label>
                <select
                  value={formSession}
                  onChange={(e) => setFormSession(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  {(filtersMeta.sessions.length > 0
                    ? filtersMeta.sessions
                    : [{ id: 'curr', name: '2025/2026', isCurrent: true, isActive: true }]
                  ).map((sess) => (
                    <option key={sess.id} value={sess.name}>
                      {sess.name} {sess.isCurrent ? '(Current)' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Registration Status</label>
                <select
                  value={formRegStatus}
                  onChange={(e) => setFormRegStatus(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="approved">Approved</option>
                  <option value="pending">Pending Review</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <label className="block font-semibold text-slate-700">Student Photograph (URL or Upload)</label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  placeholder="https://... or upload image file"
                  value={formPhotoUrl.startsWith('data:image/') ? '[Uploaded Image Data]' : formPhotoUrl}
                  onChange={(e) => setFormPhotoUrl(e.target.value)}
                  className="flex-1 px-3 py-2 border border-slate-300 rounded-lg"
                />
                <label className="px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap">
                  <Camera className="w-3.5 h-3.5" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleFormPhotoPick}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={formSaving}
                onClick={() => setFormMode(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={formSaving || Boolean(matricDupWarning)}
                className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white font-semibold cursor-pointer disabled:opacity-50"
              >
                {formSaving
                  ? 'Saving...'
                  : formMode === 'create'
                    ? 'Register Student'
                    : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  function handleFormSubmitWrapper(e: React.FormEvent) {
    return handleSaveForm(e);
  }

  function renderConfirmStatusModal() {
    if (!confirmState) return null;
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-slate-900">{confirmState.title}</h3>
          <p className="text-xs text-slate-600">{confirmState.description}</p>
          {confirmState.nextStatus === 'Suspended' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Suspension Reason *
              </label>
              <textarea
                rows={2}
                value={suspensionReason}
                onChange={(e) => setSuspensionReason(e.target.value)}
                placeholder="State institutional reason for suspension..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
          )}
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={confirmBusy}
              onClick={() => {
                setConfirmState(null);
                setSuspensionReason('');
              }}
              className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={confirmBusy}
              onClick={handleConfirmStatusChange}
              className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {confirmBusy ? 'Updating...' : 'Confirm Action'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeCount = students.filter((s) => s.status === 'Active').length;
  const pendingRegCount = students.filter((s) => s.registrationStatus === 'pending').length;
  const suspendedCount = students.filter((s) => s.status === 'Suspended' || s.status === 'Inactive').length;

  return (
    <div className="space-y-6">
      {/* Header & Workspace Sub-Tabs */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Student Management & Registration Control</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage registered students, verify profiles and academic histories, detect duplicate matriculations, and import/export spreadsheets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => loadStudents(true)}
            disabled={refreshing}
            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Register Student</span>
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl w-fit">
        {[
          { id: 'registry' as StudentSubTab, label: 'Students Registry', icon: Users },
          { id: 'registration_control' as StudentSubTab, label: 'Registration Control', icon: ClipboardCheck },
          { id: 'import_export' as StudentSubTab, label: 'Import / Export Centre', icon: FileSpreadsheet },
          { id: 'level100_roster' as StudentSubTab, label: '100 Level Students List (Matriculation Roster)', icon: GraduationCap }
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

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500">Registered Students</p>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
            {students.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500">Active Accounts</p>
          <p className="text-2xl font-bold text-emerald-800 font-mono tabular-nums mt-1">
            {activeCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500">Pending Registration Review</p>
          <p className="text-2xl font-bold text-amber-700 font-mono tabular-nums mt-1">
            {pendingRegCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500">Suspended / Inactive</p>
          <p className="text-2xl font-bold text-slate-700 font-mono tabular-nums mt-1">
            {suspendedCount}
          </p>
        </div>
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

      {/* TAB 1: STUDENTS REGISTRY */}
      {subTab === 'registry' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {/* Search & Filters */}
          <div className="p-4 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
            <div className="relative lg:col-span-2">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name or registration number..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-hidden focus:border-emerald-800"
              />
            </div>

            <select
              value={progFilter}
              onChange={(e) => setProgFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
            >
              <option value="">All Courses</option>
              {filtersMeta.programmes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.name}
                </option>
              ))}
            </select>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
            >
              <option value="">All Departments</option>
              {filtersMeta.departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>

            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
            >
              <option value="">All Levels</option>
              {filtersMeta.levels.map((l) => (
                <option key={l.level} value={String(l.level)}>
                  {l.name}
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <select
                value={sessionFilter}
                onChange={(e) => setSessionFilter(e.target.value)}
                className="flex-1 px-2.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              >
                <option value="">All Sessions</option>
                {filtersMeta.sessions.map((sess) => (
                  <option key={sess.id} value={sess.name}>
                    {sess.name}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="p-8 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 bg-slate-100 rounded animate-pulse" />
              ))}
            </div>
          ) : paginatedStudents.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Users className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">No Matching Students Found</p>
              <p className="text-xs text-slate-500">
                Adjust your search or filters, or register a new student record.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                    <th className="py-2.5 px-4">Student</th>
                    <th className="py-2.5 px-4">Reg. Number</th>
                    <th className="py-2.5 px-4">Course & Department</th>
                    <th className="py-2.5 px-4">Level / Session</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {paginatedStudents.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                            {s.passportUrl ? (
                              <img
                                src={s.passportUrl}
                                alt={s.fullName}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-[11px] font-bold text-slate-500">
                                {`${s.firstName?.[0] || ''}${s.lastName?.[0] || ''}`.toUpperCase() || 'ST'}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate">{s.fullName}</p>
                            <p className="text-[11px] text-slate-500 truncate">{s.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums font-semibold text-emerald-900 whitespace-nowrap">
                        {s.matricNumber}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{s.programmeCode || s.programmeName}</p>
                        <p className="text-[11px] text-slate-500">{s.departmentName}</p>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums whitespace-nowrap">
                        <p className="font-semibold text-slate-900">{s.level} Level</p>
                        <p className="text-[11px] text-slate-500">{s.session}</p>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <p
                          className={`font-semibold ${
                            s.status === 'Active'
                              ? 'text-emerald-800'
                              : s.status === 'Suspended'
                                ? 'text-amber-800'
                                : 'text-slate-600'
                          }`}
                        >
                          {s.status}
                        </p>
                        <p className="text-[11px] text-slate-500 capitalize">
                          Reg: {s.registrationStatus}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={profileLoading}
                            onClick={() => openProfileViewer(s.id)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Profile</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(s)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          {s.status === 'Active' ? (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  student: s,
                                  nextStatus: 'Suspended',
                                  title: 'Suspend Student Account',
                                  description: `Suspend ${s.fullName} (${s.matricNumber})? Their records will remain intact.`
                                })
                              }
                              className="p-1.5 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 cursor-pointer"
                              title="Suspend Student"
                            >
                              <PauseCircle className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  student: s,
                                  nextStatus: 'Active',
                                  title: 'Reinstate Student Account',
                                  description: `Restore active access for ${s.fullName} (${s.matricNumber})?`
                                })
                              }
                              className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 cursor-pointer"
                              title="Activate / Reinstate Student"
                            >
                              <PlayCircle className="w-3.5 h-3.5" />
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

          {/* Pagination */}
          {filteredStudents.length > PAGE_SIZE && (
            <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
              <span className="font-mono tabular-nums">
                Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filteredStudents.length)} of{' '}
                {filteredStudents.length}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1 rounded border border-slate-300 bg-white disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Prev
                </button>
                <span className="font-mono tabular-nums px-2">
                  {page} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2.5 py-1 rounded border border-slate-300 bg-white disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: REGISTRATION CONTROL */}
      {subTab === 'registration_control' && (
        <div className="space-y-6">
          {/* Duplicate Registration Scanner */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Duplicate Registration Number & Identity Audit
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Scans the entire student registry for duplicate matriculation/registration numbers or duplicate student emails.
                </p>
              </div>
              <button
                type="button"
                onClick={runDuplicateScan}
                disabled={dupLoading}
                className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${dupLoading ? 'animate-spin' : ''}`} />
                <span>Re-scan Registry</span>
              </button>
            </div>

            {dupScan && (
              <div
                className={`p-3.5 rounded-lg border text-xs flex items-center gap-2 ${
                  dupScan.totalConflicts === 0
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                {dupScan.totalConflicts === 0 ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      No duplicate registration numbers or email collisions found across {students.length} registered student(s).
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      Detected {dupScan.duplicateMatrics.length} duplicate matric number(s) and{' '}
                      {dupScan.duplicateEmails.length} duplicate email(s). Edit conflicting records below.
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Registration Approval Queue */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">Student Registration Review & Correction Queue</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                    <th className="py-2.5 px-4">Reg. Number</th>
                    <th className="py-2.5 px-4">Student</th>
                    <th className="py-2.5 px-4">Programme / Level</th>
                    <th className="py-2.5 px-4">Registration State</th>
                    <th className="py-2.5 px-4">Reviewed By</th>
                    <th className="py-2.5 px-4 text-right">Control Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {students.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono font-semibold text-emerald-900">{s.matricNumber}</td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{s.fullName}</p>
                        <p className="text-[11px] text-slate-500">{s.email}</p>
                      </td>
                      <td className="py-3 px-4">
                        {s.programmeCode} · {s.level}L · {s.session}
                      </td>
                      <td className="py-3 px-4 capitalize font-semibold">
                        <span
                          className={
                            s.registrationStatus === 'approved'
                              ? 'text-emerald-800'
                              : s.registrationStatus === 'rejected'
                                ? 'text-red-700'
                                : 'text-amber-800'
                          }
                        >
                          {s.registrationStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {s.registrationReviewedBy || 'System Registry'}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                        <button
                          type="button"
                          onClick={() => openProfileViewer(s.id)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                        >
                          History
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(s)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                        >
                          Correct
                        </button>
                        {s.registrationStatus !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => handleRegistrationReview(s, 'approved')}
                            className="px-2.5 py-1.5 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                        )}
                        {s.registrationStatus !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => handleRegistrationReview(s, 'rejected')}
                            className="px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <UserX className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: IMPORT / EXPORT CENTRE */}
      {subTab === 'import_export' && (
        <StudentImportExportView
          activeFiltersQuery={activeFiltersQuery}
          onImportCommitted={() => loadStudents(true)}
        />
      )}

      {/* TAB 4: 100 LEVEL STUDENTS LIST (MATRICULATION ROSTER) */}
      {subTab === 'level100_roster' && (
        <Level100StudentsView
          onNavigate={() => setSubTab('registry')}
          isCpanelMode={true}
          backLabel="Back to Students Registry"
        />
      )}

      {/* Modals */}
      {formMode && renderStudentFormModal()}
      {confirmState && renderConfirmStatusModal()}
    </div>
  );
};
