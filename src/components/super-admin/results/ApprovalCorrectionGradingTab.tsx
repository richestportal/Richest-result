import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Send,
  ShieldAlert,
  History,
  Edit3,
  Sliders,
  Plus,
  Trash2,
  AlertTriangle,
  X,
  Eye,
  Save
} from 'lucide-react';
import {
  EnrichedAcademicResult,
  ResultsOverviewPayload
} from '../types';
import { RESULT_STATUS_BADGE } from './ResultsOverviewAndProcessingTab';

interface Props {
  mode: 'approval' | 'corrections' | 'grading';
  overview: ResultsOverviewPayload;
  results: EnrichedAcademicResult[];
  onRefresh: () => void;
}

type WorkflowModalState = {
  result: EnrichedAcademicResult;
  action: 'reject' | 'return_for_correction' | 'unpublish';
};

export const ApprovalCorrectionGradingTab: React.FC<Props> = ({
  mode,
  overview,
  results,
  onRefresh
}) => {
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Approval Queue filter & modal
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [workflowModal, setWorkflowModal] = useState<WorkflowModalState | null>(null);
  const [workflowReason, setWorkflowReason] = useState('');
  const [workflowConfirmed, setWorkflowConfirmed] = useState(false);
  const [historyResult, setHistoryResult] = useState<EnrichedAcademicResult | null>(null);

  // Corrections modal
  const [corrSearch, setCorrSearch] = useState('');
  const [correctTarget, setCorrectTarget] = useState<EnrichedAcademicResult | null>(null);
  const [corrCa, setCorrCa] = useState(0);
  const [corrPrac, setCorrPrac] = useState(0);
  const [corrExam, setCorrExam] = useState(0);
  const [corrReason, setCorrReason] = useState('');
  const [corrConfirmed, setCorrConfirmed] = useState(false);

  // Grading Configuration state
  const [scaleBands, setScaleBands] = useState(() =>
    (overview.gradingScale || []).map((b) => ({ ...b }))
  );
  const [scaleName, setScaleName] = useState(
    overview.gradingPolicy?.scaleName || 'Official RICHEST Grading Scale'
  );
  const [passMark, setPassMark] = useState<string>(
    overview.gradingPolicy?.passMark !== null && overview.gradingPolicy?.passMark !== undefined
      ? String(overview.gradingPolicy.passMark)
      : ''
  );
  const [failureCondition, setFailureCondition] = useState(
    overview.gradingPolicy?.failureCondition || ''
  );
  const [creditUnitRule, setCreditUnitRule] = useState(
    overview.gradingPolicy?.creditUnitRule || ''
  );
  const [enableGpaCgpa, setEnableGpaCgpa] = useState<boolean>(
    Boolean(overview.gradingPolicy?.enableGpaCgpa)
  );
  const [gpaRule, setGpaRule] = useState(overview.gradingPolicy?.gpaCalculationRule || '');
  const [cgpaRule, setCgpaRule] = useState(overview.gradingPolicy?.cgpaCalculationRule || '');
  const [carryOverThreshold, setCarryOverThreshold] = useState<string>(
    overview.gradingPolicy?.carryOverThresholdScore !== null &&
      overview.gradingPolicy?.carryOverThresholdScore !== undefined
      ? String(overview.gradingPolicy.carryOverThresholdScore)
      : ''
  );
  const [maxCreditUnits, setMaxCreditUnits] = useState<string>(
    overview.gradingPolicy?.maxCreditUnitsPerSemester !== null &&
      overview.gradingPolicy?.maxCreditUnitsPerSemester !== undefined
      ? String(overview.gradingPolicy.maxCreditUnitsPerSemester)
      : ''
  );
  const [savingGrading, setSavingGrading] = useState(false);

  // Live proposed grade preview inside Result Correction modal
  const proposedPreview = useMemo(() => {
    const total = Math.max(0, Math.min(100, corrCa + corrPrac + corrExam));
    const units = correctTarget?.creditUnits || 0;
    let grade = 'F';
    let gradePoint = 0;
    for (const band of overview.gradingScale || []) {
      if (total >= band.minScore && total <= band.maxScore) {
        grade = band.grade;
        gradePoint = Number(band.gradePoint) || 0;
        break;
      }
    }
    return {
      total,
      grade,
      gradePoint,
      qualityPoint: Number((units * gradePoint).toFixed(2))
    };
  }, [corrCa, corrPrac, corrExam, correctTarget, overview.gradingScale]);

  const executeWorkflowAction = async (
    result: EnrichedAcademicResult,
    action: 'review' | 'approve' | 'reject' | 'return_for_correction' | 'publish' | 'unpublish',
    reason = '',
    confirmed = false,
    approvalStage: 'hod_approved' | 'exam_approved' = 'exam_approved'
  ) => {
    setBusyId(result.id);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/super-admin/results/${encodeURIComponent(result.id)}/workflow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action, reason, confirmed, approvalStage })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Workflow action failed.');
      setWorkflowModal(null);
      setWorkflowReason('');
      setWorkflowConfirmed(false);
      setNotice(
        `Updated ${result.matricNumber} (${result.courseCode}) -> "${String(data.result.status).replace(/_/g, ' ')}".`
      );
      onRefresh();
    } catch (err: any) {
      setError(err?.message || 'Unable to execute workflow transition.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSubmitWorkflowModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workflowModal) return;
    executeWorkflowAction(
      workflowModal.result,
      workflowModal.action,
      workflowReason,
      workflowModal.action === 'unpublish' ? workflowConfirmed : true
    );
  };

  const openCorrectionModal = (r: EnrichedAcademicResult) => {
    setCorrectTarget(r);
    setCorrCa(Number(r.caScore) || 0);
    setCorrPrac(Number(r.practicalScore) || 0);
    setCorrExam(Number(r.examScore) || 0);
    setCorrReason('');
    setCorrConfirmed(false);
    setError(null);
  };

  const handleSubmitCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!correctTarget) return;
    setBusyId(correctTarget.id);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/super-admin/results/${encodeURIComponent(correctTarget.id)}/correct`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            caScore: corrCa,
            practicalScore: corrPrac,
            examScore: corrExam,
            reason: corrReason,
            confirmed: corrConfirmed
          })
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Result correction failed.');
      setNotice(
        `Corrected ${correctTarget.matricNumber} (${correctTarget.courseCode}): ${data.correction.originalResult.totalScore}% (${data.correction.originalResult.grade}) -> ${data.correction.correctedResult.totalScore}% (${data.correction.correctedResult.grade}). Original record preserved in Correction History.`
      );
      setCorrectTarget(null);
      onRefresh();
    } catch (err: any) {
      setError(err?.message || 'Unable to save result correction.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveGradingConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGrading(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/super-admin/results/grading-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          gradingScale: scaleBands,
          gradingPolicy: {
            scaleName,
            passMark: passMark === '' ? undefined : Number(passMark),
            failureCondition,
            creditUnitRule,
            enableGpaCgpa,
            gpaCalculationRule: gpaRule,
            cgpaCalculationRule: cgpaRule,
            carryOverThresholdScore: carryOverThreshold === '' ? undefined : Number(carryOverThreshold),
            maxCreditUnitsPerSemester: maxCreditUnits === '' ? undefined : Number(maxCreditUnits)
          }
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to save official grading configuration.');
      setScaleBands((data.gradingScale || []).map((b: any) => ({ ...b })));
      setNotice('Official RICHEST grading configuration & academic policy saved and audit logged.');
      onRefresh();
    } catch (err: any) {
      setError(err?.message || 'Unable to save grading configuration.');
    } finally {
      setSavingGrading(false);
    }
  };

  // =========================================================================
  // 1. RESULT APPROVAL WORKFLOW TAB
  // =========================================================================
  if (mode === 'approval') {
    const queue = results.filter((r) => {
      if (statusFilter === 'all') return true;
      if (statusFilter === 'pending_any') return ['draft', 'submitted', 'reviewed'].includes(r.status);
      if (statusFilter === 'approved_any') return ['hod_approved', 'exam_approved'].includes(r.status);
      if (statusFilter === 'correction_any')
        return r.status === 'rejected' || r.status === 'returned_for_correction' || r.needsCorrection;
      return r.status === statusFilter;
    });

    return (
      <div className="space-y-4">
        {notice && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice(null)} className="cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
            {error}
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Result Approval & Publication Governance
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Generated → Reviewed → Approved → Published. Drafts cannot skip approval before publication.
            </p>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
          >
            <option value="all">All Result States ({results.length})</option>
            <option value="pending_any">Pending / Under Review</option>
            <option value="approved_any">Approved (Awaiting Publication)</option>
            <option value="published">Published Results</option>
            <option value="correction_any">Rejected / Returned for Correction</option>
          </select>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {queue.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              No result records match the selected approval state.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Candidate</th>
                    <th className="px-4 py-3">Course / Session</th>
                    <th className="px-4 py-3 text-right">Score / Grade</th>
                    <th className="px-4 py-3">Current Status</th>
                    <th className="px-4 py-3 text-right">Governance Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {queue.map((r) => {
                    const isApprovedReady = r.status === 'hod_approved' || r.status === 'exam_approved';
                    const isPublished = r.status === 'published';
                    return (
                      <tr key={r.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <p className="font-bold text-slate-900">{r.studentName}</p>
                          <p className="font-mono text-[11px] text-slate-500">{r.matricNumber}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-mono font-semibold text-emerald-800">{r.courseCode}</span>
                          <p className="text-[11px] text-slate-500">
                            {r.session} • {r.level}L (S{r.semester})
                          </p>
                          {r.rejectionReason && (
                            <p className="text-[11px] text-rose-700 mt-0.5">Note: {r.rejectionReason}</p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          <strong>{r.totalScore}%</strong>{' '}
                          <span className="text-slate-600">({r.grade})</span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${
                              RESULT_STATUS_BADGE[r.status] || RESULT_STATUS_BADGE.submitted
                            }`}
                          >
                            {r.status.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            {!isPublished && r.status !== 'reviewed' && !isApprovedReady && (
                              <button
                                type="button"
                                disabled={busyId === r.id}
                                onClick={() => executeWorkflowAction(r, 'review')}
                                className="px-2 py-1 rounded border border-indigo-200 bg-indigo-50 text-indigo-800 text-[11px] font-semibold hover:bg-indigo-100 cursor-pointer"
                              >
                                Review
                              </button>
                            )}
                            {!isApprovedReady && !isPublished && (
                              <button
                                type="button"
                                disabled={busyId === r.id}
                                onClick={() =>
                                  executeWorkflowAction(r, 'approve', '', false, 'exam_approved')
                                }
                                className="px-2 py-1 rounded border border-sky-200 bg-sky-50 text-sky-900 text-[11px] font-semibold hover:bg-sky-100 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3 h-3" /> Approve
                              </button>
                            )}
                            {isApprovedReady && (
                              <button
                                type="button"
                                disabled={busyId === r.id}
                                onClick={() => executeWorkflowAction(r, 'publish')}
                                className="px-2.5 py-1 rounded bg-[#062E22] hover:bg-emerald-950 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Send className="w-3 h-3" /> Publish
                              </button>
                            )}
                            {isPublished && (
                              <button
                                type="button"
                                disabled={busyId === r.id}
                                onClick={() => {
                                  setWorkflowReason('');
                                  setWorkflowConfirmed(false);
                                  setWorkflowModal({ result: r, action: 'unpublish' });
                                }}
                                className="px-2.5 py-1 rounded border border-amber-300 bg-amber-50 text-amber-900 text-[11px] font-semibold hover:bg-amber-100 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <ShieldAlert className="w-3 h-3" /> Unpublish
                              </button>
                            )}
                            {!isPublished && (
                              <>
                                <button
                                  type="button"
                                  disabled={busyId === r.id}
                                  onClick={() => {
                                    setWorkflowReason('');
                                    setWorkflowModal({ result: r, action: 'return_for_correction' });
                                  }}
                                  className="px-2 py-1 rounded border border-amber-200 text-amber-800 text-[11px] font-semibold hover:bg-amber-50 inline-flex items-center gap-1 cursor-pointer"
                                  title="Return for Correction"
                                >
                                  <RotateCcw className="w-3 h-3" /> Return
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === r.id}
                                  onClick={() => {
                                    setWorkflowReason('');
                                    setWorkflowModal({ result: r, action: 'reject' });
                                  }}
                                  className="px-2 py-1 rounded border border-rose-200 text-rose-700 text-[11px] font-semibold hover:bg-rose-50 inline-flex items-center gap-1 cursor-pointer"
                                  title="Reject Result"
                                >
                                  <XCircle className="w-3 h-3" /> Reject
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => setHistoryResult(r)}
                              className="px-2 py-1 rounded border border-slate-200 text-slate-600 text-[11px] hover:bg-slate-100 inline-flex items-center gap-1 cursor-pointer"
                              title="View Approval History"
                            >
                              <History className="w-3 h-3" /> ({r.approvalHistory?.length || 0})
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Reason / Unpublish Confirmation Modal */}
        {workflowModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4">
            <form
              onSubmit={handleSubmitWorkflowModal}
              className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-5 space-y-4 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h4 className="text-sm font-bold text-slate-900">
                  {workflowModal.action === 'reject'
                    ? 'Reject Result Record'
                    : workflowModal.action === 'return_for_correction'
                      ? 'Return Result for Correction'
                      : 'Withdraw / Unpublish Result'}
                </h4>
                <button type="button" onClick={() => setWorkflowModal(null)} className="cursor-pointer text-slate-500">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-600">
                <strong>{workflowModal.result.studentName}</strong> ({workflowModal.result.matricNumber}) —{' '}
                <span className="font-mono">{workflowModal.result.courseCode}</span> ({workflowModal.result.totalScore}%)
              </p>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Official Reason / Audit Justification (required)
                </label>
                <textarea
                  required
                  minLength={4}
                  rows={3}
                  value={workflowReason}
                  onChange={(e) => setWorkflowReason(e.target.value)}
                  placeholder="Provide specific academic or administrative justification..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              {workflowModal.action === 'unpublish' && (
                <label className="flex items-start gap-2 text-xs text-amber-900 bg-amber-50 border border-amber-200 p-2.5 rounded-lg cursor-pointer">
                  <input
                    type="checkbox"
                    checked={workflowConfirmed}
                    onChange={(e) => setWorkflowConfirmed(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>
                    I confirm withdrawal of this published result under Super Admin authority. This action will be permanently audit-logged.
                  </span>
                </label>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setWorkflowModal(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    busyId === workflowModal.result.id ||
                    workflowReason.trim().length < 4 ||
                    (workflowModal.action === 'unpublish' && !workflowConfirmed)
                  }
                  className="px-4 py-1.5 rounded-lg bg-[#062E22] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                >
                  Confirm Decision
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Approval History Drawer Modal */}
        {historyResult && (
          <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-5 space-y-4 shadow-xl max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Approval Decision Trail</h4>
                  <p className="text-xs text-slate-500">
                    {historyResult.matricNumber} • {historyResult.courseCode}
                  </p>
                </div>
                <button type="button" onClick={() => setHistoryResult(null)} className="cursor-pointer text-slate-500">
                  <X className="w-4 h-4" />
                </button>
              </div>
              {historyResult.approvalHistory.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">No workflow decisions logged yet.</p>
              ) : (
                <div className="space-y-2">
                  {historyResult.approvalHistory.map((h) => (
                    <div key={h.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold uppercase text-slate-900">{h.action}</span>
                        <span className="text-[11px] text-slate-500 tabular-nums">
                          {new Date(h.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-slate-600">
                        Transition: <span className="font-mono">{h.previousStatus}</span> →{' '}
                        <span className="font-mono font-semibold text-emerald-800">{h.newStatus}</span>
                      </p>
                      <p className="text-[11px] text-slate-600">
                        By: <strong>{h.actorName}</strong> ({h.actorRole})
                      </p>
                      {h.reason && <p className="text-[11px] text-slate-700 italic">"{h.reason}"</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 2. RESULT CORRECTIONS & IMMUTABLE SNAPSHOT HISTORY TAB
  // =========================================================================
  if (mode === 'corrections') {
    const filteredForCorr = results
      .filter((r) => {
        if (!corrSearch.trim()) return true;
        const hay = `${r.studentName} ${r.matricNumber} ${r.courseCode} ${r.courseTitle}`.toLowerCase();
        return hay.includes(corrSearch.trim().toLowerCase());
      })
      .sort((a, b) => {
        const aFlag = a.status === 'returned_for_correction' || a.status === 'rejected' || a.needsCorrection ? 1 : 0;
        const bFlag = b.status === 'returned_for_correction' || b.status === 'rejected' || b.needsCorrection ? 1 : 0;
        return bFlag - aFlag;
      });

    const allCorrectionLogs = results.flatMap((r) =>
      (r.correctionHistory || []).map((c) => ({
        ...c,
        studentName: r.studentName,
        matricNumber: r.matricNumber,
        courseCode: r.courseCode,
        session: r.session
      }))
    );

    return (
      <div className="space-y-5">
        {notice && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice(null)} className="cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
            {error}
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Controlled Result Correction Registry
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Every correction preserves a complete immutable snapshot of the original result, mandates an audit reason, and resets previously approved records for re-approval.
            </p>
          </div>
          <input
            type="text"
            value={corrSearch}
            onChange={(e) => setCorrSearch(e.target.value)}
            placeholder="Filter by student, matric or course..."
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs w-full sm:w-64"
          />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Course / Session</th>
                  <th className="px-4 py-3 text-right">Current Breakdown</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Corrections Logged</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredForCorr.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{r.studentName}</p>
                      <p className="font-mono text-[11px] text-slate-500">{r.matricNumber}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono font-semibold text-emerald-800">{r.courseCode}</span>
                      <p className="text-[11px] text-slate-500">{r.session}</p>
                      {r.rejectionReason && (
                        <p className="text-[11px] text-amber-800 mt-0.5">Flag: {r.rejectionReason}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      CA {r.caScore} + Prac {r.practicalScore ?? 0} + Exam {r.examScore} ={' '}
                      <strong>
                        {r.totalScore}% ({r.grade})
                      </strong>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${
                          RESULT_STATUS_BADGE[r.status] || RESULT_STATUS_BADGE.submitted
                        }`}
                      >
                        {r.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold">
                      {r.correctionHistory?.length || 0}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openCorrectionModal(r)}
                        className="px-3 py-1 rounded-lg bg-[#062E22] hover:bg-emerald-950 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" /> Correct Result
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Immutable Correction History Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
            <History className="w-4 h-4 text-emerald-800" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Immutable Result Correction Audit Ledger ({allCorrectionLogs.length})
            </h4>
          </div>
          {allCorrectionLogs.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No result corrections have been executed yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Candidate / Course</th>
                    <th className="px-4 py-2.5">Original Snapshot</th>
                    <th className="px-4 py-2.5">Corrected Values</th>
                    <th className="px-4 py-2.5">Reason</th>
                    <th className="px-4 py-2.5">Responsible Officer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allCorrectionLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-2.5">
                        <p className="font-bold text-slate-900">{log.studentName}</p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {log.matricNumber} • {log.courseCode}
                        </p>
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-rose-800">
                        {log.originalResult.totalScore}% ({log.originalResult.grade}) [{log.originalResult.status}]
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-emerald-800 font-semibold">
                        {log.correctedResult.totalScore}% ({log.correctedResult.grade}) [{log.correctedResult.status}]
                      </td>
                      <td className="px-4 py-2.5 text-slate-700 max-w-xs">{log.reason}</td>
                      <td className="px-4 py-2.5 text-[11px] text-slate-600">
                        <p className="font-semibold text-slate-900">{log.correctedByName}</p>
                        <p>{new Date(log.timestamp).toLocaleString()}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Original vs Proposed Correction Modal */}
        {correctTarget && (
          <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4 overflow-y-auto">
            <form
              onSubmit={handleSubmitCorrection}
              className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full p-5 space-y-4 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h4 className="text-base font-bold text-slate-900">Controlled Result Correction</h4>
                  <p className="text-xs text-slate-500">
                    {correctTarget.studentName} ({correctTarget.matricNumber}) • {correctTarget.courseCode}
                  </p>
                </div>
                <button type="button" onClick={() => setCorrectTarget(null)} className="cursor-pointer text-slate-500">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Original vs Proposed Side-by-Side Comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                  <p className="text-[11px] font-bold uppercase text-slate-500">Original Recorded Result</p>
                  <p className="tabular-nums">
                    CA: <strong>{correctTarget.caScore}</strong> • Prac:{' '}
                    <strong>{correctTarget.practicalScore ?? 0}</strong> • Exam:{' '}
                    <strong>{correctTarget.examScore}</strong>
                  </p>
                  <p className="text-sm font-bold text-slate-900 tabular-nums">
                    Total: {correctTarget.totalScore}% — Grade {correctTarget.grade} ({correctTarget.qualityPoint} QP)
                  </p>
                  <p className="text-[11px] text-slate-600">Status: {correctTarget.status}</p>
                </div>

                <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 space-y-1">
                  <p className="text-[11px] font-bold uppercase text-emerald-800">Proposed Corrected Result</p>
                  <p className="tabular-nums">
                    CA: <strong>{corrCa}</strong> • Prac: <strong>{corrPrac}</strong> • Exam:{' '}
                    <strong>{corrExam}</strong>
                  </p>
                  <p className="text-sm font-bold text-emerald-950 tabular-nums">
                    Total: {proposedPreview.total}% — Grade {proposedPreview.grade} ({proposedPreview.qualityPoint} QP)
                  </p>
                  <p className="text-[11px] text-emerald-800">
                    {['hod_approved', 'exam_approved', 'published'].includes(correctTarget.status)
                      ? 'Status will reset to "submitted" for mandatory re-approval.'
                      : `Status remains "${correctTarget.status}".`}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">New CA Score</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={corrCa}
                    onChange={(e) => setCorrCa(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">New Practical Score</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={corrPrac}
                    onChange={(e) => setCorrPrac(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">New Exam Score</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={corrExam}
                    onChange={(e) => setCorrExam(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Detailed Correction Justification (min 5 characters)
                </label>
                <textarea
                  required
                  minLength={5}
                  rows={2}
                  value={corrReason}
                  onChange={(e) => setCorrReason(e.target.value)}
                  placeholder="Document verified script remarking, computation fix, or CBT theory score update..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <label className="flex items-start gap-2 text-xs text-slate-700 bg-slate-50 border border-slate-200 p-3 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={corrConfirmed}
                  onChange={(e) => setCorrConfirmed(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  I confirm these score changes are verified and authorize preserving the original snapshot in the immutable correction ledger.
                </span>
              </label>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setCorrectTarget(null)}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    busyId === correctTarget.id ||
                    corrReason.trim().length < 5 ||
                    !corrConfirmed ||
                    corrCa + corrPrac + corrExam > 100
                  }
                  className="px-4 py-2 rounded-lg bg-[#062E22] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                >
                  {busyId === correctTarget.id ? 'Saving...' : 'Commit Correction'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 3. OFFICIAL GRADING CONFIGURATION TAB (SUPER ADMIN ONLY WRITE)
  // =========================================================================
  return (
    <div className="space-y-5">
      {/* Explicit Unconfigured / Configured State Banner */}
      {!overview.gradingPolicy?.isConfigured ? (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs space-y-1.5">
          <div className="flex items-center gap-2 font-bold">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>Official Grading Policy Status: UNCONFIGURED</span>
          </div>
          <p className="text-amber-900">
            The existing codebase contains a 6-band scale table in system settings (A: 70–100 = 5 pts down to F: 0–39 = 0 pts),
            but does <strong>not</strong> specify an officially ratified pass mark, failure/carry-over condition, credit unit limit, or official GPA/CGPA rules.
            No rules have been invented. Complete and save the school&apos;s approved policy below under Super Admin authority.
          </p>
        </div>
      ) : (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              <strong>Official Grading Policy Active:</strong> {overview.gradingPolicy.scaleName} • Pass Mark:{' '}
              <strong>{overview.gradingPolicy.passMark}%</strong> • GPA/CGPA Display:{' '}
              <strong>{overview.gradingPolicy.enableGpaCgpa ? 'Enabled' : 'Disabled'}</strong>
            </span>
          </div>
          {overview.gradingPolicy.updatedAt && (
            <span className="text-[11px] text-emerald-800">
              Configured by {overview.gradingPolicy.configuredBy} •{' '}
              {new Date(overview.gradingPolicy.updatedAt).toLocaleDateString()}
            </span>
          )}
        </div>
      )}

      {notice && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
          {error}
        </div>
      )}

      <form onSubmit={handleSaveGradingConfig} className="space-y-5">
        {/* Grade Boundaries Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-800" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Approved Grade Boundaries, Letters & Grade Points
              </h4>
            </div>
            <button
              type="button"
              onClick={() =>
                setScaleBands((prev) => [
                  ...prev,
                  { grade: '', minScore: 0, maxScore: 0, gradePoint: 0, description: '' }
                ])
              }
              className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Add Band
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Grade Letter</th>
                  <th className="px-4 py-2.5">Min Score (%)</th>
                  <th className="px-4 py-2.5">Max Score (%)</th>
                  <th className="px-4 py-2.5">Grade Point</th>
                  <th className="px-4 py-2.5">Remark / Description</th>
                  <th className="px-4 py-2.5 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scaleBands.map((band, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-2">
                      <input
                        type="text"
                        required
                        maxLength={4}
                        value={band.grade}
                        onChange={(e) => {
                          const next = [...scaleBands];
                          next[idx].grade = e.target.value.toUpperCase();
                          setScaleBands(next);
                        }}
                        className="w-16 px-2 py-1 rounded border border-slate-300 font-bold uppercase text-xs"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={band.minScore}
                        onChange={(e) => {
                          const next = [...scaleBands];
                          next[idx].minScore = Number(e.target.value) || 0;
                          setScaleBands(next);
                        }}
                        className="w-20 px-2 py-1 rounded border border-slate-300 text-xs tabular-nums"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={band.maxScore}
                        onChange={(e) => {
                          const next = [...scaleBands];
                          next[idx].maxScore = Number(e.target.value) || 0;
                          setScaleBands(next);
                        }}
                        className="w-20 px-2 py-1 rounded border border-slate-300 text-xs tabular-nums"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        step="0.5"
                        min={0}
                        max={10}
                        value={band.gradePoint}
                        onChange={(e) => {
                          const next = [...scaleBands];
                          next[idx].gradePoint = Number(e.target.value) || 0;
                          setScaleBands(next);
                        }}
                        className="w-20 px-2 py-1 rounded border border-slate-300 text-xs tabular-nums"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="text"
                        value={band.description}
                        onChange={(e) => {
                          const next = [...scaleBands];
                          next[idx].description = e.target.value;
                          setScaleBands(next);
                        }}
                        className="w-full min-w-[140px] px-2 py-1 rounded border border-slate-300 text-xs"
                      />
                    </td>
                    <td className="px-4 py-2 text-right">
                      <button
                        type="button"
                        disabled={scaleBands.length <= 2}
                        onClick={() => setScaleBands((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-1 text-rose-600 hover:bg-rose-50 rounded disabled:opacity-40 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Academic Policy & GPA/CGPA Rules */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2.5">
            <Eye className="w-4 h-4 text-emerald-800" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Official Pass Mark, Credit Unit & GPA/CGPA Governance Rules
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Approved Policy / Scale Name</label>
              <input
                type="text"
                required
                value={scaleName}
                onChange={(e) => setScaleName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Official Pass Mark (%) *</label>
              <input
                type="number"
                required
                min={1}
                max={100}
                value={passMark}
                onChange={(e) => setPassMark(e.target.value)}
                placeholder="Enter school-approved pass mark"
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Carry-Over Threshold (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={carryOverThreshold}
                onChange={(e) => setCarryOverThreshold(e.target.value)}
                placeholder="Optional if same as pass mark"
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Failure Conditions</label>
              <textarea
                rows={2}
                value={failureCondition}
                onChange={(e) => setFailureCondition(e.target.value)}
                placeholder="Document school-approved failure / carry-over criteria..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Credit Unit Rules</label>
              <textarea
                rows={2}
                value={creditUnitRule}
                onChange={(e) => setCreditUnitRule(e.target.value)}
                placeholder="Document official credit unit weighting & semester limits..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-900 cursor-pointer">
              <input
                type="checkbox"
                checked={enableGpaCgpa}
                onChange={(e) => setEnableGpaCgpa(e.target.checked)}
              />
              <span>Enable Official GPA & CGPA Calculation & Display on Student Viewers & Result Sheets</span>
            </label>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">GPA Calculation Rule</label>
                <input
                  type="text"
                  value={gpaRule}
                  onChange={(e) => setGpaRule(e.target.value)}
                  placeholder="e.g. Total Quality Points / Total Registered Credit Units"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">CGPA Calculation Rule</label>
                <input
                  type="text"
                  value={cgpaRule}
                  onChange={(e) => setCgpaRule(e.target.value)}
                  placeholder="e.g. Cumulative Approved QP / Cumulative Credit Units"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Max Credit Units / Semester</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={maxCreditUnits}
                  onChange={(e) => setMaxCreditUnits(e.target.value)}
                  placeholder="Optional cap"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingGrading}
              className="px-5 py-2.5 rounded-lg bg-[#062E22] hover:bg-emerald-950 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {savingGrading ? 'Saving Official Configuration...' : 'Save Official Grading Configuration'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
