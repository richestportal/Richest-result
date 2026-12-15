import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Check,
  CheckCircle2,
  ExternalLink,
  GitBranch,
  Lock,
  Play,
  RefreshCw,
  Search,
  ShieldCheck,
  Terminal,
  Wrench,
  X,
  XCircle
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import {
  HealthServiceStatus,
  IntegrationItemStatus,
  ModuleHealthState,
  RegressionTestResultItem,
  SystemErrorRecord,
  SystemHealthOverviewPayload
} from '../../types';

type Batch10Tab =
  | 'health'
  | 'performance'
  | 'errors'
  | 'integrations'
  | 'maintenance'
  | 'qa_review';

interface SystemHealthIntegrationsViewProps {
  embeddedInDarkHub?: boolean;
}

const BATCH_SUMMARY_ITEMS = [
  { batch: 'Batch 1', name: 'Super Admin Foundation & Session Auth', moduleKey: 'overview' },
  { batch: 'Batch 2', name: 'Admin & User Management Governance', moduleKey: 'admin_management' },
  { batch: 'Batch 3', name: 'Student, Roster & Academic Management', moduleKey: 'student_management' },
  { batch: 'Batch 4', name: 'CBT Examination Control & Question Bank', moduleKey: 'cbt_management' },
  { batch: 'Batch 5', name: 'Results, Grading & Approval Workflows', moduleKey: 'results_management' },
  { batch: 'Batch 6', name: 'Document Management & Template Studio', moduleKey: 'document_management' },
  { batch: 'Batch 7', name: 'System Settings, School Branding & Rollback', moduleKey: 'system_settings' },
  { batch: 'Batch 8', name: 'Database, Storage Buckets & Encrypted Backup', moduleKey: 'database_backup' },
  { batch: 'Batch 9', name: 'Security, 9x9 RBAC Matrix & Audit Control', moduleKey: 'security_audit_logs' },
  { batch: 'Batch 10', name: 'System Health, Integrations, Maintenance & QA', moduleKey: 'system_health' }
];

function formatDateTime(iso?: string | null): string {
  if (!iso) return 'Never';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

function formatShortTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatUptime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

function statusMeta(status: HealthServiceStatus | ModuleHealthState | string): {
  label: string;
  badgeClass: string;
  dotClass: string;
} {
  const norm = String(status || '').toLowerCase();
  if (norm === 'operational') {
    return {
      label: 'Operational',
      badgeClass: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
      dotClass: 'bg-emerald-600'
    };
  }
  if (norm === 'degraded') {
    return {
      label: 'Degraded',
      badgeClass: 'bg-amber-50 text-amber-800 border border-amber-200',
      dotClass: 'bg-amber-500'
    };
  }
  if (norm === 'maintenance') {
    return {
      label: 'Maintenance',
      badgeClass: 'bg-sky-50 text-sky-800 border border-sky-200',
      dotClass: 'bg-sky-600'
    };
  }
  if (norm === 'not_configured') {
    return {
      label: 'Not Configured',
      badgeClass: 'bg-slate-100 text-slate-700 border border-slate-200',
      dotClass: 'bg-slate-400'
    };
  }
  return {
    label: norm === 'critical' ? 'Critical' : 'Unavailable',
    badgeClass: 'bg-rose-50 text-rose-800 border border-rose-200',
    dotClass: 'bg-rose-600'
  };
}

function severityBadge(sev: 'low' | 'medium' | 'high' | 'critical'): string {
  if (sev === 'critical') return 'bg-rose-100 text-rose-800 border border-rose-200';
  if (sev === 'high') return 'bg-orange-100 text-orange-800 border border-orange-200';
  if (sev === 'medium') return 'bg-amber-100 text-amber-800 border border-amber-200';
  return 'bg-slate-100 text-slate-700 border border-slate-200';
}

export const SystemHealthIntegrationsView: React.FC<SystemHealthIntegrationsViewProps> = ({
  embeddedInDarkHub = false
}) => {
  const { token, handleSessionExpired } = useAuth();
  const [activeTab, setActiveTab] = useState<Batch10Tab>('health');
  const [data, setData] = useState<SystemHealthOverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [probing, setProbing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Error monitoring state
  const [errSearch, setErrSearch] = useState('');
  const [errStatusFilter, setErrStatusFilter] = useState<'all' | 'open' | 'investigating' | 'resolved'>('all');
  const [errSeverityFilter, setErrSeverityFilter] = useState<string>('all');
  const [selectedError, setSelectedError] = useState<SystemErrorRecord | null>(null);
  const [editAssignee, setEditAssignee] = useState('');
  const [editErrStatus, setEditErrStatus] = useState<'open' | 'investigating' | 'resolved'>('open');
  const [editAdminNotes, setEditAdminNotes] = useState('');
  const [savingError, setSavingError] = useState(false);

  // Integrations testing/toggling state
  const [testingIntegrationKey, setTestingIntegrationKey] = useState<string | null>(null);
  const [togglingIntegrationKey, setTogglingIntegrationKey] = useState<string | null>(null);

  // Maintenance management state
  const [maintAnnouncement, setMaintAnnouncement] = useState('');
  const [maintScheduledEnd, setMaintScheduledEnd] = useState('');
  const [maintReason, setMaintReason] = useState('');
  const [maintModalOpen, setMaintModalOpen] = useState(false);
  const [maintPendingAction, setMaintPendingAction] = useState<'enable' | 'disable'>('enable');
  const [confirmActiveExamSafe, setConfirmActiveExamSafe] = useState(false);
  const [savingMaint, setSavingMaint] = useState(false);

  // System notifications state
  const [notifCategoryFilter, setNotifCategoryFilter] = useState<string>('all');
  const [notifUnreadOnly, setNotifUnreadOnly] = useState(false);
  const [newNotifTitle, setNewNotifTitle] = useState('');
  const [newNotifCategory, setNewNotifCategory] = useState<'critical' | 'maintenance' | 'backup' | 'cbt_exam' | 'sync' | 'integration'>('maintenance');
  const [newNotifSeverity, setNewNotifSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [newNotifMessage, setNewNotifMessage] = useState('');
  const [sendingNotif, setSendingNotif] = useState(false);

  // 25-Point Regression Test Suite state
  const [runningTests, setRunningTests] = useState(false);
  const [testResults, setTestResults] = useState<RegressionTestResultItem[]>([]);
  const [testSummary, setTestSummary] = useState<{
    totalTests: number;
    passedCount: number;
    failedCount: number;
    warningCount: number;
    totalDurationMs: number;
  } | null>(null);

  const authHeaders = useMemo(
    () => (token ? { Authorization: `Bearer ${token}` } : undefined),
    [token]
  );

  const loadOverview = useCallback(
    async (forceProbe = false, manualRefresh = false) => {
      try {
        if (manualRefresh) setRefreshing(true);
        else setLoading(true);
        setErrorMsg(null);

        const res = await fetch(
          `/api/super-admin/system-health/overview${forceProbe ? '?force=true' : ''}`,
          {
            credentials: 'include',
            headers: authHeaders
          }
        );

        if (res.status === 401) {
          handleSessionExpired();
          return;
        }
        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          throw new Error(errJson.error || `Request failed with HTTP ${res.status}`);
        }
        const json: SystemHealthOverviewPayload = await res.json();
        setData(json);
        setMaintAnnouncement((prev) => prev || json.maintenance.announcement || '');
        setMaintScheduledEnd((prev) => prev || json.maintenance.scheduledEnd || '');
      } catch (err: any) {
        setErrorMsg(err?.message || 'Unable to load system health telemetry.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [authHeaders, handleSessionExpired]
  );

  useEffect(() => {
    loadOverview(false, false);
  }, [loadOverview]);

  const handleRunLiveProbe = async () => {
    try {
      setProbing(true);
      setFeedback(null);
      const res = await fetch('/api/super-admin/system-health/probe', {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || 'Live probe failed.');
      }
      await loadOverview(true, true);
      setFeedback({ type: 'success', text: 'Live health probe, performance snapshot, and GitHub Pages check completed.' });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to execute live probe.' });
    } finally {
      setProbing(false);
    }
  };

  const openErrorInvestigation = (rec: SystemErrorRecord) => {
    setSelectedError(rec);
    setEditAssignee(rec.assignedTo || '');
    setEditErrStatus(rec.status);
    setEditAdminNotes(rec.adminNotes || '');
  };

  const handleSaveErrorUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedError) return;
    try {
      setSavingError(true);
      const res = await fetch(`/api/super-admin/system-health/errors/${encodeURIComponent(selectedError.id)}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(authHeaders || {})
        },
        body: JSON.stringify({
          status: editErrStatus,
          assignedTo: editAssignee.trim(),
          adminNotes: editAdminNotes.trim()
        })
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Failed to update system error.');
      setSelectedError(null);
      setFeedback({ type: 'success', text: 'Error investigation details updated.' });
      await loadOverview(false, true);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Could not update error record.' });
    } finally {
      setSavingError(false);
    }
  };

  const handleQuickResolveError = async (id: string) => {
    try {
      setFeedback(null);
      const res = await fetch(`/api/super-admin/system-health/errors/${encodeURIComponent(id)}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(authHeaders || {})
        },
        body: JSON.stringify({ status: 'resolved' })
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || 'Failed to mark error as resolved.');
      }
      setFeedback({ type: 'success', text: 'System error marked as resolved.' });
      await loadOverview(false, true);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Error updating status.' });
    }
  };

  const handleTestIntegration = async (key: string) => {
    try {
      setTestingIntegrationKey(key);
      setFeedback(null);
      const res = await fetch(`/api/super-admin/system-health/integrations/${encodeURIComponent(key)}/test`, {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Integration test failed.');
      setData((prev) => (prev ? { ...prev, integrations: json.integrations || prev.integrations } : prev));
      setFeedback({
        type: json.result?.status === 'unavailable' ? 'error' : 'success',
        text: `${key}: ${json.result?.details || 'Connection probe finished.'}`
      });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Connection test failed.' });
    } finally {
      setTestingIntegrationKey(null);
    }
  };

  const handleToggleIntegration = async (item: IntegrationItemStatus) => {
    try {
      setTogglingIntegrationKey(item.key);
      setFeedback(null);
      const res = await fetch(`/api/super-admin/system-health/integrations/${encodeURIComponent(item.key)}/toggle`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(authHeaders || {})
        },
        body: JSON.stringify({ enabled: !item.enabled })
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Unable to change integration state.');
      setData((prev) => (prev ? { ...prev, integrations: json.integrations || prev.integrations } : prev));
      setFeedback({
        type: 'success',
        text: `${item.name} ${!item.enabled ? 'enabled' : 'disabled'} safely.`
      });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Integration toggle failed.' });
    } finally {
      setTogglingIntegrationKey(null);
    }
  };

  const openMaintenanceConfirm = (action: 'enable' | 'disable') => {
    if (action === 'enable' && maintAnnouncement.trim().length < 10) {
      setFeedback({
        type: 'error',
        text: 'Please provide a maintenance announcement of at least 10 characters before activating Maintenance Mode.'
      });
      return;
    }
    setMaintPendingAction(action);
    setConfirmActiveExamSafe(false);
    setMaintModalOpen(true);
  };

  const handleConfirmMaintenanceChange = async () => {
    try {
      setSavingMaint(true);
      setFeedback(null);
      const res = await fetch('/api/super-admin/system-health/maintenance', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(authHeaders || {})
        },
        body: JSON.stringify({
          active: maintPendingAction === 'enable',
          announcement: maintAnnouncement.trim(),
          scheduledEnd: maintScheduledEnd.trim(),
          reason: maintReason.trim(),
          confirmMaintenanceChange: true,
          confirmActiveExamSafe
        })
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || 'Failed to update Maintenance Mode.');
      }
      setMaintModalOpen(false);
      setFeedback({
        type: 'success',
        text:
          maintPendingAction === 'enable'
            ? 'Maintenance Mode enabled. Database security, authentication, and backups remain protected.'
            : 'Maintenance Mode disabled. Public portal access restored.'
      });
      await loadOverview(false, true);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Maintenance update failed.' });
    } finally {
      setSavingMaint(false);
    }
  };

  const handleMarkNotificationRead = async (id: string) => {
    try {
      const res = await fetch(`/api/super-admin/system-health/notifications/${encodeURIComponent(id)}/read`, {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setData((prev) =>
          prev
            ? {
                ...prev,
                notifications: {
                  ...prev.notifications,
                  unreadCount: json.unreadCount ?? prev.notifications.unreadCount,
                  items: json.items || prev.notifications.items
                }
              }
            : prev
        );
      }
    } catch {
      // silent non-blocking
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await fetch('/api/super-admin/system-health/notifications/read-all', {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setData((prev) =>
          prev
            ? {
                ...prev,
                notifications: {
                  ...prev.notifications,
                  unreadCount: 0,
                  items: json.items || prev.notifications.items
                }
              }
            : prev
        );
        setFeedback({ type: 'success', text: 'All system notifications marked as read.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Unable to mark notifications read.' });
    }
  };

  const handleCreateNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newNotifTitle.trim().length < 4 || newNotifMessage.trim().length < 6) {
      setFeedback({
        type: 'error',
        text: 'Please provide both a notification title (4+ chars) and message (6+ chars).'
      });
      return;
    }
    try {
      setSendingNotif(true);
      const res = await fetch('/api/super-admin/system-health/notifications', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(authHeaders || {})
        },
        body: JSON.stringify({
          title: newNotifTitle.trim(),
          category: newNotifCategory,
          severity: newNotifSeverity,
          message: newNotifMessage.trim()
        })
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Failed to publish notification.');
      setNewNotifTitle('');
      setNewNotifMessage('');
      setData((prev) =>
        prev
          ? {
              ...prev,
              notifications: {
                ...prev.notifications,
                unreadCount: json.unreadCount ?? prev.notifications.unreadCount,
                items: json.items || prev.notifications.items
              }
            }
          : prev
      );
      setFeedback({ type: 'success', text: 'System notification recorded in Super Admin Notification Centre.' });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Could not issue system notification.' });
    } finally {
      setSendingNotif(false);
    }
  };

  const handleRunRegressionSuite = async () => {
    try {
      setRunningTests(true);
      setFeedback(null);
      const res = await fetch('/api/super-admin/system-health/regression-tests', {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Regression suite execution failed.');
      setTestSummary(json.summary);
      setTestResults(json.results || []);
      setFeedback({
        type: json.summary?.failedCount > 0 ? 'error' : 'success',
        text: `25-Point QA Regression Suite complete: ${json.summary?.passedCount || 0} passed, ${json.summary?.warningCount || 0} warnings, ${json.summary?.failedCount || 0} failed.`
      });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Unable to run regression suite.' });
    } finally {
      setRunningTests(false);
    }
  };

  const filteredErrors = useMemo(() => {
    const list = data?.errors || [];
    const q = errSearch.trim().toLowerCase();
    return list.filter((item) => {
      if (errStatusFilter !== 'all' && item.status !== errStatusFilter) return false;
      if (errSeverityFilter !== 'all' && item.severity !== errSeverityFilter) return false;
      if (!q) return true;
      return (
        item.summary.toLowerCase().includes(q) ||
        item.module.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.details.toLowerCase().includes(q) ||
        (item.assignedTo || '').toLowerCase().includes(q)
      );
    });
  }, [data?.errors, errSearch, errStatusFilter, errSeverityFilter]);

  const filteredNotifications = useMemo(() => {
    const items = data?.notifications.items || [];
    return items.filter((n) => {
      if (notifCategoryFilter !== 'all' && n.category !== notifCategoryFilter) return false;
      if (notifUnreadOnly && n.isRead) return false;
      return true;
    });
  }, [data?.notifications.items, notifCategoryFilter, notifUnreadOnly]);

  const chartData = useMemo(() => {
    const hist = data?.performance.history || [];
    return hist.map((h) => ({
      ...h,
      timeLabel: formatShortTime(h.timestamp)
    }));
  }, [data?.performance.history]);

  const wrapperClass = embeddedInDarkHub
    ? 'bg-slate-50 text-slate-900 rounded-2xl p-4 sm:p-6 border border-slate-200 space-y-5'
    : 'space-y-5';

  if (loading && !data) {
    return (
      <div className={wrapperClass}>
        <div className="bg-white border border-slate-200 rounded-xl p-10 flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-6 h-6 text-emerald-700 animate-spin" />
          <p className="text-sm font-semibold text-slate-700">Running real-time system health diagnostics...</p>
        </div>
      </div>
    );
  }

  if (errorMsg && !data) {
    return (
      <div className={wrapperClass}>
        <div className="bg-white border border-rose-200 rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
            <XCircle className="w-5 h-5" />
            <span>Failed to load System Health Centre</span>
          </div>
          <p className="text-xs text-rose-700">{errorMsg}</p>
          <button
            type="button"
            onClick={() => loadOverview(true, true)}
            className="px-3.5 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer"
          >
            Retry Health Probes
          </button>
        </div>
      </div>
    );
  }

  const overallMeta = statusMeta(data?.overallStatus || 'Operational');
  const operationalProbesCount = (data?.probes || []).filter((p) => p.status === 'operational').length;
  const configuredProbesCount = (data?.probes || []).filter((p) => p.status !== 'not_configured').length;
  const operationalModulesCount = (data?.modules || []).filter((m) => m.status === 'Operational').length;
  const openErrorsCount = (data?.errors || []).filter((e) => e.status !== 'resolved').length;
  const unreadNotifsCount = data?.notifications.unreadCount || 0;

  const tabs: Array<{ key: Batch10Tab; label: string; badge?: number | string }> = [
    { key: 'health', label: 'Health & Modules' },
    { key: 'performance', label: 'Performance Telemetry' },
    { key: 'errors', label: 'Error Monitoring', badge: openErrorsCount > 0 ? openErrorsCount : undefined },
    { key: 'integrations', label: 'Integrations & Deployment' },
    { key: 'maintenance', label: 'Maintenance & Notifications', badge: unreadNotifsCount > 0 ? unreadNotifsCount : undefined },
    { key: 'qa_review', label: 'Final QA & Regression' }
  ];

  return (
    <div className={wrapperClass}>
      {/* Top Diagnostic Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              System Health, Integrations & Final QA
            </h2>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold ${overallMeta.badgeClass}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${overallMeta.dotClass}`} />
              {overallMeta.label}
            </span>
          </div>
          <p className="text-xs text-slate-600">
            Live backend telemetry, error tracking, service integrations, GitHub Pages deployment checks, maintenance controls, and 25-point regression QA.
          </p>
          <p className="text-[11px] text-slate-500 font-mono tabular-nums">
            Last check: {formatDateTime(data?.checkedAt)} · Last healthy check: {formatDateTime(data?.lastSuccessfulHealthCheck)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => loadOverview(true, true)}
            disabled={refreshing}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh Telemetry</span>
          </button>
          <button
            type="button"
            onClick={handleRunLiveProbe}
            disabled={probing}
            className="px-3.5 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>{probing ? 'Probing Services...' : 'Run Live Health Probe'}</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Configured Probes</p>
          <p className="text-xl font-bold text-slate-900 font-mono tabular-nums mt-1">
            {operationalProbesCount} / {configuredProbesCount}
          </p>
          <p className="text-xs text-slate-500 mt-1">Operational (excl. unconfigured)</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Module Health</p>
          <p className="text-xl font-bold text-slate-900 font-mono tabular-nums mt-1">
            {operationalModulesCount} / {(data?.modules || []).length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Core CPanel & school modules</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">API Avg / DB Latency</p>
          <p className="text-xl font-bold text-slate-900 font-mono tabular-nums mt-1">
            {data?.performance.apiAvgLatencyMs ?? 0}ms / {data?.performance.dbQueryLatencyMs ?? 0}ms
          </p>
          <p className="text-xs text-slate-500 mt-1">Measured from live server traffic</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Open Errors & Alerts</p>
          <p className="text-xl font-bold text-slate-900 font-mono tabular-nums mt-1">
            {openErrorsCount} errors · {unreadNotifsCount} unread
          </p>
          <p className="text-xs text-slate-500 mt-1">Sensitive values automatically scrubbed</p>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 rounded hover:bg-black/5 cursor-pointer shrink-0"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Sub-Navigation Tabs */}
      <div className="bg-white border border-slate-200 rounded-xl p-1.5 flex items-center gap-1 overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-2 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#062E22] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono tabular-nums ${
                    isActive ? 'bg-emerald-800 text-emerald-100' : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: SYSTEM HEALTH & 12 MODULE HEALTH MONITORING */}
      {activeTab === 'health' && data && (
        <div className="space-y-5">
          {/* Infrastructure Probes */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Live Infrastructure Health Probes</h3>
                <p className="text-xs text-slate-500">
                  Direct verification of application availability, database R/W health, auth, storage, CBT sync, and GitHub Pages. Unconfigured services are explicitly flagged.
                </p>
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                Uptime: {formatUptime(data.performance.uptimeSeconds)}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {data.probes.map((probe) => {
                const meta = statusMeta(probe.status);
                return (
                  <div
                    key={probe.key}
                    className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/40 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-900">{probe.label}</span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${meta.badgeClass}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
                          {meta.label}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 break-words">{probe.details}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[11px] font-mono tabular-nums text-slate-500 block">
                        {probe.latencyMs !== null ? `${probe.latencyMs}ms` : '—'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 12 Institutional Modules Health */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Module Health Monitoring (12 Core Modules)</h3>
              <p className="text-xs text-slate-500">
                Each module reports Operational only after verifying underlying collection integrity, storage directory access, and unresolved error counts.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {data.modules.map((mod) => {
                const meta = statusMeta(mod.status);
                return (
                  <div key={mod.key} className="border border-slate-200 rounded-lg p-3.5 space-y-2 bg-white">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">{mod.name}</span>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${meta.badgeClass}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
                        {meta.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{mod.details}</p>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-mono tabular-nums">
                      <span>Records: {mod.recordCount ?? '—'}</span>
                      <span>Errors: {mod.recentErrorCount} · {mod.latencyMs}ms</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SYSTEM PERFORMANCE MONITORING */}
      {activeTab === 'performance' && data && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <p className="text-[11px] font-semibold text-slate-500">API Avg / P95</p>
              <p className="text-base font-bold font-mono tabular-nums text-slate-900 mt-1">
                {data.performance.apiAvgLatencyMs} / {data.performance.apiP95LatencyMs}ms
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <p className="text-[11px] font-semibold text-slate-500">DB Query Probe</p>
              <p className="text-base font-bold font-mono tabular-nums text-slate-900 mt-1">
                {data.performance.dbQueryLatencyMs}ms
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <p className="text-[11px] font-semibold text-slate-500">Requests / Failed</p>
              <p className="text-base font-bold font-mono tabular-nums text-slate-900 mt-1">
                {data.performance.totalRequestsTracked} / {data.performance.failedApiRequests}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <p className="text-[11px] font-semibold text-slate-500">Auth / Storage / CBT Errs</p>
              <p className="text-base font-bold font-mono tabular-nums text-slate-900 mt-1">
                {data.performance.authenticationFailures} / {data.performance.storageErrors} / {data.performance.cbtSubmissionFailures}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <p className="text-[11px] font-semibold text-slate-500">Sync Queue (Pend/Fail)</p>
              <p className="text-base font-bold font-mono tabular-nums text-slate-900 mt-1">
                {data.performance.pendingSyncAttempts} / {data.performance.failedSyncAttempts}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <p className="text-[11px] font-semibold text-slate-500">Memory RSS / DB Size</p>
              <p className="text-base font-bold font-mono tabular-nums text-slate-900 mt-1">
                {data.performance.memoryRssMb}MB / {data.performance.databaseFileSizeKb}KB
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Latency Chart */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">API & Database Latency History (ms)</h3>
                  <p className="text-xs text-slate-500">Collected from actual server probes ({chartData.length} sample(s))</p>
                </div>
                <button
                  type="button"
                  onClick={handleRunLiveProbe}
                  disabled={probing}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Capture Sample
                </button>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="timeLabel" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip
                      contentStyle={{ fontSize: '12px', borderRadius: '8px', borderColor: '#cbd5e1' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="apiAvgMs"
                      name="API Avg (ms)"
                      stroke="#059669"
                      fill="#10b981"
                      fillOpacity={0.18}
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="dbProbeMs"
                      name="DB Probe (ms)"
                      stroke="#0284c7"
                      fill="#0ea5e9"
                      fillOpacity={0.14}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Memory & Errors Chart */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Heap Usage (MB) & Failed Requests</h3>
                <p className="text-xs text-slate-500">
                  Node.js Heap: {data.performance.memoryHeapUsedMb} / {data.performance.memoryHeapTotalMb} MB · 5xx Errors: {data.performance.serverErrors5xx}
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="timeLabel" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip
                      contentStyle={{ fontSize: '12px', borderRadius: '8px', borderColor: '#cbd5e1' }}
                    />
                    <Bar dataKey="heapUsedMb" name="Heap Used (MB)" fill="#064e3b" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="failedRequestsCount" name="Failed Requests" fill="#e11d48" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SYSTEM ERROR MONITORING CENTRE */}
      {activeTab === 'errors' && data && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Error Monitoring Centre</h3>
              <p className="text-xs text-slate-500">
                Scrubbed error events grouped by summary & module. Passwords, Bearer tokens, and secret keys are automatically redacted.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={errSearch}
                  onChange={(e) => setErrSearch(e.target.value)}
                  placeholder="Search module or summary..."
                  className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-700"
                />
              </div>
              <select
                value={errStatusFilter}
                onChange={(e) => setErrStatusFilter(e.target.value as any)}
                aria-label="Filter errors by status"
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-700"
              >
                <option value="all">All Statuses</option>
                <option value="open">Open</option>
                <option value="investigating">Investigating</option>
                <option value="resolved">Resolved</option>
              </select>
              <select
                value={errSeverityFilter}
                onChange={(e) => setErrSeverityFilter(e.target.value)}
                aria-label="Filter errors by severity"
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-700"
              >
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          {filteredErrors.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-800">No Matching System Errors Recorded</p>
              <p className="text-xs text-slate-500">
                Server API errors (5xx), storage faults, and runtime faults appear here automatically when detected.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                    <th className="py-2.5 px-3">Category / Severity</th>
                    <th className="py-2.5 px-3">Module & Summary</th>
                    <th className="py-2.5 px-3">Frequency & Last Seen</th>
                    <th className="py-2.5 px-3">Assignment & Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredErrors.map((errItem) => (
                    <tr key={errItem.id} className="hover:bg-slate-50/70 align-top">
                      <td className="py-3 px-3 space-y-1 whitespace-nowrap">
                        <span className="block font-mono font-semibold text-slate-800 uppercase">{errItem.category}</span>
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${severityBadge(errItem.severity)}`}>
                          {errItem.severity}
                        </span>
                      </td>
                      <td className="py-3 px-3 max-w-md space-y-1">
                        <p className="font-bold text-slate-900">{errItem.summary}</p>
                        <p className="text-slate-600 break-words">{errItem.details}</p>
                        <p className="text-[11px] text-slate-500">Module: {errItem.module}</p>
                        {errItem.adminNotes && (
                          <p className="text-[11px] text-emerald-800 bg-emerald-50 px-2 py-1 rounded border border-emerald-100">
                            Note: {errItem.adminNotes}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-mono tabular-nums text-slate-600">
                        <span className="font-bold text-slate-900">{errItem.frequency}x</span>
                        <span className="block text-[11px] text-slate-500">{formatDateTime(errItem.lastOccurredAt)}</span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap space-y-1">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold capitalize ${
                            errItem.status === 'resolved'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : errItem.status === 'investigating'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-rose-50 text-rose-800 border border-rose-200'
                          }`}
                        >
                          {errItem.status}
                        </span>
                        <p className="text-[11px] text-slate-600">
                          {errItem.assignedTo ? `Assigned: ${errItem.assignedTo}` : 'Unassigned'}
                        </p>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap space-x-1.5">
                        <button
                          type="button"
                          onClick={() => openErrorInvestigation(errItem)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                        >
                          Manage
                        </button>
                        {errItem.status !== 'resolved' && (
                          <button
                            type="button"
                            onClick={() => handleQuickResolveError(errItem.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold cursor-pointer"
                          >
                            Resolve
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: INTEGRATION MANAGEMENT & GITHUB PAGES DEPLOYMENT MONITORING */}
      {activeTab === 'integrations' && data && (
        <div className="space-y-5">
          {/* Deployment Monitoring Panel */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                  <GitBranch className="w-4 h-4 text-slate-700" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">GitHub Pages Deployment Monitoring</h3>
                  <p className="text-xs text-slate-500">
                    Repository: <span className="font-mono text-slate-700">{data.deployment.repository}</span> · Preserves existing static Pages architecture (zero paid hosting dependencies).
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={data.deployment.liveWebsiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>Open Live Site</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={handleRunLiveProbe}
                  disabled={probing}
                  className="px-3 py-1.5 rounded-lg bg-[#062E22] hover:bg-emerald-900 text-white text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-60"
                >
                  {probing ? 'Checking...' : 'Check Deployment'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/40 space-y-1">
                <p className="text-slate-500 font-semibold">Live Website Availability</p>
                <p className={`font-bold ${data.deployment.liveWebsiteAvailable ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {data.deployment.liveWebsiteAvailable
                    ? `Reachable (HTTP ${data.deployment.liveWebsiteHttpStatus})`
                    : 'Unverified / Offline from Sandbox'}
                </p>
                <p className="text-[11px] font-mono text-slate-500">
                  Latency: {data.deployment.liveWebsiteLatencyMs !== null ? `${data.deployment.liveWebsiteLatencyMs}ms` : '—'}
                </p>
              </div>

              <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/40 space-y-1">
                <p className="text-slate-500 font-semibold">Latest Deployment / Workflow</p>
                <p className="font-bold text-slate-900">{data.deployment.latestDeploymentStatus}</p>
                <p className="text-[11px] text-slate-500">
                  Date: {formatDateTime(data.deployment.latestDeploymentDate)}
                </p>
              </div>

              <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/40 space-y-1">
                <p className="text-slate-500 font-semibold">Latest Commit Reference</p>
                <p className="font-bold font-mono text-slate-900">{data.deployment.commitSha || 'Unavailable'}</p>
                <p className="text-[11px] text-slate-600 truncate" title={data.deployment.commitMessage || ''}>
                  {data.deployment.commitMessage || 'GitHub commit metadata unavailable'}
                </p>
              </div>

              <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/40 space-y-1">
                <p className="text-slate-500 font-semibold">Production Build (dist/)</p>
                <p className={`font-bold ${data.deployment.localBuildReady ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {data.deployment.localBuildReady ? 'Compiled & Ready' : 'Not Built Yet'}
                </p>
                <p className="text-[11px] text-slate-500">
                  {data.deployment.localBuildTimestamp ? formatDateTime(data.deployment.localBuildTimestamp) : 'Run npm run build'}
                </p>
              </div>
            </div>

            {data.deployment.errorDetails && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <span className="font-semibold">Deployment Probe Note:</span> {data.deployment.errorDetails}
              </div>
            )}
          </div>

          {/* Configured Services & Integrations Centre */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Integration Management Centre</h3>
              <p className="text-xs text-slate-500">
                Monitors configured institutional services and explicitly marks unconfigured providers (such as Supabase or SMS gateways) as Not Configured. Secret tokens are never transmitted to the frontend.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {data.integrations.map((item) => {
                const meta = statusMeta(item.status);
                const isTesting = testingIntegrationKey === item.key;
                const isToggling = togglingIntegrationKey === item.key;
                return (
                  <div key={item.key} className="border border-slate-200 rounded-lg p-4 space-y-3 bg-white">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-xs font-bold text-slate-900">{item.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {item.configured ? 'Configured' : 'Not Configured'} · {item.enabled ? 'Enabled' : 'Disabled'}
                          {item.latencyMs !== null ? ` · ${item.latencyMs}ms` : ''}
                        </p>
                      </div>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${meta.badgeClass}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
                        {meta.label}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700">{item.details}</p>

                    {item.errorDetails && (
                      <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5">
                        Status Note: {item.errorDetails}
                      </p>
                    )}

                    <p className="text-[11px] text-slate-500">
                      <span className="font-semibold text-slate-600">Troubleshooting:</span> {item.troubleshooting}
                    </p>

                    <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span className="font-mono">
                        Last OK: {formatDateTime(item.lastSuccessfulConnectionAt)}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleTestIntegration(item.key)}
                          disabled={isTesting}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer whitespace-nowrap disabled:opacity-60"
                        >
                          {isTesting ? 'Testing...' : 'Test Connection'}
                        </button>
                        {item.canToggle ? (
                          <button
                            type="button"
                            onClick={() => handleToggleIntegration(item)}
                            disabled={isToggling}
                            className={`px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                              item.enabled
                                ? 'bg-slate-800 hover:bg-slate-900 text-white'
                                : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                            }`}
                          >
                            {isToggling ? 'Saving...' : item.enabled ? 'Disable' : 'Enable'}
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                            <Lock className="w-3 h-3" /> Protected
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: MAINTENANCE MANAGEMENT & SYSTEM NOTIFICATIONS */}
      {activeTab === 'maintenance' && data && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left 5 cols: Maintenance Management Centre */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Maintenance Mode Centre</h3>
                  <p className="text-xs text-slate-500">
                    Controls public portal maintenance state with confirmation safeguards.
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 ${
                    data.maintenance.active
                      ? 'bg-sky-50 text-sky-800 border border-sky-200'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  {data.maintenance.active ? 'Maintenance Active' : 'Normal Operation'}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
                <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Protected Services Guarantee</span>
                </p>
                <p>
                  Enabling Maintenance Mode never disables database security rules, Super Admin authentication, or encrypted backup routines.
                </p>
                <p className="text-[11px] text-slate-500">
                  Authorized bypass: {data.maintenance.authorizedRoles.join(', ')} · Active CBT sessions now: {data.maintenance.activeExamsCount}
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Maintenance Announcement Message
                  </label>
                  <textarea
                    rows={3}
                    value={maintAnnouncement}
                    onChange={(e) => setMaintAnnouncement(e.target.value)}
                    placeholder="E.g. Portal undergoing scheduled database optimization. Services resume at 08:00 AM."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Scheduled End Window
                    </label>
                    <input
                      type="text"
                      value={maintScheduledEnd}
                      onChange={(e) => setMaintScheduledEnd(e.target.value)}
                      placeholder="e.g. 2026-12-16 06:00 WAT"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Internal Audit Reason
                    </label>
                    <input
                      type="text"
                      value={maintReason}
                      onChange={(e) => setMaintReason(e.target.value)}
                      placeholder="e.g. Pre-exam maintenance"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                    />
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-2">
                  {!data.maintenance.active ? (
                    <button
                      type="button"
                      onClick={() => openMaintenanceConfirm('enable')}
                      className="px-4 py-2 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      Enable Maintenance Mode...
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => openMaintenanceConfirm('enable')}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer"
                      >
                        Update Notice...
                      </button>
                      <button
                        type="button"
                        onClick={() => openMaintenanceConfirm('disable')}
                        className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                      >
                        Disable Maintenance Mode...
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Maintenance History */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Maintenance History</h3>
              {data.maintenance.history.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">No maintenance windows recorded yet.</p>
              ) : (
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {data.maintenance.history.map((mh) => (
                    <div key={mh.id} className="border border-slate-200 rounded-lg p-3 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold capitalize text-slate-900">{mh.action}</span>
                        <span className="text-[11px] font-mono text-slate-500">{formatDateTime(mh.startedAt)}</span>
                      </div>
                      <p className="text-slate-700">{mh.announcement}</p>
                      <p className="text-[11px] text-slate-500">
                        By {mh.performedBy} · Reason: {mh.reason}
                        {mh.endedAt ? ` · Ended: ${formatDateTime(mh.endedAt)}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right 7 cols: System Notifications Centre */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">System Notifications Centre</h3>
                  <p className="text-xs text-slate-500">
                    Critical alerts, maintenance broadcasts, backup status, and CBT sync events using configured channels only.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  disabled={data.notifications.unreadCount === 0}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  Mark All Read ({data.notifications.unreadCount})
                </button>
              </div>

              {/* Channel Configuration Status */}
              <div className="flex flex-wrap items-center gap-3 text-[11px] bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700">
                <span className="font-semibold text-slate-900">Active Channels:</span>
                <span>In-App Portal ({data.notifications.configuredChannels.inAppPortal ? 'Ready' : 'Off'})</span>
                <span>·</span>
                <span>Public Banner ({data.notifications.configuredChannels.publicBanner ? 'Ready' : 'Off'})</span>
                <span>·</span>
                <span>Custom SMTP ({data.notifications.configuredChannels.smtpConfigured ? 'Ready' : 'Not Configured'})</span>
                <span>·</span>
                <span>SMS ({data.notifications.configuredChannels.smsConfigured ? 'Ready' : 'Not Configured'})</span>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={notifCategoryFilter}
                  onChange={(e) => setNotifCategoryFilter(e.target.value)}
                  aria-label="Filter notifications by category"
                  className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-700"
                >
                  <option value="all">All Categories</option>
                  <option value="critical">Critical Alerts</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="backup">Backup Events</option>
                  <option value="cbt_exam">Examination Alerts</option>
                  <option value="sync">Sync Alerts</option>
                  <option value="integration">Integration Alerts</option>
                </select>
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer px-2">
                  <input
                    type="checkbox"
                    checked={notifUnreadOnly}
                    onChange={(e) => setNotifUnreadOnly(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>Unread only</span>
                </label>
              </div>

              {/* Notification Feed */}
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {filteredNotifications.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-8">No notifications match your current filter.</p>
                ) : (
                  filteredNotifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`border rounded-lg p-3 text-xs flex items-start justify-between gap-3 ${
                        notif.isRead ? 'border-slate-200 bg-white' : 'border-emerald-200 bg-emerald-50/40'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-900">{notif.title}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase ${severityBadge(notif.severity)}`}>
                            {notif.severity}
                          </span>
                          <span className="text-[11px] text-slate-500 font-mono">{notif.category}</span>
                        </div>
                        <p className="text-slate-700">{notif.message}</p>
                        <p className="text-[11px] text-slate-500">
                          {notif.sourceModule} · {formatDateTime(notif.timestamp)}
                        </p>
                      </div>
                      {!notif.isRead && (
                        <button
                          type="button"
                          onClick={() => handleMarkNotificationRead(notif.id)}
                          className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-semibold shrink-0 cursor-pointer"
                        >
                          Mark Read
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Issue New Internal System Notification */}
              <form onSubmit={handleCreateNotification} className="pt-3 border-t border-slate-200 space-y-3">
                <p className="text-xs font-bold text-slate-900">Record New Administrative Alert</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={newNotifTitle}
                    onChange={(e) => setNewNotifTitle(e.target.value)}
                    placeholder="Alert title"
                    className="sm:col-span-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                  />
                  <select
                    value={newNotifCategory}
                    onChange={(e) => setNewNotifCategory(e.target.value as any)}
                    aria-label="Notification category"
                    className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                  >
                    <option value="maintenance">Maintenance</option>
                    <option value="critical">Critical Alert</option>
                    <option value="backup">Backup Notice</option>
                    <option value="cbt_exam">CBT Exam Alert</option>
                    <option value="sync">Sync Alert</option>
                    <option value="integration">Integration Alert</option>
                  </select>
                  <select
                    value={newNotifSeverity}
                    onChange={(e) => setNewNotifSeverity(e.target.value as any)}
                    aria-label="Notification severity"
                    className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={newNotifMessage}
                    onChange={(e) => setNewNotifMessage(e.target.value)}
                    placeholder="Detailed message for Super Admin Operations log..."
                    className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                  />
                  <button
                    type="submit"
                    disabled={sendingNotif}
                    className="px-4 py-1.5 rounded-lg bg-[#062E22] hover:bg-emerald-900 text-white text-xs font-semibold whitespace-nowrap cursor-pointer disabled:opacity-60"
                  >
                    {sendingNotif ? 'Issuing...' : 'Issue Alert'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: FINAL QA & 25-POINT REGRESSION SUITE */}
      {activeTab === 'qa_review' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Complete 25-Point System Regression & QA Suite</h3>
                <p className="text-xs text-slate-500">
                  Non-destructive live verification covering authentication, isolation, student management, CBT delivery/sync, results, documents, database/storage/backups, RBAC, audit logs, responsiveness, and build artifacts.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRunRegressionSuite}
                disabled={runningTests}
                className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{runningTests ? 'Running 25 Checks...' : 'Run 25-Point QA Suite'}</span>
              </button>
            </div>

            {testSummary ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="border border-emerald-200 bg-emerald-50 rounded-lg p-3">
                    <p className="text-[11px] font-semibold text-emerald-800">Passed Checks</p>
                    <p className="text-lg font-bold font-mono text-emerald-900">{testSummary.passedCount} / {testSummary.totalTests}</p>
                  </div>
                  <div className="border border-amber-200 bg-amber-50 rounded-lg p-3">
                    <p className="text-[11px] font-semibold text-amber-800">Warnings</p>
                    <p className="text-lg font-bold font-mono text-amber-900">{testSummary.warningCount}</p>
                  </div>
                  <div className="border border-rose-200 bg-rose-50 rounded-lg p-3">
                    <p className="text-[11px] font-semibold text-rose-800">Failed Checks</p>
                    <p className="text-lg font-bold font-mono text-rose-900">{testSummary.failedCount}</p>
                  </div>
                  <div className="border border-slate-200 bg-slate-50 rounded-lg p-3">
                    <p className="text-[11px] font-semibold text-slate-600">Execution Time</p>
                    <p className="text-lg font-bold font-mono text-slate-900">{testSummary.totalDurationMs}ms</p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                        <th className="py-2 px-3">#</th>
                        <th className="py-2 px-3">Category</th>
                        <th className="py-2 px-3">Verification Area</th>
                        <th className="py-2 px-3">Result</th>
                        <th className="py-2 px-3">Details</th>
                        <th className="py-2 px-3 text-right">Duration</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {testResults.map((tr) => (
                        <tr key={tr.testId} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-3 font-mono text-slate-500">{tr.testId}</td>
                          <td className="py-2.5 px-3 font-semibold text-slate-700 whitespace-nowrap">{tr.category}</td>
                          <td className="py-2.5 px-3 font-bold text-slate-900">{tr.name}</td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold capitalize ${
                                tr.status === 'passed'
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : tr.status === 'warning'
                                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                              }`}
                            >
                              {tr.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">{tr.details}</td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-500 whitespace-nowrap">{tr.durationMs}ms</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center space-y-2 border border-dashed border-slate-200 rounded-lg">
                <Terminal className="w-7 h-7 text-slate-400 mx-auto" />
                <p className="text-xs font-semibold text-slate-700">Regression QA Suite Ready</p>
                <p className="text-xs text-slate-500">
                  Click "Run 25-Point QA Suite" above to execute live non-destructive checks across all 10 batches.
                </p>
              </div>
            )}
          </div>

          {/* 10-Batch Review Matrix */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Super Admin CPANEL — All 10 Batches Architecture Review</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BATCH_SUMMARY_ITEMS.map((item) => (
                <div
                  key={item.batch}
                  className="border border-slate-200 rounded-lg px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-emerald-800">{item.batch}</span>
                    <span className="text-slate-400 mx-1.5">·</span>
                    <span className="font-semibold text-slate-800">{item.name}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold shrink-0">
                    <Check className="w-3 h-3" /> Connected
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Error Investigation */}
      {selectedError && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Manage System Error Investigation</h4>
                <p className="text-xs text-slate-500 font-mono">{selectedError.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedError(null)}
                className="p-1 rounded hover:bg-slate-100 text-slate-500 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveErrorUpdate} className="space-y-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <p className="font-bold text-slate-900">{selectedError.summary}</p>
                <p className="text-slate-600">{selectedError.details}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Resolution Status</label>
                  <select
                    value={editErrStatus}
                    onChange={(e) => setEditErrStatus(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900"
                  >
                    <option value="open">Open</option>
                    <option value="investigating">Investigating</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Assign Investigator</label>
                  <input
                    type="text"
                    value={editAssignee}
                    onChange={(e) => setEditAssignee(e.target.value)}
                    placeholder="e.g. ICT Officer"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Administrator Notes</label>
                <textarea
                  rows={3}
                  value={editAdminNotes}
                  onChange={(e) => setEditAdminNotes(e.target.value)}
                  placeholder="Root cause, mitigation, or follow-up steps..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedError(null)}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingError}
                  className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-900 text-white font-semibold cursor-pointer disabled:opacity-60"
                >
                  {savingError ? 'Saving...' : 'Save Investigation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Maintenance Confirmation */}
      {maintModalOpen && data && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
                <Wrench className="w-4 h-4 shrink-0" />
                <span>
                  {maintPendingAction === 'enable'
                    ? 'Confirm Maintenance Mode Activation'
                    : 'Confirm Maintenance Mode Deactivation'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMaintModalOpen(false)}
                className="p-1 rounded hover:bg-slate-100 text-slate-500 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-slate-700 space-y-2">
              <p>
                {maintPendingAction === 'enable'
                  ? 'Activating Maintenance Mode displays your institutional maintenance notice on public portals while keeping Super Admin access, authentication, database security, and automated backups fully operational.'
                  : 'Disabling Maintenance Mode immediately restores normal public website, student, and staff portal access.'}
              </p>

              {maintPendingAction === 'enable' && data.maintenance.activeExamsCount > 0 && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 space-y-2">
                  <p className="font-bold">
                    Active CBT Examination Warning ({data.maintenance.activeExamsCount} live session(s))
                  </p>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={confirmActiveExamSafe}
                      onChange={(e) => setConfirmActiveExamSafe(e.target.checked)}
                      className="mt-0.5 rounded border-rose-400"
                    />
                    <span>I confirm this maintenance change is safe for ongoing CBT examination sessions.</span>
                  </label>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setMaintModalOpen(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmMaintenanceChange}
                disabled={
                  savingMaint ||
                  (maintPendingAction === 'enable' &&
                    data.maintenance.activeExamsCount > 0 &&
                    !confirmActiveExamSafe)
                }
                className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-900 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {savingMaint ? 'Applying...' : 'Confirm & Apply'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
