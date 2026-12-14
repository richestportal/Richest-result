import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart3,
  Printer,
  Download,
  RefreshCw,
  FileSpreadsheet,
  Info,
  Award
} from 'lucide-react';
import {
  EnrichedAcademicResult,
  ResultAnalyticsPayload,
  ResultsOverviewPayload
} from '../types';
import { RESULT_STATUS_BADGE } from './ResultsOverviewAndProcessingTab';

interface Props {
  mode: 'analytics' | 'sheets';
  overview: ResultsOverviewPayload;
}

interface SheetResponse {
  success: boolean;
  scope: string;
  generatedAt: string;
  institution: {
    name?: string;
    shortName?: string;
    registrarName?: string;
    provostName?: string;
  };
  rows: EnrichedAcademicResult[];
  totals: {
    recordsCount: number;
    passedCount: number;
    failedCount: number;
    averageScore: number;
    totalCredits: number;
    totalQualityPoints: number;
    computedGpa: number | null;
    gpaSupported: boolean;
  };
}

export const SheetsAndAnalyticsTab: React.FC<Props> = ({ mode, overview }) => {
  const [analytics, setAnalytics] = useState<ResultAnalyticsPayload | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  // Result Sheets Filters
  const [scope, setScope] = useState<'student' | 'course' | 'department' | 'level' | 'session' | 'exam'>('session');
  const [studentId, setStudentId] = useState('all');
  const [courseId, setCourseId] = useState('all');
  const [departmentId, setDepartmentId] = useState('all');
  const [level, setLevel] = useState('all');
  const [session, setSession] = useState('all');
  const [semester, setSemester] = useState('all');
  const [examId, setExamId] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [sheet, setSheet] = useState<SheetResponse | null>(null);
  const [loadingSheet, setLoadingSheet] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    setError(null);
    try {
      const res = await fetch('/api/super-admin/results/analytics', { credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to load performance analytics.');
      setAnalytics(data);
    } catch (err: any) {
      setError(err?.message || 'Unable to fetch performance analytics.');
    } finally {
      setLoadingAnalytics(false);
    }
  }, []);

  const buildQueryString = useCallback(() => {
    const params = new URLSearchParams();
    params.set('scope', scope);
    if (studentId !== 'all') params.set('studentId', studentId);
    if (courseId !== 'all') params.set('courseId', courseId);
    if (departmentId !== 'all') params.set('departmentId', departmentId);
    if (level !== 'all') params.set('level', level);
    if (session !== 'all') params.set('session', session);
    if (semester !== 'all') params.set('semester', semester);
    if (examId !== 'all') params.set('examId', examId);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    return params.toString();
  }, [scope, studentId, courseId, departmentId, level, session, semester, examId, statusFilter]);

  const loadSheet = useCallback(async () => {
    setLoadingSheet(true);
    setError(null);
    try {
      const res = await fetch(`/api/super-admin/results/sheets?${buildQueryString()}`, {
        credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to generate official result sheet.');
      setSheet(data);
    } catch (err: any) {
      setError(err?.message || 'Unable to generate result sheet.');
    } finally {
      setLoadingSheet(false);
    }
  }, [buildQueryString]);

  useEffect(() => {
    if (mode === 'analytics') {
      loadAnalytics();
    } else {
      loadSheet();
    }
  }, [mode, loadAnalytics, loadSheet]);

  // =========================================================================
  // 1. REAL APPROVED-ONLY PERFORMANCE ANALYTICS VIEW
  // =========================================================================
  if (mode === 'analytics') {
    const renderMetricBars = (
      title: string,
      items: Array<{ key: string | number; label: string; count: number; passed: number; failed: number; avgScore: number; passRate: number }>
    ) => (
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">{title}</h4>
        </div>
        {items.length === 0 ? (
          <p className="p-6 text-center text-xs text-slate-500">No approved records available for this breakdown.</p>
        ) : (
          <div className="p-4 space-y-3">
            {items.map((item) => (
              <div key={String(item.key)} className="space-y-1 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-800 truncate">{item.label}</span>
                  <span className="text-[11px] text-slate-600 tabular-nums shrink-0">
                    {item.passed}/{item.count} passed ({item.passRate}%) • Avg {item.avgScore}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-[#062E22] rounded-full transition-all"
                    style={{ width: `${Math.max(4, Math.min(100, item.avgScore))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );

    return (
      <div className="space-y-5">
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="w-4 h-4 text-emerald-800 shrink-0" />
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Performance Analytics (Approved & Published Results Only)
              </h4>
              <p className="text-[11px] text-slate-500">
                Generated directly from real approved institutional records. Draft, rejected, and unapproved entries are excluded.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadAnalytics}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingAnalytics ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        {error && <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">{error}</div>}

        {loadingAnalytics && !analytics ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-xs text-slate-500">
            Computing approved performance analytics...
          </div>
        ) : analytics && analytics.approvedRecordsCount === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-1.5">
            <Award className="w-7 h-7 text-slate-400 mx-auto" />
            <p className="text-sm font-semibold text-slate-800">No Approved Results Available Yet</p>
            <p className="text-xs text-slate-500">
              Approve and publish submitted results under <strong>Result Approval</strong> to populate verified institutional analytics.
            </p>
          </div>
        ) : analytics ? (
          <>
            {/* Top Real Pass/Fail Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                <p className="text-[11px] text-slate-500">Approved Records</p>
                <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">{analytics.approvedRecordsCount}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                <p className="text-[11px] text-slate-500">Passed</p>
                <p className="text-xl font-bold text-emerald-800 tabular-nums mt-0.5">{analytics.passFail.passed}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                <p className="text-[11px] text-slate-500">Failed</p>
                <p className="text-xl font-bold text-rose-700 tabular-nums mt-0.5">{analytics.passFail.failed}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                <p className="text-[11px] text-slate-500">Pass Rate</p>
                <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">{analytics.passFail.passRatePercent}%</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                <p className="text-[11px] text-slate-500">Mean Total Score</p>
                <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">{analytics.passFail.averageScore}%</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {renderMetricBars('Course Performance', analytics.byCourse)}
              {renderMetricBars('Department Performance', analytics.byDepartment)}
              {renderMetricBars('Academic Session Comparison', analytics.bySession)}
              {renderMetricBars('Level Performance', analytics.byLevel)}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {renderMetricBars('Student Performance (Approved)', analytics.byStudent)}

              {/* Examination Performance Table */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Examination Performance
                  </h4>
                </div>
                {analytics.byExamination.length === 0 ? (
                  <p className="p-6 text-center text-xs text-slate-500">No CBT examination records yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                        <tr>
                          <th className="px-4 py-2.5">Examination</th>
                          <th className="px-4 py-2.5 text-right">Attempts</th>
                          <th className="px-4 py-2.5 text-right">Linked Approved</th>
                          <th className="px-4 py-2.5 text-right">Avg %</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 tabular-nums">
                        {analytics.byExamination.map((ex) => (
                          <tr key={ex.examId}>
                            <td className="px-4 py-2.5">
                              <span className="font-mono font-semibold text-emerald-800 mr-1.5">{ex.courseCode}</span>
                              {ex.examTitle}
                            </td>
                            <td className="px-4 py-2.5 text-right">{ex.attemptsCount}</td>
                            <td className="px-4 py-2.5 text-right font-semibold">{ex.approvedResultsCount}</td>
                            <td className="px-4 py-2.5 text-right font-bold">{ex.averageAttemptPercent}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : null}
      </div>
    );
  }

  // =========================================================================
  // 2. OFFICIAL RESULT SHEETS (A4 PRINT PDF & CSV EXPORT)
  // =========================================================================
  const csvExportHref = `/api/super-admin/results/sheets/export?${buildQueryString()}`;

  return (
    <div className="space-y-5">
      {/* Controls & Scope Filters (hidden on A4 print) */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-emerald-800" />
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Official Result Sheets & Reports Builder
              </h4>
              <p className="text-[11px] text-slate-500">
                Generate verifiable Student, Course, Department, Level, Session, and Examination sheets with A4 PDF Print & CSV Export.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-lg bg-[#062E22] hover:bg-emerald-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print / Save A4 PDF
            </button>
            <a
              href={csvExportHref}
              className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-xs">
          <select
            value={scope}
            onChange={(e) => setScope(e.target.value as any)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
          >
            <option value="session">Scope: Session</option>
            <option value="student">Scope: Student</option>
            <option value="course">Scope: Course</option>
            <option value="department">Scope: Department</option>
            <option value="level">Scope: Level</option>
            <option value="exam">Scope: Examination</option>
          </select>

          <select value={studentId} onChange={(e) => setStudentId(e.target.value)} className="px-2 py-1.5 rounded-lg border border-slate-300 bg-white">
            <option value="all">All Students</option>
            {overview.lookups.students.map((s) => (
              <option key={s.id} value={s.id}>{s.matricNumber}</option>
            ))}
          </select>

          <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} className="px-2 py-1.5 rounded-lg border border-slate-300 bg-white">
            <option value="all">All Depts</option>
            {overview.lookups.departments.map((d) => (
              <option key={d.id} value={d.id}>{d.code} — {d.name}</option>
            ))}
          </select>

          <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="px-2 py-1.5 rounded-lg border border-slate-300 bg-white">
            <option value="all">All Courses</option>
            {overview.lookups.courses.map((c) => (
              <option key={c.id} value={c.id}>{c.code}</option>
            ))}
          </select>

          <select value={level} onChange={(e) => setLevel(e.target.value)} className="px-2 py-1.5 rounded-lg border border-slate-300 bg-white">
            <option value="all">All Levels</option>
            {overview.lookups.levels.map((l) => (
              <option key={l.level} value={String(l.level)}>{l.name}</option>
            ))}
          </select>

          <select value={session} onChange={(e) => setSession(e.target.value)} className="px-2 py-1.5 rounded-lg border border-slate-300 bg-white">
            <option value="all">All Sessions</option>
            {overview.lookups.sessions.map((s) => (
              <option key={s.id} value={s.name}>{s.name}</option>
            ))}
          </select>

          <select value={semester} onChange={(e) => setSemester(e.target.value)} className="px-2 py-1.5 rounded-lg border border-slate-300 bg-white">
            <option value="all">All Semesters</option>
            <option value="1">1st Semester</option>
            <option value="2">2nd Semester</option>
          </select>

          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-2 py-1.5 rounded-lg border border-slate-300 bg-white">
            <option value="all">All Statuses</option>
            <option value="approved_any">Approved / Published</option>
            <option value="published">Published Only</option>
            <option value="pending_any">Pending Review</option>
          </select>
        </div>

        {scope === 'exam' && (
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-600">Select Examination:</span>
            <select value={examId} onChange={(e) => setExamId(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white">
              <option value="all">All Examinations</option>
              {overview.lookups.exams.map((ex) => (
                <option key={ex.id} value={ex.id}>{ex.courseCode} — {ex.title}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {error && <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">{error}</div>}

      {/* Official Printable Sheet Container */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 print:border-0 print:p-0 space-y-5">
        {/* Institutional Header */}
        <div className="border-b-2 border-[#062E22] pb-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-800">
              {sheet?.institution?.shortName || 'RICHEST'} • OFFICIAL ACADEMIC RESULT SHEET
            </p>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">
              {sheet?.institution?.name || 'Hajiya Rakiya Gerawa College of Health Science and Technology, Kano'}
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Sheet Scope: <strong className="uppercase">{scope}</strong> • Generated:{' '}
              {sheet ? new Date(sheet.generatedAt).toLocaleString() : 'Loading...'}
            </p>
          </div>

          {sheet && (
            <div className="text-xs text-right tabular-nums space-y-0.5">
              <p>Total Records: <strong>{sheet.totals.recordsCount}</strong></p>
              <p>Passed / Failed: <strong className="text-emerald-800">{sheet.totals.passedCount}</strong> / <strong className="text-rose-700">{sheet.totals.failedCount}</strong></p>
              <p>Mean Score: <strong>{sheet.totals.averageScore}%</strong></p>
              {sheet.totals.gpaSupported ? (
                <p>Computed GPA: <strong className="text-emerald-900">{sheet.totals.computedGpa?.toFixed(2) ?? '0.00'}</strong></p>
              ) : (
                <p className="text-[11px] text-amber-800 inline-flex items-center gap-1">
                  <Info className="w-3 h-3" /> GPA Unconfigured
                </p>
              )}
            </div>
          )}
        </div>

        {/* Sheet Table */}
        {loadingSheet ? (
          <div className="p-8 text-center text-xs text-slate-500">Generating official result sheet...</div>
        ) : !sheet || sheet.rows.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">No result records match this sheet scope.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-y border-slate-300 text-[10px] uppercase text-slate-600">
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">Matric Number</th>
                  <th className="px-3 py-2">Student Name</th>
                  <th className="px-3 py-2">Course</th>
                  <th className="px-3 py-2">Session / Lvl</th>
                  <th className="px-3 py-2 text-right">Units</th>
                  <th className="px-3 py-2 text-right">CA</th>
                  <th className="px-3 py-2 text-right">Prac</th>
                  <th className="px-3 py-2 text-right">Exam</th>
                  <th className="px-3 py-2 text-right">Total</th>
                  <th className="px-3 py-2">Grade</th>
                  <th className="px-3 py-2 text-right">QP</th>
                  <th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {sheet.rows.map((r, i) => (
                  <tr key={r.id}>
                    <td className="px-3 py-2 text-slate-500">{i + 1}</td>
                    <td className="px-3 py-2 font-mono font-semibold text-slate-900">{r.matricNumber}</td>
                    <td className="px-3 py-2 font-medium text-slate-900">{r.studentName}</td>
                    <td className="px-3 py-2">
                      <span className="font-mono font-semibold text-emerald-800">{r.courseCode}</span>{' '}
                      <span className="text-slate-600">{r.courseTitle}</span>
                    </td>
                    <td className="px-3 py-2 text-slate-600">{r.session} • {r.level}L</td>
                    <td className="px-3 py-2 text-right">{r.creditUnits}</td>
                    <td className="px-3 py-2 text-right">{r.caScore}</td>
                    <td className="px-3 py-2 text-right">{r.practicalScore ?? 0}</td>
                    <td className="px-3 py-2 text-right">{r.examScore}</td>
                    <td className="px-3 py-2 text-right font-bold">{r.totalScore}%</td>
                    <td className="px-3 py-2 font-bold">{r.grade}</td>
                    <td className="px-3 py-2 text-right">{r.qualityPoint}</td>
                    <td className="px-3 py-2">
                      <span className={`px-1.5 py-0.5 rounded border text-[9px] font-bold uppercase ${RESULT_STATUS_BADGE[r.status] || RESULT_STATUS_BADGE.submitted}`}>
                        {r.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-50 border-t-2 border-slate-300 font-bold tabular-nums text-xs">
                  <td colSpan={5} className="px-3 py-2.5 text-right">SHEET TOTALS / SUMMARY</td>
                  <td className="px-3 py-2.5 text-right">{sheet.totals.totalCredits}</td>
                  <td colSpan={3} />
                  <td className="px-3 py-2.5 text-right">{sheet.totals.averageScore}% avg</td>
                  <td />
                  <td className="px-3 py-2.5 text-right">{sheet.totals.totalQualityPoints}</td>
                  <td className="px-3 py-2.5 text-[11px]">
                    {sheet.totals.gpaSupported ? `GPA ${sheet.totals.computedGpa?.toFixed(2) ?? '0.00'}` : 'Verified'}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        {/* Official Sign-Off Footer (especially clean for A4 Print) */}
        <div className="pt-6 border-t border-slate-200 grid grid-cols-2 gap-8 text-xs text-slate-700">
          <div>
            <div className="h-8 border-b border-slate-400 w-56 mb-1" />
            <p className="font-bold text-slate-900">{sheet?.institution?.registrarName || 'College Registrar'}</p>
            <p className="text-[11px] text-slate-500">Office of the Registrar • Examinations & Records</p>
          </div>
          <div className="text-right flex flex-col items-end">
            <div className="h-8 border-b border-slate-400 w-56 mb-1" />
            <p className="font-bold text-slate-900">{sheet?.institution?.provostName || 'College Provost'}</p>
            <p className="text-[11px] text-slate-500">Academic Board Authorization</p>
          </div>
        </div>
      </div>
    </div>
  );
};
