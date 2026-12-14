import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  UserCheck,
  BookOpen,
  FileCheck,
  Calculator,
  X,
  Info
} from 'lucide-react';
import {
  EnrichedAcademicResult,
  ResultsOverviewPayload,
  StudentResultViewerPayload
} from '../types';

interface Props {
  mode: 'overview' | 'individual' | 'course' | 'exam';
  overview: ResultsOverviewPayload;
  results: EnrichedAcademicResult[];
  onRefresh: () => void;
}

export const RESULT_STATUS_BADGE: Record<string, string> = {
  published: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  exam_approved: 'bg-sky-50 text-sky-800 border-sky-200',
  hod_approved: 'bg-sky-50 text-sky-800 border-sky-200',
  reviewed: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  submitted: 'bg-slate-100 text-slate-700 border-slate-200',
  draft: 'bg-slate-100 text-slate-600 border-slate-200',
  rejected: 'bg-rose-50 text-rose-800 border-rose-200',
  returned_for_correction: 'bg-amber-50 text-amber-800 border-amber-200'
};

export const ResultsOverviewAndProcessingTab: React.FC<Props> = ({
  mode,
  overview,
  results,
  onRefresh
}) => {
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recalculating, setRecalculating] = useState(false);

  // Filters for Course / Exam modes
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [sessionFilter, setSessionFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [examFilter, setExamFilter] = useState('all');

  // Individual Student Viewer
  const [selectedStudentId, setSelectedStudentId] = useState(overview.lookups.students[0]?.id || '');
  const [studentPayload, setStudentPayload] = useState<StudentResultViewerPayload | null>(null);
  const [loadingStudent, setLoadingStudent] = useState(false);

  // Process CBT Attempt Modal
  const [processTarget, setProcessTarget] = useState<ResultsOverviewPayload['cbtSubmissions'][number] | null>(null);
  const [procCaScore, setProcCaScore] = useState(25);
  const [procPracScore, setProcPracScore] = useState(0);
  const [procTheoryScore, setProcTheoryScore] = useState(0);
  const [processing, setProcessing] = useState(false);

  const loadStudentViewer = useCallback(async (sid: string) => {
    if (!sid) return;
    setLoadingStudent(true);
    setError(null);
    try {
      const res = await fetch(`/api/super-admin/results/student/${encodeURIComponent(sid)}`, {
        credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to load student academic results.');
      setStudentPayload(data);
    } catch (err: any) {
      setError(err?.message || 'Unable to load student result record.');
    } finally {
      setLoadingStudent(false);
    }
  }, []);

  useEffect(() => {
    if (mode === 'individual' && selectedStudentId) {
      loadStudentViewer(selectedStudentId);
    }
  }, [mode, selectedStudentId, loadStudentViewer]);

  const handleRecalculatePending = async () => {
    setRecalculating(true);
    setNotice(null);
    setError(null);
    try {
      const res = await fetch('/api/super-admin/results/recalculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ includeApproved: false })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Recalculation failed.');
      setNotice(
        `Recalculated ${data.updatedCount} pending/unapproved result(s) using active grading scale (${data.skippedApprovedCount} approved record(s) preserved).`
      );
      onRefresh();
    } catch (err: any) {
      setError(err?.message || 'Unable to recalculate results.');
    } finally {
      setRecalculating(false);
    }
  };

  const handleProcessCbtSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!processTarget) return;
    setProcessing(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/super-admin/results/process-cbt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          attemptId: processTarget.attemptId,
          caScore: procCaScore,
          practicalScore: procPracScore,
          theoryScore: procTheoryScore,
          submitForReview: true
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to process CBT submission.');
      setProcessTarget(null);
      setNotice(`Processed ${processTarget.matricNumber} (${processTarget.courseCode}) -> Total ${data.result.totalScore}% (${data.result.grade}).`);
      onRefresh();
    } catch (err: any) {
      setError(err?.message || 'CBT result processing failed.');
    } finally {
      setProcessing(false);
    }
  };

  const filteredResults = results.filter((r) => {
    if (search.trim()) {
      const hay = `${r.studentName} ${r.matricNumber} ${r.courseCode} ${r.courseTitle}`.toLowerCase();
      if (!hay.includes(search.trim().toLowerCase())) return false;
    }
    if (courseFilter !== 'all' && r.courseId !== courseFilter) return false;
    if (sessionFilter !== 'all' && r.session !== sessionFilter) return false;
    if (levelFilter !== 'all' && Number(r.level) !== Number(levelFilter)) return false;
    if (examFilter !== 'all' && r.examId !== examFilter) return false;
    return true;
  });

  // OVERVIEW MODE
  if (mode === 'overview') {
    return (
      <div className="space-y-5">
        {!overview.gradingPolicy?.isConfigured && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Official Grading Policy Rules Not Yet Confirmed</p>
              <p className="mt-0.5 text-amber-800">
                Existing scale bands are preserved in settings, but pass mark, failure conditions, and GPA/CGPA rules await authorized Super Admin configuration under <strong>Grading Configuration</strong>.
              </p>
            </div>
          </div>
        )}

        {notice && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between">
            <span className="inline-flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-700" /> {notice}</span>
            <button type="button" onClick={() => setNotice(null)} className="cursor-pointer"><X className="w-3.5 h-3.5" /></button>
          </div>
        )}
        {error && <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">{error}</div>}

        {/* Real Statistics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <p className="text-[11px] text-slate-500">Total Results</p>
            <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">{overview.stats.totalResults}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <p className="text-[11px] text-slate-500">Pending Review</p>
            <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">{overview.stats.pendingResults}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <p className="text-[11px] text-slate-500">Approved Results</p>
            <p className="text-xl font-bold text-sky-800 tabular-nums mt-0.5">{overview.stats.approvedResults}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <p className="text-[11px] text-slate-500">Published</p>
            <p className="text-xl font-bold text-emerald-800 tabular-nums mt-0.5">{overview.stats.publishedResults}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <p className="text-[11px] text-slate-500">Unpublished</p>
            <p className="text-xl font-bold text-slate-700 tabular-nums mt-0.5">{overview.stats.unpublishedResults}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <p className="text-[11px] text-slate-500">Awaiting Correction</p>
            <p className="text-xl font-bold text-amber-700 tabular-nums mt-0.5">{overview.stats.awaitingCorrectionCount}</p>
          </div>
        </div>

        {/* Breakdowns by Session, Level, Course */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Results by Academic Session</h4>
            </div>
            <div className="divide-y divide-slate-100 text-xs">
              {overview.breakdowns.bySession.length === 0 ? (
                <p className="p-6 text-center text-slate-500">No session results recorded.</p>
              ) : (
                overview.breakdowns.bySession.map((s) => (
                  <div key={s.session} className="px-4 py-2.5 flex items-center justify-between tabular-nums">
                    <span className="font-semibold text-slate-900">{s.session}</span>
                    <span className="text-slate-600">{s.published}/{s.total} published</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Results by Academic Level</h4>
            </div>
            <div className="divide-y divide-slate-100 text-xs">
              {overview.breakdowns.byLevel.length === 0 ? (
                <p className="p-6 text-center text-slate-500">No level results recorded.</p>
              ) : (
                overview.breakdowns.byLevel.map((l) => (
                  <div key={l.level} className="px-4 py-2.5 flex items-center justify-between tabular-nums">
                    <span className="font-semibold text-slate-900">{l.level} Level</span>
                    <span className="text-slate-600">{l.published}/{l.total} published</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Integrity & Anomalies</h4>
              <button
                type="button"
                disabled={recalculating}
                onClick={handleRecalculatePending}
                className="text-[11px] font-semibold text-emerald-800 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Calculator className="w-3 h-3" /> Recalculate Drafts
              </button>
            </div>
            <div className="p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Duplicate Result Keys</span>
                <span className={`font-bold tabular-nums ${overview.stats.duplicatesCount > 0 ? 'text-rose-700' : 'text-emerald-800'}`}>
                  {overview.stats.duplicatesCount}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Missing Expected Results</span>
                <span className={`font-bold tabular-nums ${overview.stats.missingCount > 0 ? 'text-amber-700' : 'text-emerald-800'}`}>
                  {overview.stats.missingCount}
                </span>
              </div>
              {overview.anomalies.missing.slice(0, 3).map((m, idx) => (
                <div key={idx} className="p-2 rounded bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                  Missing: <strong>{m.courseCode}</strong> for {m.matricNumber} ({m.source === 'cbt_attempt' ? 'Unlinked CBT Attempt' : 'Approved Course Reg'})
                </div>
              ))}
              {overview.anomalies.duplicates.slice(0, 2).map((d) => (
                <div key={d.key} className="p-2 rounded bg-rose-50 border border-rose-200 text-[11px] text-rose-900">
                  Duplicate ({d.count}x): {d.courseCode} for {d.matricNumber}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Results by Course */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Results Summary by Course</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Course</th>
                  <th className="px-4 py-2.5 text-right">Records</th>
                  <th className="px-4 py-2.5 text-right">Published</th>
                  <th className="px-4 py-2.5 text-right">Avg Total Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {overview.breakdowns.byCourse.map((c) => (
                  <tr key={c.courseCode}>
                    <td className="px-4 py-2.5 font-medium text-slate-900">
                      <span className="font-mono text-emerald-800 mr-1.5">{c.courseCode}</span> {c.courseTitle}
                    </td>
                    <td className="px-4 py-2.5 text-right">{c.total}</td>
                    <td className="px-4 py-2.5 text-right text-emerald-800 font-semibold">{c.published}</td>
                    <td className="px-4 py-2.5 text-right font-semibold">{c.avgScore}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // INDIVIDUAL STUDENT RESULT VIEWER
  if (mode === 'individual') {
    return (
      <div className="space-y-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-[260px]">
            <UserCheck className="w-4 h-4 text-emerald-800 shrink-0" />
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="flex-1 max-w-md px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
            >
              {overview.lookups.students.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.fullName} ({st.matricNumber}) — {st.level}L
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => loadStudentViewer(selectedStudentId)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingStudent ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        {loadingStudent && !studentPayload ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-xs text-slate-500">
            Loading individual student result profile...
          </div>
        ) : studentPayload ? (
          <div className="space-y-4">
            {/* Student Header Card */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {studentPayload.student.passportUrl ? (
                  <img
                    src={studentPayload.student.passportUrl}
                    alt={studentPayload.student.fullName}
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800 font-bold text-lg">
                    {studentPayload.student.fullName.charAt(0)}
                  </div>
                )}
                <div>
                  <h3 className="text-base font-bold text-slate-900">{studentPayload.student.fullName}</h3>
                  <p className="text-xs font-mono text-emerald-800 font-semibold">{studentPayload.student.matricNumber}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {studentPayload.student.departmentName} • {studentPayload.student.programmeName} • {studentPayload.student.level} Level • {studentPayload.student.session}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 text-xs tabular-nums">
                <div className="px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-[10px] uppercase text-slate-500 font-semibold">Credits Attempted</p>
                  <p className="text-base font-bold text-slate-900">{studentPayload.totals.totalCreditsAttempted}</p>
                </div>
                <div className="px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200">
                  <p className="text-[10px] uppercase text-emerald-800 font-semibold">GPA / CGPA</p>
                  {studentPayload.gpaCgpaPolicy.supported ? (
                    <p className="text-base font-bold text-emerald-900">
                      {studentPayload.gpaCgpaPolicy.gpa?.toFixed(2) ?? '0.00'} / {studentPayload.gpaCgpaPolicy.cgpa?.toFixed(2) ?? '0.00'}
                    </p>
                  ) : (
                    <p className="text-[11px] font-semibold text-amber-800 mt-0.5">Policy Unconfigured</p>
                  )}
                </div>
              </div>
            </div>

            {studentPayload.gpaCgpaPolicy.message && (
              <div className="px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>{studentPayload.gpaCgpaPolicy.message}</span>
              </div>
            )}

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Course</th>
                      <th className="px-4 py-3">Session / Sem</th>
                      <th className="px-4 py-3 text-right">Units</th>
                      <th className="px-4 py-3 text-right">CA / Prac / Exam</th>
                      <th className="px-4 py-3 text-right">Total</th>
                      <th className="px-4 py-3">Grade / GP / QP</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {studentPayload.results.map((r) => (
                      <tr key={r.id}>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          <span className="font-mono font-bold text-emerald-800 mr-1.5">{r.courseCode}</span>
                          {r.courseTitle}
                        </td>
                        <td className="px-4 py-3 text-slate-600 tabular-nums">{r.session} • S{r.semester}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{r.creditUnits}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-slate-600">
                          {r.caScore} / {r.practicalScore ?? 0} / {r.examScore}
                        </td>
                        <td className="px-4 py-3 text-right font-bold tabular-nums text-slate-900">{r.totalScore}%</td>
                        <td className="px-4 py-3 tabular-nums">
                          <span className="font-bold text-slate-900 mr-2">{r.grade}</span>
                          <span className="text-slate-500">GP {r.gradePoint} • QP {r.qualityPoint}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${RESULT_STATUS_BADGE[r.status] || RESULT_STATUS_BADGE.submitted}`}>
                            {r.status.replace(/_/g, ' ')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  // EXAMINATION RESULTS & CBT PROCESSING MODE
  if (mode === 'exam') {
    return (
      <div className="space-y-5">
        {notice && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice(null)} className="cursor-pointer"><X className="w-3.5 h-3.5" /></button>
          </div>
        )}
        {error && <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">{error}</div>}

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                CBT Examination Submissions & Score Processing ({overview.cbtSubmissions.length})
              </h4>
              <p className="text-[11px] text-slate-500">
                Review objective scores, manually mark theory responses, and generate official result entries.
              </p>
            </div>
          </div>
          {overview.cbtSubmissions.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">No CBT examination submissions recorded yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Candidate</th>
                    <th className="px-4 py-2.5">Examination</th>
                    <th className="px-4 py-2.5 text-right">Objective Score</th>
                    <th className="px-4 py-2.5 text-right">Theory Qs</th>
                    <th className="px-4 py-2.5">Linked Result</th>
                    <th className="px-4 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {overview.cbtSubmissions.map((sub) => (
                    <tr key={sub.attemptId} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5">
                        <p className="font-bold text-slate-900">{sub.studentName}</p>
                        <p className="font-mono text-[11px] text-slate-500">{sub.matricNumber}</p>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="font-mono font-semibold text-emerald-800">{sub.courseCode}</span>
                        <p className="text-[11px] text-slate-600">{sub.examTitle}</p>
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums">
                        <strong>{sub.objectiveScore}</strong> / {sub.maxScore} ({sub.percentage}%)
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{sub.theoryQuestionsCount}</td>
                      <td className="px-4 py-2.5">
                        {sub.linkedResultId ? (
                          <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${RESULT_STATUS_BADGE[sub.linkedResultStatus || 'submitted'] || RESULT_STATUS_BADGE.submitted}`}>
                            {sub.linkedResultStatus}
                          </span>
                        ) : (
                          <span className="text-[11px] text-amber-700 font-semibold">Not Processed</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setProcCaScore(25);
                            setProcPracScore(0);
                            setProcTheoryScore(0);
                            setProcessTarget(sub);
                          }}
                          className="px-3 py-1 rounded-lg bg-[#062E22] hover:bg-emerald-950 text-white text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1"
                        >
                          <FileCheck className="w-3 h-3" /> {sub.linkedResultId ? 'Review / Reprocess' : 'Process Result'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Process CBT Submission Modal */}
        {processTarget && (
          <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4 overflow-y-auto">
            <form onSubmit={handleProcessCbtSubmission} className="bg-white rounded-xl border border-slate-200 max-w-xl w-full p-5 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h4 className="text-base font-bold text-slate-900">Process Examination Submission</h4>
                  <p className="text-xs text-slate-500">
                    {processTarget.studentName} ({processTarget.matricNumber}) • {processTarget.courseCode}
                  </p>
                </div>
                <button type="button" onClick={() => setProcessTarget(null)} className="text-slate-500 cursor-pointer"><X className="w-4 h-4" /></button>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs flex justify-between tabular-nums">
                <span>CBT Objective Score: <strong>{processTarget.objectiveScore} / {processTarget.maxScore}</strong></span>
                <span>CBT %: <strong>{processTarget.percentage}%</strong></span>
              </div>

              {processTarget.theoryAnswers.length > 0 && (
                <div className="space-y-2">
                  <h5 className="text-xs font-bold text-slate-800 uppercase">Theory Responses Review</h5>
                  {processTarget.theoryAnswers.map((ta, i) => (
                    <div key={ta.questionId} className="p-3 rounded-lg border border-slate-200 text-xs space-y-1 bg-white">
                      <p className="font-semibold text-slate-900">Q{i + 1} ({ta.maxMarks} mk): {ta.questionText}</p>
                      <p className="text-slate-700 bg-slate-50 p-2 rounded">
                        <strong>Candidate Response:</strong> {ta.candidateResponse || '(No written response)'}
                      </p>
                      {ta.expectedAnswerGuide && (
                        <p className="text-[11px] text-emerald-800">
                          <strong>Marking Guide:</strong> {ta.expectedAnswerGuide}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">CA Score (0–40)</label>
                  <input type="number" min={0} max={40} value={procCaScore} onChange={(e) => setProcCaScore(Number(e.target.value) || 0)} className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Practical (0–30)</label>
                  <input type="number" min={0} max={30} value={procPracScore} onChange={(e) => setProcPracScore(Number(e.target.value) || 0)} className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Manual Theory Marks</label>
                  <input type="number" min={0} max={100} value={procTheoryScore} onChange={(e) => setProcTheoryScore(Number(e.target.value) || 0)} className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs" />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button type="button" onClick={() => setProcessTarget(null)} className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={processing} className="px-4 py-2 rounded-lg bg-[#062E22] text-white text-xs font-semibold cursor-pointer">
                  {processing ? 'Processing...' : 'Generate / Update Result'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // COURSE / SEMESTER / SESSION RESULTS LIST MODE
  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student or course..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs"
          />
        </div>
        <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white">
          <option value="all">All Courses</option>
          {overview.lookups.courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
        </select>
        <select value={sessionFilter} onChange={(e) => setSessionFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white">
          <option value="all">All Sessions</option>
          {overview.lookups.sessions.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
        </select>
        <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white">
          <option value="all">All Levels</option>
          {overview.lookups.levels.map((l) => <option key={l.level} value={String(l.level)}>{l.name}</option>)}
        </select>
        <select value={examFilter} onChange={(e) => setExamFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white">
          <option value="all">All Linked Exams</option>
          {overview.lookups.exams.map((ex) => <option key={ex.id} value={ex.id}>{ex.courseCode} — {ex.title}</option>)}
        </select>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredResults.length === 0 ? (
          <div className="p-10 text-center space-y-1.5">
            <BookOpen className="w-6 h-6 text-slate-400 mx-auto" />
            <p className="text-sm font-semibold text-slate-800">No Course Results Found</p>
            <p className="text-xs text-slate-500">Adjust filters or process submitted examinations.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3">Session / Level</th>
                  <th className="px-4 py-3 text-right">CA / Prac / Exam</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3">Grade / QP</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredResults.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{r.studentName}</p>
                      <p className="font-mono text-[11px] text-slate-500">{r.matricNumber}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono font-semibold text-emerald-800">{r.courseCode}</span>
                      <p className="text-[11px] text-slate-600">{r.courseTitle}</p>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-slate-600">{r.session} • {r.level}L (S{r.semester})</td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-600">{r.caScore} / {r.practicalScore ?? 0} / {r.examScore}</td>
                    <td className="px-4 py-3 text-right font-bold tabular-nums text-slate-900">{r.totalScore}%</td>
                    <td className="px-4 py-3 tabular-nums">
                      <strong className="text-slate-900 mr-1.5">{r.grade}</strong>
                      <span className="text-slate-500">({r.qualityPoint} QP)</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${RESULT_STATUS_BADGE[r.status] || RESULT_STATUS_BADGE.submitted}`}>
                        {r.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
