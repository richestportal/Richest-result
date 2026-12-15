import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  KeyRound,
  Lock,
  Unlock,
  Activity,
  History,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Search,
  Sliders,
  Play,
  X,
  UserCheck,
  UserX,
  Server,
  Download,
  Bell,
  Laptop,
  LogOut,
  Eye,
  RotateCcw
} from 'lucide-react';
import { useAuth } from '../../../../context/AuthContext';
import { RolePermissionManager } from '../../../super-admin/RolePermissionManager';
import { PermissionCategoryMeta, RoleDefinitionRecord } from '../../../super-admin/types';
import {
  SecurityOverviewTelemetry,
  ActiveSessionRecord,
  AccountRiskRecord,
  SecurityPolicyConfig,
  SecurityTestSuiteResult,
  AuditLog,
  PermissionAction,
  UserSecurityHistoryItem
} from '../../../../types';

type SecurityTabKey =
  | 'security_dash'
  | 'rbac_matrix'
  | 'sessions'
  | 'risk_accounts'
  | 'audit_trail'
  | 'security_policy'
  | 'test_suite';

type RiskFilterKey = 'all' | 'suspended' | 'locked' | 'inactive' | 'high_risk';

export const SecurityAuditCentreView: React.FC<{ initialTab?: SecurityTabKey }> = ({
  initialTab = 'security_dash'
}) => {
  const { token, handleSessionExpired } = useAuth();
  const [activeTab, setActiveTab] = useState<SecurityTabKey>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const [telemetry, setTelemetry] = useState<SecurityOverviewTelemetry | null>(null);
  const [sessions, setSessions] = useState<ActiveSessionRecord[]>([]);
  const [riskAccounts, setRiskAccounts] = useState<AccountRiskRecord[]>([]);
  const [policy, setPolicy] = useState<SecurityPolicyConfig | null>(null);

  // RBAC state
  const [rbacRoles, setRbacRoles] = useState<RoleDefinitionRecord[]>([]);
  const [rbacCategories, setRbacCategories] = useState<PermissionCategoryMeta[]>([]);
  const [rbacActions, setRbacActions] = useState<PermissionAction[]>([]);

  // Audit logs dedicated query state
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [auditModules, setAuditModules] = useState<string[]>([]);
  const [auditSearch, setAuditSearch] = useState('');
  const [auditModuleFilter, setAuditModuleFilter] = useState('ALL');
  const [auditResultFilter, setAuditResultFilter] = useState('ALL');
  const [loadingAudit, setLoadingAudit] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Search & Filter state
  const [sessionSearch, setSessionSearch] = useState('');
  const [riskSearch, setRiskSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<RiskFilterKey>('all');

  // Test suite state
  const [testing, setTesting] = useState(false);
  const [testResults, setTestResults] = useState<SecurityTestSuiteResult[]>([]);
  const [testSummary, setTestSummary] = useState<{
    totalTests: number;
    passedCount: number;
    failedCount: number;
    warningCount: number;
    totalDurationMs: number;
  } | null>(null);

  // Modals state
  const [revokeConfirm, setRevokeConfirm] = useState<
    | { mode: 'single'; sessionRef: string; label: string }
    | { mode: 'all_user'; userId: string; label: string }
    | null
  >(null);
  const [suspendModalAccount, setSuspendModalAccount] = useState<AccountRiskRecord | null>(null);
  const [suspendReason, setSuspendReason] = useState('');
  const [historyModal, setHistoryModal] = useState<{
    account: { fullName: string; email: string; role: string };
    history: UserSecurityHistoryItem[];
  } | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [confirmPolicyModalOpen, setConfirmPolicyModalOpen] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);

  const authHeaders = useMemo(
    () => (token ? { Authorization: `Bearer ${token}` } : undefined),
    [token]
  );

  const fetchAuditLogs = useCallback(async () => {
    try {
      setLoadingAudit(true);
      const params = new URLSearchParams({
        module: auditModuleFilter,
        result: auditResultFilter,
        search: auditSearch.trim(),
        limit: '250'
      });
      const res = await fetch(`/api/super-admin/security/audit-logs?${params.toString()}`, {
        credentials: 'include',
        headers: authHeaders
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (res.ok) {
        const json = await res.json();
        setAuditLogs(json.logs || []);
        setAuditModules(json.modules || []);
      }
    } catch (err) {
      console.error('Error querying security audit logs:', err);
    } finally {
      setLoadingAudit(false);
    }
  }, [authHeaders, auditModuleFilter, auditResultFilter, auditSearch, handleSessionExpired]);

  const fetchSecurityData = useCallback(
    async (isManual = false) => {
      try {
        if (isManual) setRefreshing(true);
        else setLoading(true);

        const [resTel, resSess, resRisk, resRoles] = await Promise.all([
          fetch('/api/super-admin/security/overview', { credentials: 'include', headers: authHeaders }),
          fetch('/api/super-admin/security/sessions', { credentials: 'include', headers: authHeaders }),
          fetch('/api/super-admin/security/risk-accounts', { credentials: 'include', headers: authHeaders }),
          fetch('/api/super-admin/roles', { credentials: 'include', headers: authHeaders })
        ]);

        if (
          resTel.status === 401 ||
          resSess.status === 401 ||
          resRisk.status === 401 ||
          resRoles.status === 401
        ) {
          handleSessionExpired();
          return;
        }

        if (resTel.ok) {
          const telJson = await resTel.json();
          setTelemetry(telJson);
          if (telJson.policyConfig) setPolicy(telJson.policyConfig);
          if (Array.isArray(telJson.recentAuditLogs) && auditLogs.length === 0) {
            setAuditLogs(telJson.recentAuditLogs);
          }
        }
        if (resSess.ok) {
          const sessJson = await resSess.json();
          setSessions(sessJson.sessions || []);
        }
        if (resRisk.ok) {
          const riskJson = await resRisk.json();
          setRiskAccounts(riskJson.riskAccounts || []);
        }
        if (resRoles.ok) {
          const rolesJson = await resRoles.json();
          setRbacRoles(rolesJson.roles || []);
          setRbacCategories(rolesJson.categories || []);
          setRbacActions(rolesJson.actions || []);
        }
        setError(null);
      } catch (err: any) {
        console.error('Error fetching security telemetry:', err);
        setError(err.message || 'Connection failure loading security data.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [authHeaders, handleSessionExpired, auditLogs.length]
  );

  useEffect(() => {
    fetchSecurityData(false);
  }, [fetchSecurityData]);

  useEffect(() => {
    if (activeTab === 'audit_trail') {
      fetchAuditLogs();
    }
  }, [activeTab, fetchAuditLogs]);

  const handleAlertStatusUpdate = async (alertId: string, status: 'acknowledged' | 'resolved') => {
    try {
      setActionBusy(true);
      const res = await fetch(`/api/super-admin/security/alerts/${alertId}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(authHeaders || {})
        },
        body: JSON.stringify({ status })
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json();
      if (res.ok) {
        setNotice({ type: 'success', text: `Security alert marked as ${status}.` });
        await fetchSecurityData(true);
      } else {
        setNotice({ type: 'error', text: json.error || 'Unable to update alert status.' });
      }
    } catch (e: any) {
      setNotice({ type: 'error', text: e.message || 'Network error.' });
    } finally {
      setActionBusy(false);
    }
  };

  const handleSaveRolePermissions = async (
    role: string,
    permissions: string[]
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/super-admin/roles/${role}/permissions`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(authHeaders || {})
        },
        body: JSON.stringify({ permissions })
      });
      if (res.status === 401) {
        handleSessionExpired();
        return { ok: false, error: 'Session expired.' };
      }
      const json = await res.json();
      if (res.ok) {
        setNotice({
          type: 'success',
          text: `Updated backend permission matrix for role "${role}".`
        });
        await fetchSecurityData(true);
        return { ok: true };
      }
      return { ok: false, error: json.error || 'Failed to update role permissions.' };
    } catch (e: any) {
      return { ok: false, error: e.message || 'Network failure.' };
    }
  };

  const executeRevokeConfirm = async () => {
    if (!revokeConfirm) return;
    try {
      setActionBusy(true);
      const res =
        revokeConfirm.mode === 'single'
          ? await fetch(`/api/super-admin/sessions/${revokeConfirm.sessionRef}`, {
              method: 'DELETE',
              credentials: 'include',
              headers: authHeaders
            })
          : await fetch(`/api/super-admin/security/sessions/revoke-user/${revokeConfirm.userId}`, {
              method: 'POST',
              credentials: 'include',
              headers: authHeaders
            });

      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json();
      if (res.ok) {
        setNotice({
          type: 'success',
          text:
            json.message ||
            (revokeConfirm.mode === 'single'
              ? 'Active session successfully terminated.'
              : 'All user sessions revoked.')
        });
        setRevokeConfirm(null);
        await fetchSecurityData(true);
      } else {
        setNotice({ type: 'error', text: json.error || 'Failed to revoke session(s).' });
      }
    } catch (e: any) {
      setNotice({ type: 'error', text: e.message || 'Network error.' });
    } finally {
      setActionBusy(false);
    }
  };

  const handleRiskAccountAction = async (
    account: AccountRiskRecord,
    action: 'reactivate' | 'unlock' | 'force-reset'
  ) => {
    try {
      setActionBusy(true);
      const res = await fetch(`/api/super-admin/security/risk-accounts/${account.userId}/${action}`, {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json();
      if (res.ok) {
        setNotice({ type: 'success', text: json.message || 'Account security update applied.' });
        await fetchSecurityData(true);
      } else {
        setNotice({ type: 'error', text: json.error || 'Failed to execute account action.' });
      }
    } catch (e: any) {
      setNotice({ type: 'error', text: e.message || 'Network error.' });
    } finally {
      setActionBusy(false);
    }
  };

  const handleConfirmSuspend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!suspendModalAccount) return;
    try {
      setActionBusy(true);
      const res = await fetch(
        `/api/super-admin/security/risk-accounts/${suspendModalAccount.userId}/suspend`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            ...(authHeaders || {})
          },
          body: JSON.stringify({ reason: suspendReason.trim() })
        }
      );
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json();
      if (res.ok) {
        setNotice({ type: 'success', text: json.message || 'Account suspended and sessions terminated.' });
        setSuspendModalAccount(null);
        setSuspendReason('');
        await fetchSecurityData(true);
      } else {
        setNotice({ type: 'error', text: json.error || 'Failed to suspend account.' });
      }
    } catch (e: any) {
      setNotice({ type: 'error', text: e.message || 'Network error.' });
    } finally {
      setActionBusy(false);
    }
  };

  const handleOpenHistory = async (account: AccountRiskRecord) => {
    try {
      setHistoryLoading(true);
      setHistoryModal({
        account: { fullName: account.fullName, email: account.email, role: account.role },
        history: []
      });
      const res = await fetch(`/api/super-admin/security/risk-accounts/${account.userId}/history`, {
        credentials: 'include',
        headers: authHeaders
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (res.ok) {
        const json = await res.json();
        setHistoryModal({
          account: {
            fullName: json.account?.fullName || account.fullName,
            email: json.account?.email || account.email,
            role: json.account?.role || account.role
          },
          history: json.history || []
        });
      }
    } catch (e: any) {
      setNotice({ type: 'error', text: e.message || 'Unable to load account history.' });
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleExportAuditLogs = async (format: 'csv' | 'json') => {
    try {
      setRefreshing(true);
      const res = await fetch(`/api/super-admin/security/audit-logs/export?format=${format}`, {
        credentials: 'include',
        headers: authHeaders
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setNotice({ type: 'error', text: err.error || 'Failed to export audit logs.' });
        return;
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rigchest_security_audit_${new Date().toISOString().slice(0, 10)}.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setNotice({ type: 'success', text: `Security audit logs exported as ${format.toUpperCase()}.` });
      await fetchAuditLogs();
    } catch (e: any) {
      setNotice({ type: 'error', text: e.message || 'Export failed.' });
    } finally {
      setRefreshing(false);
    }
  };

  const executeSavePolicy = async () => {
    if (!policy) return;
    try {
      setActionBusy(true);
      const res = await fetch('/api/super-admin/security/policy', {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(authHeaders || {})
        },
        body: JSON.stringify({ ...policy, confirmSensitiveChange: true })
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json();
      if (res.ok) {
        setPolicy(json.policyConfig);
        setConfirmPolicyModalOpen(false);
        setNotice({
          type: 'success',
          text: 'Global security policy updated, audited, and active across sessions.'
        });
        await fetchSecurityData(true);
      } else {
        setNotice({ type: 'error', text: json.error || 'Failed to update security policy.' });
      }
    } catch (e: any) {
      setNotice({ type: 'error', text: e.message || 'Network error.' });
    } finally {
      setActionBusy(false);
    }
  };

  const handleRunSecurityTests = async () => {
    try {
      setTesting(true);
      setTestResults([]);
      const res = await fetch('/api/super-admin/security/run-tests', {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json();
      if (res.ok) {
        setTestResults(json.results || []);
        setTestSummary(json.summary || null);
        setNotice({
          type: json.summary?.failedCount > 0 ? 'error' : 'success',
          text: `12-point security verification finished: ${json.summary?.passedCount || 0} passed, ${json.summary?.warningCount || 0} warning(s), ${json.summary?.failedCount || 0} failed.`
        });
        await fetchSecurityData(true);
      } else {
        setNotice({ type: 'error', text: json.error || 'Failed to run security test suite.' });
      }
    } catch (e: any) {
      setNotice({ type: 'error', text: e.message || 'Network error.' });
    } finally {
      setTesting(false);
    }
  };

  const filteredSessions = useMemo(() => {
    const q = sessionSearch.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.ipAddress.toLowerCase().includes(q) ||
        (s.browser || '').toLowerCase().includes(q) ||
        (s.os || '').toLowerCase().includes(q)
    );
  }, [sessions, sessionSearch]);

  const filteredRiskAccounts = useMemo(() => {
    const q = riskSearch.trim().toLowerCase();
    return riskAccounts.filter((r) => {
      if (riskFilter === 'suspended' && r.accountStatus !== 'suspended') return false;
      if (riskFilter === 'locked' && !r.isLocked) return false;
      if (riskFilter === 'inactive' && !r.isInactive) return false;
      if (riskFilter === 'high_risk' && r.riskLevel !== 'high' && r.riskLevel !== 'critical') return false;
      if (!q) return true;
      return (
        r.fullName.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.role.toLowerCase().includes(q) ||
        r.riskLevel.toLowerCase().includes(q)
      );
    });
  }, [riskAccounts, riskSearch, riskFilter]);

  if (loading) {
    return (
      <div className="p-12 text-center flex flex-col items-center justify-center space-y-4">
        <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin" />
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
          Loading Security, Audit &amp; Access Control Telemetry...
        </p>
      </div>
    );
  }

  const overallStatus = telemetry?.overallStatus || 'SECURE';
  const channels = telemetry?.configuredNotificationChannels;

  return (
    <div className="space-y-6">
      {/* Header & Real Posture Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-start sm:items-center gap-4">
          <div
            className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${
              overallStatus === 'SECURE'
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                : overallStatus === 'CRITICAL_ALERT'
                  ? 'bg-red-500/20 border-red-500/40 text-red-400'
                  : 'bg-amber-500/20 border-amber-500/40 text-amber-400'
            }`}
          >
            {overallStatus === 'SECURE' ? (
              <ShieldCheck className="w-6 h-6" />
            ) : (
              <ShieldAlert className="w-6 h-6" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${
                  overallStatus === 'SECURE'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                    : overallStatus === 'CRITICAL_ALERT'
                      ? 'bg-red-500/20 text-red-300 border-red-500/30'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                }`}
              >
                Security Posture: {overallStatus.replace(/_/g, ' ')}
              </span>
              {typeof telemetry?.activeAlertsCount === 'number' && (
                <span className="text-[11px] font-mono text-slate-300">
                  {telemetry.activeAlertsCount} active alert(s)
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white mt-1">
              Enterprise Security, Audit &amp; Access Control
            </h2>
            <p className="text-xs text-slate-400">
              Live session governance, 9×9 RBAC policy enforcement, account risk controls, and tamper-protected audit logs.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => fetchSecurityData(true)}
            disabled={refreshing}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 border border-slate-700 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh Telemetry</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border bg-red-50 border-red-200 text-red-900 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between gap-3 text-xs font-medium ${
            notice.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" />
            )}
            <span>{notice.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="p-1 rounded hover:bg-black/5 cursor-pointer"
            aria-label="Dismiss notice"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 7-Tab Navigation Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-1.5 flex overflow-x-auto gap-1 shadow-xs">
        {[
          { key: 'security_dash', label: 'Security Dashboard', icon: Shield },
          { key: 'rbac_matrix', label: `RBAC Matrix (${rbacRoles.length || 9})`, icon: KeyRound },
          { key: 'sessions', label: `Active Sessions (${sessions.length})`, icon: Server },
          { key: 'risk_accounts', label: `Account Risk (${riskAccounts.length})`, icon: UserX },
          { key: 'audit_trail', label: 'Audit Logs', icon: History },
          { key: 'security_policy', label: 'Security Settings', icon: Sliders },
          { key: 'test_suite', label: 'Security Tests (12)', icon: Play }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as SecurityTabKey)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#062E22] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: SECURITY DASHBOARD ================= */}
      {activeTab === 'security_dash' && (
        <div className="space-y-6">
          {/* 8 Real Telemetry Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              {
                label: 'Active Admin Sessions',
                value: telemetry?.activeSessionsCount ?? 0,
                sub: 'Live verified JWT tokens',
                icon: Server,
                color: 'text-emerald-700'
              },
              {
                label: 'Failed Logins (24h)',
                value: telemetry?.failedLoginCount24h ?? 0,
                sub: 'Recorded authentication failures',
                icon: ShieldAlert,
                color: 'text-amber-600'
              },
              {
                label: 'Suspicious Activities',
                value: telemetry?.suspiciousActivitiesCount ?? 0,
                sub: 'Concurrent & flagged alerts',
                icon: Activity,
                color: 'text-purple-600'
              },
              {
                label: 'Unauthorized Attempts',
                value: telemetry?.unauthorizedAccessCount ?? 0,
                sub: 'Blocked privileged requests',
                icon: Lock,
                color: 'text-red-600'
              },
              {
                label: 'Account Lockouts',
                value: telemetry?.accountLockoutsCount ?? 0,
                sub: 'Currently locked accounts',
                icon: UserX,
                color: 'text-red-700'
              },
              {
                label: 'Password Reset Events',
                value: telemetry?.passwordResetActivitiesCount ?? 0,
                sub: 'Reset & recovery requests logged',
                icon: KeyRound,
                color: 'text-blue-700'
              },
              {
                label: 'Suspended Accounts',
                value: telemetry?.suspendedAccountsCount ?? 0,
                sub: 'Disabled administrator profiles',
                icon: UserCheck,
                color: 'text-slate-700'
              },
              {
                label: 'Inactive Accounts (>60d)',
                value: telemetry?.inactiveAccountsCount ?? 0,
                sub: 'Dormant or never signed in',
                icon: History,
                color: 'text-amber-700'
              }
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-2"
                >
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[11px] font-semibold uppercase tracking-wider">
                      {card.label}
                    </span>
                    <Icon className={`w-4 h-4 ${card.color}`} />
                  </div>
                  <div className="text-3xl font-black text-slate-900 font-mono tabular-nums">
                    {card.value}
                  </div>
                  <p className="text-[11px] text-slate-500">{card.sub}</p>
                </div>
              );
            })}
          </div>

          {/* Configuration Summary & Real Notification Channel Status */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Active Security Configuration Status
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500 text-[11px]">Session Expiration</div>
                  <div className="font-mono font-bold text-slate-900 mt-0.5">
                    {policy?.sessionTimeoutMinutes ?? 30} minutes
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500 text-[11px]">Brute-Force Lockout</div>
                  <div className="font-mono font-bold text-slate-900 mt-0.5">
                    {policy?.maxFailedLoginAttempts ?? 5} fails / {policy?.lockoutDurationMinutes ?? 15}m
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500 text-[11px]">Password Policy</div>
                  <div className="font-mono font-bold text-slate-900 mt-0.5">
                    Min {policy?.passwordMinLength ?? 10} chars{' '}
                    {policy?.passwordRequireSymbols ? '+ Symbol' : ''}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500 text-[11px]">MFA Requirement</div>
                  <div className="font-semibold text-slate-900 mt-0.5 capitalize">
                    {(policy?.mfaEnforcement || 'required_for_super_admin').replace(/_/g, ' ')}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Configured Notification Channels
                </h3>
                <Bell className="w-4 h-4 text-emerald-700" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {[
                  {
                    label: 'In-App Security Feed & Audit',
                    active: channels?.inAppAuditFeed !== false
                  },
                  {
                    label: 'Firebase Password Reset Email',
                    active: Boolean(channels?.firebasePasswordResetEmail)
                  },
                  {
                    label: 'SMTP Email Dispatch',
                    active: Boolean(channels?.smtpConfigured)
                  },
                  {
                    label: 'SMS Gateway Provider',
                    active: Boolean(channels?.smsProviderConfigured)
                  }
                ].map((ch) => (
                  <div
                    key={ch.label}
                    className="p-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between gap-2"
                  >
                    <span className="font-medium text-slate-700">{ch.label}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase shrink-0 ${
                        ch.active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {ch.active ? 'Configured' : 'Not Configured'}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-slate-500">
                Alerts are dispatched strictly over configured channels; no simulated email or SMS messages are generated.
              </p>
            </div>
          </div>

          {/* Persistent Security Alerts Centre */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Security Alerts Centre ({telemetry?.recentAlerts?.length || 0})
              </h3>
            </div>
            {(telemetry?.recentAlerts || []).length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                No security alerts recorded yet. Alerts appear automatically on lockouts, unauthorized attempts, backup failures, or policy changes.
              </p>
            ) : (
              <div className="space-y-3">
                {telemetry?.recentAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                      alert.status === 'resolved'
                        ? 'bg-slate-50 border-slate-200 opacity-80'
                        : alert.severity === 'high' || alert.severity === 'critical'
                          ? 'bg-red-50/70 border-red-200'
                          : 'bg-amber-50/60 border-amber-200'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                            alert.severity === 'critical'
                              ? 'bg-red-700 text-white'
                              : alert.severity === 'high'
                                ? 'bg-red-200 text-red-900'
                                : alert.severity === 'medium'
                                  ? 'bg-amber-200 text-amber-900'
                                  : 'bg-slate-200 text-slate-800'
                          }`}
                        >
                          {alert.severity}
                        </span>
                        <span className="text-xs font-bold text-slate-900">{alert.title}</span>
                      </div>
                      <p className="text-xs text-slate-700">{alert.description}</p>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 font-mono">
                        <span>{new Date(alert.timestamp).toLocaleString()}</span>
                        {alert.ipAddress && <span>IP: {alert.ipAddress}</span>}
                        {alert.accountIdentifier && <span>Account: {alert.accountIdentifier}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 uppercase">
                        {alert.status}
                      </span>
                      {alert.status === 'active' && (
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => handleAlertStatusUpdate(alert.id, 'acknowledged')}
                          className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-[11px] font-semibold cursor-pointer"
                        >
                          Acknowledge
                        </button>
                      )}
                      {alert.status !== 'resolved' && (
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => handleAlertStatusUpdate(alert.id, 'resolved')}
                          className="px-2.5 py-1 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Resolve
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Security Events */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Recent Security Events
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab('audit_trail')}
                className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer"
              >
                Open Full Audit Trail
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-2 px-3">Time</th>
                    <th className="py-2 px-3">Account</th>
                    <th className="py-2 px-3">Action</th>
                    <th className="py-2 px-3">Result</th>
                    <th className="py-2 px-3">Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {(telemetry?.recentAuditLogs || []).slice(0, 8).map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">
                        {log.userName}
                      </td>
                      <td className="py-2.5 px-3 text-slate-800">{log.action}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                            log.result === 'Blocked'
                              ? 'bg-red-100 text-red-800'
                              : log.result === 'Failed'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {log.result || 'Success'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">
                        {log.targetRecord || log.module}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: RBAC & PERMISSIONS MATRIX ================= */}
      {activeTab === 'rbac_matrix' && (
        <div className="space-y-4">
          <RolePermissionManager
            roles={rbacRoles}
            categories={rbacCategories}
            actions={rbacActions}
            onSaveRolePermissions={handleSaveRolePermissions}
          />
        </div>
      )}

      {/* ================= TAB 3: ACTIVE SESSIONS MANAGEMENT ================= */}
      {activeTab === 'sessions' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Active Administrator Sessions Centre
              </h3>
              <p className="text-xs text-slate-500">
                Session expiration policy: <span className="font-mono font-semibold">{policy?.sessionTimeoutMinutes ?? 30} minutes</span>. Tokens and secrets are never exposed.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={sessionSearch}
                onChange={(e) => setSessionSearch(e.target.value)}
                placeholder="Search account, browser, IP..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-4">Account &amp; Role</th>
                  <th className="py-2.5 px-4">Device / Browser</th>
                  <th className="py-2.5 px-4">IP Address</th>
                  <th className="py-2.5 px-4">Login &amp; Last Active</th>
                  <th className="py-2.5 px-4">Expires At</th>
                  <th className="py-2.5 px-4 text-right">Session Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                {filteredSessions.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{s.fullName}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{s.email}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[10px] font-bold uppercase">
                          {s.roleDisplayName || s.role}
                        </span>
                        {s.isSuspiciousConcurrent && (
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold uppercase">
                            Suspicious Concurrent
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                        <Laptop className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span>
                          {s.browser || 'Browser'} / {s.os || 'OS'}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        Ref: {s.sessionRef}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                      {s.ipAddress}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                      <div>In: {new Date(s.createdAt).toLocaleString()}</div>
                      <div className="text-slate-500">
                        Active: {new Date(s.lastActive || s.createdAt).toLocaleTimeString()}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {new Date(s.expiresAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {s.isCurrentSession ? (
                          <span className="text-[10px] font-bold px-2 py-1 rounded bg-blue-100 text-blue-900 uppercase">
                            Current Session
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setRevokeConfirm({
                                mode: 'single',
                                sessionRef: s.sessionRef,
                                label: `${s.fullName} (${s.ipAddress})`
                              })
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-[11px] cursor-pointer"
                          >
                            Revoke
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setRevokeConfirm({
                              mode: 'all_user',
                              userId: s.userId,
                              label: s.fullName
                            })
                          }
                          title="Revoke all sessions for this user"
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-semibold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <LogOut className="w-3 h-3" />
                          <span>Revoke User</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredSessions.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No active sessions match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 4: ACCOUNT RISK MANAGEMENT ================= */}
      {activeTab === 'risk_accounts' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Account Risk Management Centre
              </h3>
              <p className="text-xs text-slate-500">
                Review inactive/suspended accounts, failed login spikes, force resets, or revoke sessions.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value as RiskFilterKey)}
                className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-medium"
              >
                <option value="all">All Accounts ({riskAccounts.length})</option>
                <option value="high_risk">High / Critical Risk</option>
                <option value="suspended">Suspended Only</option>
                <option value="locked">Temporarily Locked</option>
                <option value="inactive">Inactive (&gt;60 days)</option>
              </select>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={riskSearch}
                  onChange={(e) => setRiskSearch(e.target.value)}
                  placeholder="Filter accounts..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-3">Account</th>
                  <th className="py-2.5 px-3">Role / Status</th>
                  <th className="py-2.5 px-3">Failed / Sessions</th>
                  <th className="py-2.5 px-3">Risk Signals</th>
                  <th className="py-2.5 px-3">Risk</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                {filteredRiskAccounts.map((r) => (
                  <tr key={r.userId} className="hover:bg-slate-50/80">
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-900">{r.fullName}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{r.email}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">
                        {r.roleDisplayName || r.role}
                      </div>
                      <span
                        className={`inline-block mt-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                          r.accountStatus === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {r.accountStatus}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px]">
                      <div>Fails: {r.failedLoginAttempts}</div>
                      <div className="text-slate-500">Sessions: {r.activeSessionsCount}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {r.riskFactors.length === 0 ? (
                          <span className="text-[10px] text-emerald-700 font-medium">
                            No risk anomalies
                          </span>
                        ) : (
                          r.riskFactors.map((f, i) => (
                            <span
                              key={i}
                              className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium"
                            >
                              {f}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`text-[10px] font-black px-2 py-1 rounded uppercase ${
                          r.riskLevel === 'critical'
                            ? 'bg-red-700 text-white'
                            : r.riskLevel === 'high'
                              ? 'bg-red-600 text-white'
                              : r.riskLevel === 'medium'
                                ? 'bg-amber-500 text-white'
                                : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {r.riskLevel}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex flex-wrap justify-end gap-1">
                        {r.accountStatus === 'suspended' ? (
                          <button
                            type="button"
                            disabled={actionBusy}
                            onClick={() => handleRiskAccountAction(r, 'reactivate')}
                            className="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-semibold cursor-pointer"
                          >
                            Reactivate
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={actionBusy}
                            onClick={() => {
                              setSuspendModalAccount(r);
                              setSuspendReason('');
                            }}
                            className="px-2 py-1 rounded bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-semibold cursor-pointer"
                          >
                            Suspend
                          </button>
                        )}

                        {(r.isLocked || r.failedLoginAttempts > 0) && (
                          <button
                            type="button"
                            disabled={actionBusy}
                            onClick={() => handleRiskAccountAction(r, 'unlock')}
                            className="px-2 py-1 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Unlock className="w-3 h-3" />
                            <span>Unlock</span>
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => handleRiskAccountAction(r, 'force-reset')}
                          className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Force Reset</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenHistory(r)}
                          className="px-2 py-1 rounded bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>History</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredRiskAccounts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No accounts match the current risk filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 5: IMMUTABLE SECURITY AUDIT TRAIL ================= */}
      {activeTab === 'audit_trail' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Immutable Security Audit Trail
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-900 text-emerald-300 uppercase">
                  Append-Only / Tamper-Protected
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                All logins, access denials, permission changes, exports, backups, and security updates are locked against edits or deletion.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleExportAuditLogs('csv')}
                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={() => handleExportAuditLogs('json')}
                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <select
              value={auditModuleFilter}
              onChange={(e) => setAuditModuleFilter(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-medium"
            >
              <option value="ALL">All Modules</option>
              {auditModules.map((mod) => (
                <option key={mod} value={mod}>
                  {mod}
                </option>
              ))}
            </select>

            <select
              value={auditResultFilter}
              onChange={(e) => setAuditResultFilter(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-medium"
            >
              <option value="ALL">All Results</option>
              <option value="Success">Success</option>
              <option value="Failed">Failed</option>
              <option value="Blocked">Blocked</option>
            </select>

            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Search actor, action, target record, IP..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20"
              />
            </div>

            <button
              type="button"
              onClick={fetchAuditLogs}
              disabled={loadingAudit}
              className="px-3 py-1.5 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {loadingAudit ? 'Loading...' : 'Apply Filters'}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Account</th>
                  <th className="py-2.5 px-3">Action / Module</th>
                  <th className="py-2.5 px-3">Result</th>
                  <th className="py-2.5 px-3">Target Record</th>
                  <th className="py-2.5 px-3">Details</th>
                  <th className="py-2.5 px-3">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80">
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">{log.userName}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{log.userRole}</div>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="font-bold text-emerald-900">{log.action}</div>
                      <div className="text-[10px] text-slate-500">{log.module}</div>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                          log.result === 'Blocked'
                            ? 'bg-red-100 text-red-800'
                            : log.result === 'Failed'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {log.result || 'Success'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                      {log.targetRecord || '—'}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 min-w-[220px]">{log.details}</td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {log.ipAddress}
                    </td>
                  </tr>
                ))}
                {auditLogs.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400">
                      No audit records match the active filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 6: SECURITY POLICY SETTINGS ================= */}
      {activeTab === 'security_policy' && policy && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-6">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Configure Global Security Settings
            </h3>
            <p className="text-xs text-slate-500">
              All changes require explicit Super Admin confirmation and are permanently recorded in the Security Audit Log.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setConfirmPolicyModalOpen(true);
            }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div className="space-y-1.5">
                <label className="font-bold text-slate-900 block">Session Timeout (Minutes, 5–1440)</label>
                <input
                  type="number"
                  min={5}
                  max={1440}
                  value={policy.sessionTimeoutMinutes}
                  onChange={(e) =>
                    setPolicy({ ...policy, sessionTimeoutMinutes: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-900 block">
                  Max Failed Login Attempts Before Lockout (3–20)
                </label>
                <input
                  type="number"
                  min={3}
                  max={20}
                  value={policy.maxFailedLoginAttempts}
                  onChange={(e) =>
                    setPolicy({ ...policy, maxFailedLoginAttempts: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-900 block">Lockout Duration (Minutes, 1–1440)</label>
                <input
                  type="number"
                  min={1}
                  max={1440}
                  value={policy.lockoutDurationMinutes}
                  onChange={(e) =>
                    setPolicy({ ...policy, lockoutDurationMinutes: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-900 block">Minimum Password Length (8–64)</label>
                <input
                  type="number"
                  min={8}
                  max={64}
                  value={policy.passwordMinLength}
                  onChange={(e) => setPolicy({ ...policy, passwordMinLength: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-900 block">
                  Inactive Account Review Threshold (Days)
                </label>
                <input
                  type="number"
                  min={15}
                  max={365}
                  value={policy.autoSuspendInactiveDays}
                  onChange={(e) =>
                    setPolicy({ ...policy, autoSuspendInactiveDays: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-900 block">MFA Policy Requirement</label>
                <select
                  value={policy.mfaEnforcement}
                  onChange={(e) =>
                    setPolicy({ ...policy, mfaEnforcement: e.target.value as any })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                >
                  <option value="optional">Optional</option>
                  <option value="required_for_super_admin">Required for Super Admins</option>
                  <option value="all_admins">Required for All Administrators</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-200 text-xs">
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                  Password &amp; Account Rules
                </h4>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={policy.passwordRequireUppercase}
                    onChange={(e) =>
                      setPolicy({ ...policy, passwordRequireUppercase: e.target.checked })
                    }
                    className="rounded text-emerald-700"
                  />
                  <span>Require Uppercase Characters</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={policy.passwordRequireNumbers}
                    onChange={(e) =>
                      setPolicy({ ...policy, passwordRequireNumbers: e.target.checked })
                    }
                    className="rounded text-emerald-700"
                  />
                  <span>Require Numeric Digits</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={policy.passwordRequireSymbols}
                    onChange={(e) =>
                      setPolicy({ ...policy, passwordRequireSymbols: e.target.checked })
                    }
                    className="rounded text-emerald-700"
                  />
                  <span>Require Special Characters</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={Boolean(policy.autoSuspendRuleEnabled)}
                    onChange={(e) =>
                      setPolicy({ ...policy, autoSuspendRuleEnabled: e.target.checked })
                    }
                    className="rounded text-emerald-700"
                  />
                  <span>Flag Dormant Accounts Exceeding Threshold</span>
                </label>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                  Login Notification &amp; Security Alert Preferences
                </h4>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={policy.loginNotificationEnabled !== false}
                    onChange={(e) =>
                      setPolicy({ ...policy, loginNotificationEnabled: e.target.checked })
                    }
                    className="rounded text-emerald-700"
                  />
                  <span>Record Admin Login Notifications</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={policy.notifySuperAdminOnFailedLogins}
                    onChange={(e) =>
                      setPolicy({ ...policy, notifySuperAdminOnFailedLogins: e.target.checked })
                    }
                    className="rounded text-emerald-700"
                  />
                  <span>Alert Super Admin on Repeated Failed Logins</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={policy.notifySuperAdminOnSuspiciousActivity !== false}
                    onChange={(e) =>
                      setPolicy({ ...policy, notifySuperAdminOnSuspiciousActivity: e.target.checked })
                    }
                    className="rounded text-emerald-700"
                  />
                  <span>Alert on Suspicious Concurrent Activity</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={policy.notifySuperAdminOnPermissionChanges !== false}
                    onChange={(e) =>
                      setPolicy({ ...policy, notifySuperAdminOnPermissionChanges: e.target.checked })
                    }
                    className="rounded text-emerald-700"
                  />
                  <span>Alert on Role / Permission Changes</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={policy.notifySuperAdminOnBackupFailures !== false}
                    onChange={(e) =>
                      setPolicy({ ...policy, notifySuperAdminOnBackupFailures: e.target.checked })
                    }
                    className="rounded text-emerald-700"
                  />
                  <span>Alert on Backup &amp; Database Failures</span>
                </label>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
              <span className="text-[11px] text-slate-500">
                Last updated by {policy.updatedBy} on {new Date(policy.lastUpdated).toLocaleString()}
              </span>
              <button
                type="submit"
                disabled={actionBusy}
                className="px-5 py-2.5 rounded-xl bg-[#062E22] hover:bg-[#0A4030] text-white font-bold text-xs shadow-xs cursor-pointer disabled:opacity-50"
              >
                Save Security Settings
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= TAB 7: 12-POINT SECURITY VERIFICATION SUITE ================= */}
      {activeTab === 'test_suite' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Batch 9 Security Verification Suite
              </h3>
              <p className="text-xs text-slate-500">
                Executes live backend assertions across RBAC roles, student isolation, Firestore RLS rules, session revocation, rate limiting, and CBT answer stripping.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRunSecurityTests}
              disabled={testing}
              className="px-5 py-2.5 rounded-xl bg-[#062E22] hover:bg-[#0A4030] text-white font-bold text-xs inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
            >
              <Play className={`w-4 h-4 ${testing ? 'animate-spin' : ''}`} />
              <span>{testing ? 'Executing Security Assertions...' : 'Run 12-Point Security Tests'}</span>
            </button>
          </div>

          {testSummary && (
            <div
              className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 text-xs font-bold ${
                testSummary.failedCount > 0
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : testSummary.warningCount > 0
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              <div>
                Result: {testSummary.passedCount} Passed · {testSummary.warningCount} Warning(s) ·{' '}
                {testSummary.failedCount} Failed ({testSummary.totalDurationMs}ms)
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-white text-[11px] uppercase ${
                  testSummary.failedCount > 0
                    ? 'bg-red-700'
                    : testSummary.warningCount > 0
                      ? 'bg-amber-600'
                      : 'bg-emerald-700'
                }`}
              >
                {testSummary.failedCount > 0
                  ? 'ATTENTION REQUIRED'
                  : testSummary.warningCount > 0
                    ? 'PASS WITH WARNINGS'
                    : 'VERIFIED SECURE'}
              </span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Security Control</th>
                  <th className="py-2.5 px-3">Assertion Evidence</th>
                  <th className="py-2.5 px-3">Result</th>
                  <th className="py-2.5 px-3 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                {testResults.map((t) => (
                  <tr key={t.testId} className="hover:bg-slate-50/80">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">#{t.testId}</td>
                    <td className="py-3 px-3 min-w-[200px]">
                      <div className="font-bold text-slate-900">{t.name}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{t.description}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-700 min-w-[260px]">{t.details}</td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                          t.status === 'passed'
                            ? 'bg-emerald-100 text-emerald-900'
                            : t.status === 'warning'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-red-100 text-red-900'
                        }`}
                      >
                        {t.status === 'passed' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5" />
                        )}
                        <span>{t.status}</span>
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-500 whitespace-nowrap">
                      {t.durationMs}ms
                    </td>
                  </tr>
                ))}
                {testResults.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400">
                      Click &ldquo;Run 12-Point Security Tests&rdquo; to execute live backend verification checks.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= MODALS ================= */}
      {/* 1. Revoke Session Confirmation Modal */}
      {revokeConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-slate-900">
              {revokeConfirm.mode === 'single'
                ? 'Terminate Active Session'
                : 'Revoke All Active Sessions for Account'}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {revokeConfirm.mode === 'single'
                ? `Immediately terminate session for ${revokeConfirm.label}? The user will be signed out on their next request.`
                : `Terminate all active sessions for ${revokeConfirm.label}? (Your current active Super Admin session will be preserved if revoking your own account.)`}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRevokeConfirm(null)}
                disabled={actionBusy}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeRevokeConfirm}
                disabled={actionBusy}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {actionBusy ? 'Revoking...' : 'Confirm Revocation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Suspend Account Modal */}
      {suspendModalAccount && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmSuspend}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-sm font-bold text-slate-900">
              Suspend Account: {suspendModalAccount.fullName}
            </h3>
            <p className="text-xs text-slate-600">
              Suspending <span className="font-mono">{suspendModalAccount.email}</span> immediately revokes all active login sessions and blocks future logins until reactivated.
            </p>
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Suspension Reason
              </label>
              <textarea
                rows={3}
                required
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                placeholder="e.g., Suspected credential compromise or unauthorized access attempt..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-red-600/20"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSuspendModalAccount(null)}
                disabled={actionBusy}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionBusy}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {actionBusy ? 'Suspending...' : 'Suspend & Force Logout'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. Account Security History Modal */}
      {historyModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Security History: {historyModal.account.fullName}
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  {historyModal.account.email} · {historyModal.account.role}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryModal(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-3 text-xs">
              {historyLoading ? (
                <div className="py-8 text-center text-slate-500">Loading security history...</div>
              ) : historyModal.history.length === 0 ? (
                <div className="py-8 text-center text-slate-500">
                  No security events recorded for this account yet.
                </div>
              ) : (
                historyModal.history.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{item.action}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                          item.result === 'Blocked'
                            ? 'bg-red-100 text-red-800'
                            : item.result === 'Failed'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {item.result}
                      </span>
                    </div>
                    <p className="text-slate-700">{item.details}</p>
                    <div className="text-[11px] text-slate-500 font-mono flex flex-wrap gap-3">
                      <span>{new Date(item.timestamp).toLocaleString()}</span>
                      <span>IP: {item.ipAddress}</span>
                      {item.deviceInfo && <span>Device: {item.deviceInfo}</span>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. Confirm Sensitive Policy Change Modal */}
      {confirmPolicyModalOpen && policy && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-slate-900">
              Confirm Sensitive Security Policy Change
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Apply session timeout ({policy.sessionTimeoutMinutes}m), lockout threshold (
              {policy.maxFailedLoginAttempts} attempts / {policy.lockoutDurationMinutes}m), and password minimum ({policy.passwordMinLength} chars)? This change is immediately enforced and logged in the immutable audit trail.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmPolicyModalOpen(false)}
                disabled={actionBusy}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeSavePolicy}
                disabled={actionBusy}
                className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {actionBusy ? 'Applying...' : 'Confirm & Apply Policy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
