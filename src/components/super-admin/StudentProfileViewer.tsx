import React, { useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Edit3,
  PauseCircle,
  PlayCircle,
  UserCheck,
  UserX,
  BookOpen,
  Award,
  FileText,
  MonitorCheck,
  History,
  GraduationCap,
  Calendar,
  AlertTriangle
} from 'lucide-react';
import { StudentProfileDetailsPayload } from './types';

interface StudentProfileViewerProps {
  details: StudentProfileDetailsPayload;
  onBack: () => void;
  onOpenEdit: () => void;
  onRequestStatusChange: (
    nextStatus: 'Active' | 'Inactive' | 'Suspended',
    title: string,
    description: string
  ) => void;
  onRegistrationDecision: (decision: 'approved' | 'rejected') => void;
  onUploadPhoto: (dataUrl: string) => Promise<void>;
  savingPhoto: boolean;
}

type HistoryTab =
  | 'admission'
  | 'registration'
  | 'courses'
  | 'levels_sessions'
  | 'exams'
  | 'results'
  | 'documents';

function formatDateTime(val?: string | null): string {
  if (!val) return '—';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return val;
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export const StudentProfileViewer: React.FC<StudentProfileViewerProps> = ({
  details,
  onBack,
  onOpenEdit,
  onRequestStatusChange,
  onRegistrationDecision,
  onUploadPhoto,
  savingPhoto
}) => {
  const { student, academicHistory } = details;
  const [historyTab, setHistoryTab] = useState<HistoryTab>('admission');
  const [photoError, setPhotoError] = useState<string | null>(null);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setPhotoError('Please choose a PNG, JPG, or WEBP photograph.');
      return;
    }
    if (file.size > 600 * 1024) {
      setPhotoError('Photograph size must be under 600 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        await onUploadPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const initials = `${student.firstName?.[0] || ''}${student.lastName?.[0] || ''}`.toUpperCase() || 'ST';

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Registry</span>
          </button>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 truncate">{student.fullName}</h2>
            <p className="text-xs text-slate-500 font-mono tabular-nums truncate">
              {student.matricNumber} · {student.programmeCode} · {student.level} Level
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenEdit}
            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </button>

          {student.status !== 'Active' ? (
            <button
              type="button"
              onClick={() =>
                onRequestStatusChange(
                  'Active',
                  student.status === 'Suspended' ? 'Reinstate Student Account' : 'Activate Student Account',
                  `Restore active portal and academic access for ${student.fullName} (${student.matricNumber})?`
                )
              }
              className="px-3.5 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PlayCircle className="w-3.5 h-3.5" />
              <span>{student.status === 'Suspended' ? 'Reinstate Student' : 'Activate Account'}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() =>
                  onRequestStatusChange(
                    'Inactive',
                    'Deactivate Student Account',
                    `Deactivate portal access for ${student.fullName} (${student.matricNumber})? Academic records will remain preserved.`
                  )
                }
                className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <UserX className="w-3.5 h-3.5" />
                <span>Deactivate</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onRequestStatusChange(
                    'Suspended',
                    'Suspend Student Account',
                    `Suspend ${student.fullName} (${student.matricNumber})? Provide a reason below for audit compliance.`
                  )
                }
                className="px-3.5 py-2 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <PauseCircle className="w-3.5 h-3.5" />
                <span>Suspend</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Suspension Alert */}
      {student.status === 'Suspended' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 space-y-0.5">
            <p className="font-bold">Student Account Currently Suspended</p>
            <p>
              Reason: {student.suspensionReason || 'Administrative suspension'} · Suspended At:{' '}
              <span className="font-mono tabular-nums">{formatDateTime(student.suspendedAt)}</span>
            </p>
          </div>
        </div>
      )}

      {/* Biodata + Photo Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col items-center text-center space-y-4">
          <div className="w-28 h-28 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center">
            {student.passportUrl ? (
              <img
                src={student.passportUrl}
                alt={student.fullName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-2xl font-bold text-slate-500">{initials}</span>
            )}
          </div>

          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-900">{student.fullName}</p>
            <p className="text-xs font-mono text-emerald-900 tabular-nums">{student.matricNumber}</p>
            <p className="text-xs text-slate-500">
              Status:{' '}
              <span
                className={`font-semibold ${
                  student.status === 'Active'
                    ? 'text-emerald-800'
                    : student.status === 'Suspended'
                      ? 'text-amber-800'
                      : 'text-slate-600'
                }`}
              >
                {student.status}
              </span>
            </p>
          </div>

          <label className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer">
            <Camera className="w-3.5 h-3.5" />
            <span>{savingPhoto ? 'Updating Photo...' : 'Update Photograph'}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handlePhotoSelect}
              disabled={savingPhoto}
              className="hidden"
            />
          </label>
          {photoError && <p className="text-[11px] text-red-700">{photoError}</p>}
        </div>

        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Student Academic & Biodata Record</h3>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">Registration:</span>
              <span
                className={`font-semibold capitalize ${
                  student.registrationStatus === 'approved'
                    ? 'text-emerald-800'
                    : student.registrationStatus === 'rejected'
                      ? 'text-red-700'
                      : 'text-amber-800'
                }`}
              >
                {student.registrationStatus}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-slate-500">First Name</p>
              <p className="font-semibold text-slate-900 mt-0.5">{student.firstName || '—'}</p>
            </div>
            <div>
              <p className="text-slate-500">Last Name</p>
              <p className="font-semibold text-slate-900 mt-0.5">{student.lastName || '—'}</p>
            </div>
            <div>
              <p className="text-slate-500">Email Address</p>
              <p className="font-semibold text-slate-900 mt-0.5 break-all">{student.email}</p>
            </div>
            <div>
              <p className="text-slate-500">Phone Number</p>
              <p className="font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
                {student.phone || '—'}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Course / Programme</p>
              <p className="font-semibold text-slate-900 mt-0.5">{student.programmeName}</p>
            </div>
            <div>
              <p className="text-slate-500">Department</p>
              <p className="font-semibold text-slate-900 mt-0.5">{student.departmentName}</p>
            </div>
            <div>
              <p className="text-slate-500">Academic Level</p>
              <p className="font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
                {student.level} Level
              </p>
            </div>
            <div>
              <p className="text-slate-500">Academic Session</p>
              <p className="font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
                {student.session}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Application Number</p>
              <p className="font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
                {student.applicationNumber || 'Direct Entry / Not linked'}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Cumulative GPA / Standing</p>
              <p className="font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
                {typeof student.cgpa === 'number' ? student.cgpa.toFixed(2) : '0.00'} ·{' '}
                {student.academicStatus || 'Good Standing'}
              </p>
            </div>
          </div>

          {student.registrationStatus === 'pending' && (
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-600">
                Pending registration awaiting Super Admin / Admissions review.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onRegistrationDecision('approved')}
                  className="px-3 py-1.5 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Approve Registration</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRegistrationDecision('rejected')}
                  className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 text-xs font-semibold cursor-pointer"
                >
                  Reject
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Student Academic History Tabs */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center gap-2 bg-slate-50/70">
          {[
            { id: 'admission' as HistoryTab, label: 'Admission History', icon: GraduationCap },
            { id: 'registration' as HistoryTab, label: 'Registration History', icon: History },
            {
              id: 'courses' as HistoryTab,
              label: `Courses (${academicHistory.courseRegistrations.length})`,
              icon: BookOpen
            },
            { id: 'levels_sessions' as HistoryTab, label: 'Levels & Sessions', icon: Calendar },
            {
              id: 'exams' as HistoryTab,
              label: `Exams (${academicHistory.examAttempts.length})`,
              icon: MonitorCheck
            },
            {
              id: 'results' as HistoryTab,
              label: `Results (${academicHistory.results.length})`,
              icon: Award
            },
            {
              id: 'documents' as HistoryTab,
              label: `Documents (${academicHistory.transcripts.length + academicHistory.practicalPostings.length})`,
              icon: FileText
            }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = historyTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setHistoryTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#062E22] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-5">
          {historyTab === 'admission' && (
            <div className="space-y-4">
              {academicHistory.admissionRecord ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  <div>
                    <p className="text-slate-500">Application Number</p>
                    <p className="font-semibold font-mono text-slate-900 mt-0.5">
                      {academicHistory.admissionRecord.applicationNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Admission Status</p>
                    <p className="font-semibold text-emerald-800 capitalize mt-0.5">
                      {academicHistory.admissionRecord.status}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Preferred Session</p>
                    <p className="font-semibold font-mono text-slate-900 mt-0.5">
                      {academicHistory.admissionRecord.preferredSession}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Previous School</p>
                    <p className="font-semibold text-slate-900 mt-0.5">
                      {academicHistory.admissionRecord.previousSchool || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Entry Qualification</p>
                    <p className="font-semibold text-slate-900 mt-0.5">
                      {academicHistory.admissionRecord.examType} ({academicHistory.admissionRecord.examYear})
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Submitted At</p>
                    <p className="font-semibold font-mono text-slate-900 mt-0.5">
                      {formatDateTime(academicHistory.admissionRecord.submittedAt)}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  No separate applicant intake dossier linked ({student.applicationNumber || 'direct student entry'}).
                </p>
              )}
            </div>
          )}

          {historyTab === 'registration' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pb-4 border-b border-slate-100">
                <div>
                  <p className="text-slate-500">Current Registration Status</p>
                  <p className="font-semibold text-slate-900 capitalize mt-0.5">
                    {student.registrationStatus}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Reviewed By</p>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {student.registrationReviewedBy || 'Institutional Registry'}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Last Updated</p>
                  <p className="font-semibold font-mono text-slate-900 mt-0.5">
                    {formatDateTime(student.registrationReviewedAt || student.updatedAt)}
                  </p>
                </div>
              </div>

              {academicHistory.activityLog.length === 0 && academicHistory.auditEvents.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No registration edit events recorded yet. Any profile, level, or status updates will appear here.
                </p>
              ) : (
                <div className="space-y-2">
                  {academicHistory.activityLog.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2 border-b border-slate-100 text-xs"
                    >
                      <div className="space-y-0.5">
                        <p className="font-semibold text-slate-900">{ev.summary}</p>
                        <p className="text-[11px] text-slate-500">
                          Type: {ev.type} · Actor: {ev.actor}
                        </p>
                      </div>
                      <span className="text-[11px] font-mono tabular-nums text-slate-500 whitespace-nowrap">
                        {formatDateTime(ev.timestamp)}
                      </span>
                    </div>
                  ))}
                  {academicHistory.auditEvents.map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2 border-b border-slate-100 text-xs"
                    >
                      <div className="space-y-0.5">
                        <p className="font-semibold text-emerald-900">{log.action}</p>
                        <p className="text-[11px] text-slate-600">{log.details}</p>
                      </div>
                      <span className="text-[11px] font-mono tabular-nums text-slate-500 whitespace-nowrap">
                        {formatDateTime(log.timestamp)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {historyTab === 'courses' && (
            <>
              {academicHistory.courseRegistrations.length === 0 ? (
                <p className="text-xs text-slate-500">No registered courses recorded for this student yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                        <th className="py-2 px-3">Course Code</th>
                        <th className="py-2 px-3">Title</th>
                        <th className="py-2 px-3 text-right">Units</th>
                        <th className="py-2 px-3">Session / Sem</th>
                        <th className="py-2 px-3">Level</th>
                        <th className="py-2 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {academicHistory.courseRegistrations.map((cr) => (
                        <tr key={cr.id}>
                          <td className="py-2 px-3 font-mono font-semibold text-slate-900">{cr.courseCode}</td>
                          <td className="py-2 px-3 text-slate-700">{cr.courseTitle || 'Registered Course'}</td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums">{cr.creditUnits}</td>
                          <td className="py-2 px-3 font-mono tabular-nums">
                            {cr.session} · Sem {cr.semester}
                          </td>
                          <td className="py-2 px-3 font-mono tabular-nums">{cr.level} Level</td>
                          <td className="py-2 px-3 capitalize text-emerald-800 font-semibold">{cr.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {historyTab === 'levels_sessions' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900">Academic Levels Recorded</h4>
                <div className="space-y-1.5">
                  {academicHistory.levelsAttended.map((lvl) => (
                    <div
                      key={lvl}
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between"
                    >
                      <span className="font-semibold text-slate-900 font-mono tabular-nums">{lvl} Level</span>
                      <span className="text-slate-500">
                        {lvl === student.level ? 'Current Level' : 'Historical Record'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900">Academic Sessions Recorded</h4>
                <div className="space-y-1.5">
                  {academicHistory.sessionsAttended.map((sess) => (
                    <div
                      key={sess}
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between"
                    >
                      <span className="font-semibold text-slate-900 font-mono tabular-nums">{sess}</span>
                      <span className="text-slate-500">
                        {sess === student.session ? 'Current Enrolled Session' : 'Historical Session'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {historyTab === 'exams' && (
            <>
              {academicHistory.examAttempts.length === 0 ? (
                <p className="text-xs text-slate-500">No CBT examination attempts recorded for this student.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                        <th className="py-2 px-3">Examination</th>
                        <th className="py-2 px-3">Course</th>
                        <th className="py-2 px-3 text-right">Score</th>
                        <th className="py-2 px-3 text-right">Percentage</th>
                        <th className="py-2 px-3">Outcome</th>
                        <th className="py-2 px-3">Submitted</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {academicHistory.examAttempts.map((att) => (
                        <tr key={att.id}>
                          <td className="py-2 px-3 font-semibold text-slate-900">{att.examTitle}</td>
                          <td className="py-2 px-3 font-mono text-slate-600">{att.courseCode || '—'}</td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums">
                            {att.score}/{att.totalQuestions}
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums">{att.percentage}%</td>
                          <td className="py-2 px-3 font-semibold">
                            <span className={att.passed ? 'text-emerald-800' : 'text-red-700'}>
                              {att.passed ? 'Passed' : 'Failed'}
                            </span>
                          </td>
                          <td className="py-2 px-3 font-mono tabular-nums text-slate-500">
                            {formatDateTime(att.submittedAt || att.startedAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {historyTab === 'results' && (
            <>
              {academicHistory.results.length === 0 ? (
                <p className="text-xs text-slate-500">No semester result records recorded for this student.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                        <th className="py-2 px-3">Course</th>
                        <th className="py-2 px-3">Session</th>
                        <th className="py-2 px-3 text-right">CA</th>
                        <th className="py-2 px-3 text-right">Exam</th>
                        <th className="py-2 px-3 text-right">Total</th>
                        <th className="py-2 px-3">Grade</th>
                        <th className="py-2 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {academicHistory.results.map((r) => (
                        <tr key={r.id}>
                          <td className="py-2 px-3">
                            <span className="font-mono font-semibold text-slate-900">{r.courseCode}</span>{' '}
                            <span className="text-slate-600">· {r.courseTitle}</span>
                          </td>
                          <td className="py-2 px-3 font-mono tabular-nums">
                            {r.session} (Sem {r.semester})
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums">{r.caScore}</td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums">{r.examScore}</td>
                          <td className="py-2 px-3 text-right font-mono font-bold tabular-nums">{r.totalScore}</td>
                          <td className="py-2 px-3 font-bold text-emerald-900">{r.grade}</td>
                          <td className="py-2 px-3 capitalize text-slate-600">{r.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {historyTab === 'documents' && (
            <div className="space-y-4 text-xs">
              {academicHistory.transcripts.length === 0 &&
              academicHistory.practicalPostings.length === 0 &&
              academicHistory.clinicalPostings.length === 0 ? (
                <p className="text-slate-500">
                  No generated transcripts, practical postings, or clinical slips linked to this student.
                </p>
              ) : (
                <div className="space-y-3">
                  {academicHistory.transcripts.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-3.5 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-bold text-slate-900">
                          Official Academic Transcript · {doc.verificationCode}
                        </p>
                        <p className="text-slate-500">
                          Destination: {doc.destination} · CGPA: {doc.cgpa} · Status: {doc.status}
                        </p>
                      </div>
                      <span className="font-mono tabular-nums text-slate-500">
                        {formatDateTime(doc.issuedAt)}
                      </span>
                    </div>
                  ))}
                  {academicHistory.clinicalPostings.map((cp) => (
                    <div
                      key={cp.id}
                      className="p-3.5 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-bold text-slate-900">
                          Clinical Posting · {cp.facilityName}
                        </p>
                        <p className="text-slate-500">
                          Ward: {cp.ward} · Supervisor: {cp.supervisorName} · Status: {cp.status}
                        </p>
                      </div>
                      <span className="font-mono tabular-nums text-slate-500">
                        {cp.startDate} to {cp.endDate}
                      </span>
                    </div>
                  ))}
                  {academicHistory.practicalPostings.map((pp) => (
                    <div
                      key={pp.id}
                      className="p-3.5 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-bold text-slate-900">
                          Practical Field Posting · {pp.localGovernment}
                        </p>
                        <p className="text-slate-500">
                          {pp.facilityType || 'Health Facility'} · {pp.academicSession}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-800 capitalize">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {pp.status.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
