import React, { useState, useEffect, useCallback } from 'react';
import {
  Eye,
  PauseCircle,
  PlayCircle,
  Ban,
  AlertTriangle,
  RefreshCw,
  Clock,
  FileWarning,
  CheckCircle2,
  X,
  MessageSquarePlus
} from 'lucide-react';
import { CBTMonitoringPayload, CBTMonitoringSessionItem } from './types';

function formatSecs(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
}

const SESSION_BADGE: Record<string, string> = {
  in_progress: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  paused: 'bg-amber-50 text-amber-800 border-amber-200',
  disconnected: 'bg-orange-50 text-orange-800 border-orange-200',
  submitted: 'bg-slate-100 text-slate-700 border-slate-200',
  timed_out: 'bg-slate-100 text-slate-600 border-slate-200',
  terminated: 'bg-rose-50 text-rose-800 border-rose-200'
};

export const ExamMonitoringView: React.FC = () => {
  const [data, setData] = useState<CBTMonitoringPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [examFilter, setExamFilter] = useState('all');
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Inspect / Incident / Terminate modals
  const [inspectSession, setInspectSession] = useState<CBTMonitoringSessionItem | null>(null);
  const [incidentTarget, setIncidentTarget] = useState<CBTMonitoringSessionItem | null>(null);
  const [incidentNote, setIncidentNote] = useState('');
  const [incidentSeverity, setIncidentSeverity] = useState<'info' | 'warning' | 'critical'>('warning');
  const [submittingIncident, setSubmittingIncident] = useState(false);

  const [terminateTarget, setTerminateTarget] = useState<CBTMonitoringSessionItem | null>(null);
  const [terminateReason, setTerminateReason] = useState('');
  const [terminating, setTerminating] = useState(false);

  const loadMonitoring = useCallback(async () => {
    setError(null);
    try {
      const qs = examFilter !== 'all' ? `?examId=${encodeURIComponent(examFilter)}` : '';
      const res = await fetch(`/api/super-admin/cbt/monitoring${qs}`, { credentials: 'include' });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Failed to load live monitoring telemetry.');
      setData(payload);
    } catch (err: any) {
      setError(err?.message || 'Unable to connect to live monitoring endpoint.');
    } finally {
      setLoading(false);
    }
  }, [examFilter]);

  useEffect(() => {
    setLoading(true);
    loadMonitoring();
  }, [loadMonitoring]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = window.setInterval(() => {
      loadMonitoring();
    }, 10000);
    return () => window.clearInterval(id);
  }, [autoRefresh, loadMonitoring]);

  const handlePauseSession = async (sess: CBTMonitoringSessionItem) => {
    setError(null);
    try {
      const res = await fetch(`/api/super-admin/cbt/monitoring/sessions/${sess.id}/pause`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ reason: 'Paused from Live Examination Monitoring console' })
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Unable to pause session.');
      setNotice(`Paused session for ${sess.studentName} (${sess.matricNumber}).`);
      loadMonitoring();
    } catch (err: any) {
      setError(err?.message || 'Pause failed.');
    }
  };

  const handleResumeSession = async (sess: CBTMonitoringSessionItem) => {
    setError(null);
    try {
      const res = await fetch(`/api/super-admin/cbt/monitoring/sessions/${sess.id}/resume`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Unable to resume session.');
      setNotice(`Resumed session for ${sess.studentName} (${sess.matricNumber}) with pause time restored.`);
      loadMonitoring();
    } catch (err: any) {
      setError(err?.message || 'Resume failed.');
    }
  };

  const handleRecordIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidentTarget) return;
    setSubmittingIncident(true);
    setError(null);
    try {
      const res = await fetch(`/api/super-admin/cbt/monitoring/sessions/${incidentTarget.id}/incident`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ note: incidentNote, severity: incidentSeverity })
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Failed to record incident note.');
      setIncidentTarget(null);
      setIncidentNote('');
      setNotice(`Incident note recorded for ${incidentTarget.matricNumber}.`);
      loadMonitoring();
    } catch (err: any) {
      setError(err?.message || 'Unable to save incident note.');
    } finally {
      setSubmittingIncident(false);
    }
  };

  const handleTerminateSession = async () => {
    if (!terminateTarget) return;
    setTerminating(true);
    setError(null);
    try {
      const res = await fetch(`/api/super-admin/cbt/monitoring/sessions/${terminateTarget.id}/terminate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ reason: terminateReason, confirmed: true })
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Termination failed.');
      setTerminateTarget(null);
      setTerminateReason('');
      setNotice(`Session terminated for ${terminateTarget.studentName} (${terminateTarget.matricNumber}).`);
      loadMonitoring();
    } catch (err: any) {
      setError(err?.message || 'Unable to terminate session.');
    } finally {
      setTerminating(false);
    }
  };

  const uniqueExams = Array.from(
    new Map(
      [
        ...(data?.activeExams || []).map((e) => [e.id, { id: e.id, label: `${e.courseCode} — ${e.title}` }] as const),
        ...(data?.sessions || []).map((s) => [s.examId, { id: s.examId, label: `${s.courseCode} — ${s.examTitle}` }] as const)
      ]
    ).values()
  );

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Live Examination Monitoring</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time candidate session oversight, invigilator pause/resume/terminate controls, and incident telemetry.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={examFilter}
            onChange={(e) => setExamFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
          >
            <option value="all">All Examinations</option>
            {uniqueExams.map((ex) => (
              <option key={ex.id} value={ex.id}>{ex.label}</option>
            ))}
          </select>

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="accent-emerald-700"
            />
            Auto-refresh (10s)
          </label>

          <button
            type="button"
            onClick={loadMonitoring}
            className="px-3 py-1.5 rounded-lg bg-[#062E22] hover:bg-emerald-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
      </div>

      {notice && (
        <div className="px-4 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-center justify-between">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700" /> {notice}
          </span>
          <button type="button" onClick={() => setNotice(null)} className="cursor-pointer"><X className="w-3.5 h-3.5" /></button>
        </div>
      )}
      {error && (
        <div className="px-4 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">{error}</div>
      )}

      {/* Real Summary KPI Row */}
      {data && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <p className="text-[11px] text-slate-500">Active Exams</p>
            <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">{data.summary.activeExaminationsCount}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <p className="text-[11px] text-slate-500">Writing Now</p>
            <p className="text-xl font-bold text-emerald-800 tabular-nums mt-0.5">{data.summary.studentsInProgressCount}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <p className="text-[11px] text-slate-500">Paused / Disconnected</p>
            <p className="text-xl font-bold text-amber-700 tabular-nums mt-0.5">
              {data.summary.pausedSessionsCount} / {data.summary.disconnectedSessionsCount}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <p className="text-[11px] text-slate-500">Pending Submissions</p>
            <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">{data.summary.pendingSubmissionsCount}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <p className="text-[11px] text-slate-500">Submitted</p>
            <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">{data.summary.submittedCount}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <p className="text-[11px] text-slate-500">Suspicious Alerts</p>
            <p className="text-xl font-bold text-rose-700 tabular-nums mt-0.5">{data.summary.suspiciousAlertsCount}</p>
          </div>
        </div>
      )}

      {/* Candidate Sessions Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Active & Recorded Candidate Examination Sessions
          </h3>
          {data && (
            <span className="text-[11px] text-slate-500 tabular-nums">
              Checked: {new Date(data.checkedAt).toLocaleTimeString()}
            </span>
          )}
        </div>

        {loading && !data ? (
          <div className="p-10 text-center text-xs text-slate-500">Loading real-time candidate sessions...</div>
        ) : !data || data.sessions.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-800">No Active CBT Sessions Running</p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Real candidate sessions will appear here immediately when students start a scheduled examination. No synthetic telemetry is displayed.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500 bg-slate-50/50">
                <tr>
                  <th className="px-4 py-2.5">Candidate</th>
                  <th className="px-4 py-2.5">Examination</th>
                  <th className="px-4 py-2.5">Progress</th>
                  <th className="px-4 py-2.5">Remaining</th>
                  <th className="px-4 py-2.5">Alerts</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Invigilator Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.sessions.map((sess) => (
                  <tr key={sess.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{sess.studentName}</p>
                      <p className="font-mono text-[11px] text-slate-500">{sess.matricNumber}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono font-semibold text-emerald-800">{sess.courseCode}</span>
                      <p className="text-[11px] text-slate-600 truncate max-w-[200px]">{sess.examTitle}</p>
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <span className="font-semibold text-slate-900">
                        {sess.answeredCount} / {sess.totalQuestions}
                      </span>
                      <div className="w-24 h-1.5 bg-slate-200 rounded-full mt-1 overflow-hidden">
                        <div
                          className="h-full bg-emerald-700"
                          style={{ width: `${Math.min(100, sess.progressPercent)}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {formatSecs(sess.remainingSeconds)}
                      </span>
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {sess.suspiciousCount > 0 || sess.tabSwitchCount > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
                          <AlertTriangle className="w-3 h-3" /> {sess.tabSwitchCount} switches / {sess.suspiciousCount} flags
                        </span>
                      ) : (
                        <span className="text-slate-400">Clear</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${SESSION_BADGE[sess.status] || SESSION_BADGE.in_progress}`}>
                        {sess.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setInspectSession(sess)}
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                          title="Inspect Session Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {(sess.status === 'in_progress' || sess.status === 'disconnected') && (
                          <button
                            type="button"
                            onClick={() => handlePauseSession(sess)}
                            className="p-1.5 rounded-lg text-amber-700 hover:bg-amber-50 cursor-pointer"
                            title="Pause Candidate Session"
                          >
                            <PauseCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {sess.status === 'paused' && (
                          <button
                            type="button"
                            onClick={() => handleResumeSession(sess)}
                            className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                            title="Resume Candidate Session"
                          >
                            <PlayCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setIncidentNote('');
                            setIncidentSeverity('warning');
                            setIncidentTarget(sess);
                          }}
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                          title="Record Incident Note"
                        >
                          <MessageSquarePlus className="w-3.5 h-3.5" />
                        </button>
                        {sess.status !== 'submitted' && sess.status !== 'terminated' && sess.status !== 'timed_out' && (
                          <button
                            type="button"
                            onClick={() => {
                              setTerminateReason('');
                              setTerminateTarget(sess);
                            }}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="Terminate Session"
                          >
                            <Ban className="w-3.5 h-3.5" />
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

      {/* Suspicious Activity Alerts & Real Event History */}
      {data && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
              <FileWarning className="w-4 h-4 text-amber-700" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Suspicious Activity Alerts ({data.suspiciousAlerts.length})
              </h4>
            </div>
            {data.suspiciousAlerts.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">No suspicious activity alerts recorded.</div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto text-xs">
                {data.suspiciousAlerts.map((ev) => (
                  <div key={ev.id} className="p-3 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        {ev.studentName || ev.actor} {ev.matricNumber ? `(${ev.matricNumber})` : ''}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                        ev.severity === 'critical' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {ev.severity}
                      </span>
                    </div>
                    <p className="text-slate-600">{ev.details}</p>
                    <p className="text-[11px] text-slate-400 tabular-nums">{new Date(ev.timestamp).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Examination Event History ({data.events.length})
              </h4>
            </div>
            {data.events.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">No examination events logged yet.</div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto text-xs">
                {data.events.map((ev) => (
                  <div key={ev.id} className="p-3 flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">{ev.eventType.replace('_', ' ').toUpperCase()}</p>
                      <p className="text-slate-600 mt-0.5">{ev.details}</p>
                    </div>
                    <span className="text-[11px] text-slate-400 whitespace-nowrap tabular-nums">
                      {new Date(ev.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Inspect Session Modal */}
      {inspectSession && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h4 className="text-base font-bold text-slate-900">{inspectSession.studentName}</h4>
                <p className="text-xs font-mono text-slate-500">{inspectSession.matricNumber} • {inspectSession.courseCode}</p>
              </div>
              <button type="button" onClick={() => setInspectSession(null)} className="text-slate-500 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200 tabular-nums">
              <div><strong>Status:</strong> {inspectSession.status}</div>
              <div><strong>Progress:</strong> {inspectSession.answeredCount}/{inspectSession.totalQuestions} ({inspectSession.progressPercent}%)</div>
              <div><strong>Remaining:</strong> {formatSecs(inspectSession.remainingSeconds)}</div>
              <div><strong>Tab Switches:</strong> {inspectSession.tabSwitchCount}</div>
              <div><strong>Started:</strong> {new Date(inspectSession.startedAt).toLocaleTimeString()}</div>
              <div><strong>Heartbeat:</strong> {new Date(inspectSession.lastHeartbeatAt).toLocaleTimeString()}</div>
            </div>
            <div className="space-y-2">
              <h5 className="text-xs font-bold text-slate-800 uppercase">Incident Notes</h5>
              {inspectSession.incidentNotes.length === 0 ? (
                <p className="text-xs text-slate-500">No incident notes recorded on this session.</p>
              ) : (
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {inspectSession.incidentNotes.map((n) => (
                    <div key={n.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                      <p className="text-slate-900">{n.note}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{n.actor} • {new Date(n.timestamp).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Incident Note Modal */}
      {incidentTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4">
          <form onSubmit={handleRecordIncident} className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-5 space-y-4 shadow-xl">
            <h4 className="text-base font-bold text-slate-900">Record Examination Incident Note</h4>
            <p className="text-xs text-slate-600">
              Candidate: <strong>{incidentTarget.studentName}</strong> ({incidentTarget.matricNumber})
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Severity</label>
              <select value={incidentSeverity} onChange={(e) => setIncidentSeverity(e.target.value as 'info' | 'warning' | 'critical')} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white">
                <option value="info">Observation (Info)</option>
                <option value="warning">Warning (Flag Suspicious)</option>
                <option value="critical">Critical Malpractice Flag</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Incident Details</label>
              <textarea
                rows={3}
                value={incidentNote}
                onChange={(e) => setIncidentNote(e.target.value)}
                required
                placeholder="Describe observed irregularity or invigilation note..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setIncidentTarget(null)} className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer">
                Cancel
              </button>
              <button type="submit" disabled={submittingIncident} className="px-4 py-2 rounded-lg bg-[#062E22] text-white text-xs font-semibold cursor-pointer">
                {submittingIncident ? 'Saving...' : 'Record Note'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Terminate Session Confirmation Modal */}
      {terminateTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-5 space-y-4 shadow-xl">
            <h4 className="text-base font-bold text-slate-900">Confirm Session Termination</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Terminating <strong>{terminateTarget.studentName}</strong> ({terminateTarget.matricNumber}) immediately locks their session and marks the attempt as terminated in audit logs.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Termination Reason (minimum 4 characters)</label>
              <textarea
                rows={3}
                value={terminateReason}
                onChange={(e) => setTerminateReason(e.target.value)}
                placeholder="e.g., Confirmed unauthorized material after warning"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setTerminateTarget(null)} className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer">
                Cancel
              </button>
              <button
                type="button"
                disabled={terminating || terminateReason.trim().length < 4}
                onClick={handleTerminateSession}
                className="px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                {terminating ? 'Terminating...' : 'Confirm Termination'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
