import React, { useState, useEffect, useCallback } from 'react';
import {
  Wifi,
  WifiOff,
  Download,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  Printer,
  ShieldCheck,
  Database
} from 'lucide-react';
import {
  CBTOfflineStatusPayload,
  CBTReportsPayload,
  EnrichedCBTExamRecord
} from '../types';

export const OfflineSyncPanel: React.FC<{ exams: EnrichedCBTExamRecord[]; onSynced: () => void }> = ({
  exams,
  onSynced
}) => {
  const [data, setData] = useState<CBTOfflineStatusPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedExamId, setSelectedExamId] = useState(exams[0]?.id || '');
  const [exporting, setExporting] = useState(false);
  const [reconciling, setReconciling] = useState(false);

  const loadOfflineStatus = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/super-admin/cbt/offline-status', { credentials: 'include' });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Failed to load online/offline status.');
      setData(payload);
    } catch (err: any) {
      setError(err?.message || 'Unable to load online/offline CBT control status.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOfflineStatus();
  }, [loadOfflineStatus]);

  useEffect(() => {
    if (!selectedExamId && exams.length > 0) setSelectedExamId(exams[0].id);
  }, [exams, selectedExamId]);

  const handleExportPackage = async () => {
    if (!selectedExamId) return;
    setExporting(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/super-admin/cbt/exams/${selectedExamId}/export-offline-package`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Package export failed.');

      const blob = new Blob([JSON.stringify(payload.packageBundle, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `richest_cbt_offline_${payload.packageRecord.courseCode}_${payload.packageRecord.packageVersion}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setNotice(
        `Offline bundle ${payload.packageRecord.packageVersion} generated (Checksum: ${payload.packageRecord.checksum}). Answer keys remain excluded.`
      );
      loadOfflineStatus();
      onSynced();
    } catch (err: any) {
      setError(err?.message || 'Unable to generate offline package.');
    } finally {
      setExporting(false);
    }
  };

  const handleReconcileSync = async () => {
    setReconciling(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/super-admin/cbt/offline-sync/reconcile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ retryPending: true })
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Reconciliation failed.');
      setNotice(
        `Sync check complete: ${payload.syncedCount} synchronized, ${payload.failedCount} failed record(s) safely preserved for manual inspection.`
      );
      loadOfflineStatus();
      onSynced();
    } catch (err: any) {
      setError(err?.message || 'Sync reconciliation failed.');
    } finally {
      setReconciling(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
        <RefreshCw className="w-4 h-4 animate-spin text-emerald-700" /> Loading Online & Offline CBT Control...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">{error}</div>
      )}
      {notice && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Status KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Online CBT Status</span>
            <Wifi className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="text-lg font-bold text-slate-900">
            {data?.onlineStatus.enabled ? 'Online Active' : 'Online Paused'}
          </p>
          <p className="text-[11px] text-slate-500 tabular-nums">
            {data?.onlineStatus.activeOnlineExams ?? 0} live window(s) • Portal linked
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Offline Packages Exported</span>
            <Database className="w-4 h-4 text-slate-600" />
          </div>
          <p className="text-lg font-bold text-slate-900 tabular-nums">
            {data?.offlineStatus.packagesCount ?? 0}
          </p>
          <p className="text-[11px] text-slate-500">Sanitized packages (zero keys/secrets)</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Pending / Failed Sync</span>
            <WifiOff className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-lg font-bold text-slate-900 tabular-nums">
            {data?.offlineStatus.pendingSyncCount ?? 0} pending • {data?.offlineStatus.failedSyncCount ?? 0} failed
          </p>
          <p className="text-[11px] text-slate-500">Unsynchronized offline records preserved</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Last Successful Sync</span>
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="text-sm font-bold text-slate-900">
            {data?.offlineStatus.lastSuccessfulSyncAt
              ? new Date(data.offlineStatus.lastSuccessfulSyncAt).toLocaleString()
              : 'No sync recorded'}
          </p>
          <p className="text-[11px] text-slate-500">Integrity policy enforced</p>
        </div>
      </div>

      {/* Offline Package Export & Reconcile Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h4 className="text-sm font-bold text-slate-900">Generate Offline Examination Bundle</h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            Exports an examination manifest and sanitized candidate roster for offline lab administration. Answer keys, grading rubrics, private network credentials, and server tokens are strictly omitted.
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <select
              value={selectedExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
              className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
            >
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.courseCode} — {ex.title} ({ex.totalQuestions} Qs)
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={exporting || !selectedExamId}
              onClick={handleExportPackage}
              className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              {exporting ? 'Packaging...' : 'Export Offline Bundle'}
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h4 className="text-sm font-bold text-slate-900">Synchronization & Integrity Guard</h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            Reconcile pending or failed offline attempts against central examination records. Unmatched offline attempts remain flagged as <code className="font-mono bg-slate-100 px-1 rounded">sync_failed</code> and are never deleted automatically.
          </p>
          <div className="pt-1 flex items-center gap-3">
            <button
              type="button"
              disabled={reconciling}
              onClick={handleReconcileSync}
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${reconciling ? 'animate-spin' : ''}`} />
              {reconciling ? 'Reconciling...' : 'Retry Pending & Failed Syncs'}
            </button>
          </div>
        </div>
      </div>

      {/* Offline Package History */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Offline Package Manifest Registry</h4>
        </div>
        {(data?.packages || []).length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">No offline CBT bundles generated yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500 bg-slate-50/50">
                <tr>
                  <th className="px-4 py-2.5">Exam</th>
                  <th className="px-4 py-2.5">Version</th>
                  <th className="px-4 py-2.5">Questions / Roster</th>
                  <th className="px-4 py-2.5">SHA-256 Checksum</th>
                  <th className="px-4 py-2.5">Exported</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.packages || []).map((pkg) => (
                  <tr key={pkg.id}>
                    <td className="px-4 py-2.5 font-medium text-slate-900">
                      <span className="font-mono text-emerald-800 mr-1.5">{pkg.courseCode}</span>
                      {pkg.examTitle}
                    </td>
                    <td className="px-4 py-2.5 font-mono">{pkg.packageVersion}</td>
                    <td className="px-4 py-2.5 tabular-nums">{pkg.questionCount} Qs / {pkg.eligibleStudentsCount} students</td>
                    <td className="px-4 py-2.5 font-mono text-slate-600">{pkg.checksum}</td>
                    <td className="px-4 py-2.5 text-slate-600">{new Date(pkg.exportedAt).toLocaleString()}</td>
                    <td className="px-4 py-2.5">
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold uppercase">
                        {pkg.status}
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

export const CBTReportsPanel: React.FC<{ exams: EnrichedCBTExamRecord[] }> = ({ exams }) => {
  const [report, setReport] = useState<CBTReportsPayload | null>(null);
  const [examFilter, setExamFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = examFilter !== 'all' ? `?examId=${encodeURIComponent(examFilter)}` : '';
      const res = await fetch(`/api/super-admin/cbt/reports${params}`, { credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to load examination reports.');
      setReport(data);
    } catch (err: any) {
      setError(err?.message || 'Unable to fetch CBT reports.');
    } finally {
      setLoading(false);
    }
  }, [examFilter]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <select
            value={examFilter}
            onChange={(e) => setExamFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
          >
            <option value="all">All Examinations</option>
            {exams.map((e) => (
              <option key={e.id} value={e.id}>
                {e.courseCode} — {e.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <a
            href={`/api/super-admin/cbt/reports/export?format=csv&examId=${encodeURIComponent(examFilter)}`}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> CSV Report
          </a>
          <a
            href={`/api/super-admin/cbt/reports/export?format=xlsx&examId=${encodeURIComponent(examFilter)}`}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Excel Report
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-lg bg-[#062E22] hover:bg-emerald-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print / PDF
          </button>
        </div>
      </div>

      {error && <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">{error}</div>}

      {loading && !report ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-xs text-slate-500">
          Compiling real examination telemetry and performance metrics...
        </div>
      ) : report ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <p className="text-[11px] text-slate-500">Total Submissions</p>
              <p className="text-xl font-bold text-slate-900 tabular-nums">{report.summary.totalSubmissions}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <p className="text-[11px] text-slate-500">Pending Sessions</p>
              <p className="text-xl font-bold text-slate-900 tabular-nums">{report.summary.pendingSessions}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <p className="text-[11px] text-slate-500">Average Score</p>
              <p className="text-xl font-bold text-emerald-800 tabular-nums">{report.summary.averageScorePercent}%</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <p className="text-[11px] text-slate-500">Pass Rate</p>
              <p className="text-xl font-bold text-slate-900 tabular-nums">{report.summary.passRatePercent}%</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <p className="text-[11px] text-slate-500">Incident Alerts</p>
              <p className="text-xl font-bold text-amber-700 tabular-nums">{report.summary.incidentsCount}</p>
            </div>
          </div>

          {/* Participation & Attendance */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Examination Participation & History</h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Examination</th>
                    <th className="px-4 py-2.5 text-right">Eligible</th>
                    <th className="px-4 py-2.5 text-right">Submitted</th>
                    <th className="px-4 py-2.5 text-right">Pending</th>
                    <th className="px-4 py-2.5 text-right">Attendance</th>
                    <th className="px-4 py-2.5 text-right">Avg Score</th>
                    <th className="px-4 py-2.5 text-right">Pass Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {report.examHistory.map((h) => (
                    <tr key={h.examId}>
                      <td className="px-4 py-2.5 font-medium text-slate-900">
                        <span className="font-mono text-emerald-800 mr-1.5">{h.courseCode}</span>
                        {h.title}
                      </td>
                      <td className="px-4 py-2.5 text-right">{h.eligibleCount}</td>
                      <td className="px-4 py-2.5 text-right font-semibold">{h.submittedCount}</td>
                      <td className="px-4 py-2.5 text-right">{h.pendingCount}</td>
                      <td className="px-4 py-2.5 text-right">{h.attendanceRatePercent}%</td>
                      <td className="px-4 py-2.5 text-right">{h.averageScorePercent}%</td>
                      <td className="px-4 py-2.5 text-right font-semibold text-emerald-800">{h.passRatePercent}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Student Performance */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Student Performance Records</h4>
            </div>
            {report.studentPerformance.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">No candidate submissions recorded yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">Matric No</th>
                      <th className="px-4 py-2.5">Candidate</th>
                      <th className="px-4 py-2.5">Course</th>
                      <th className="px-4 py-2.5 text-right">Score</th>
                      <th className="px-4 py-2.5 text-right">%</th>
                      <th className="px-4 py-2.5">Outcome</th>
                      <th className="px-4 py-2.5">Mode</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {report.studentPerformance.map((sp) => (
                      <tr key={sp.attemptId}>
                        <td className="px-4 py-2.5 font-mono text-slate-800">{sp.matricNumber}</td>
                        <td className="px-4 py-2.5 font-medium text-slate-900">{sp.studentName}</td>
                        <td className="px-4 py-2.5 font-mono">{sp.courseCode}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums">
                          {sp.score}/{sp.maxScore}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums font-semibold">{sp.percentage}%</td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              sp.passed ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
                            }`}
                          >
                            {sp.passed ? 'Passed' : 'Failed'}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 uppercase text-[11px] text-slate-500">{sp.syncMode}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Incidents */}
          {report.incidents.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-3 bg-amber-50 border-b border-amber-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-700" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900">Recorded Examination Incident Log</h4>
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                {report.incidents.map((inc) => (
                  <div key={inc.id} className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-slate-900">{inc.studentName || inc.actor}</span>
                      {inc.matricNumber && <span className="font-mono text-slate-500 ml-1.5">({inc.matricNumber})</span>}
                      <span className="text-slate-600 ml-2">— {inc.details}</span>
                    </div>
                    <span className="text-[11px] text-slate-500 tabular-nums">
                      {new Date(inc.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
};
