import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Users,
  ShieldCheck,
  BookOpen,
  ClipboardCheck,
  FileText,
  FileBadge,
  Database,
  Server,
  MonitorCheck,
  RefreshCw,
  AlertCircle,
  Search,
  ExternalLink,
  History
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SuperAdminOverviewData } from './types';

function formatCount(value: number | null | undefined): string {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value.toLocaleString();
  }
  return 'Unavailable';
}

function formatUptime(seconds: number | undefined): string {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds)) return 'Unavailable';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

function formatTimestamp(iso: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export const SuperAdminOverview: React.FC = () => {
  const { token, handleSessionExpired, handleUnauthorized } = useAuth();
  const [data, setData] = useState<SuperAdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activitySearch, setActivitySearch] = useState('');

  const fetchOverview = useCallback(
    async (isManualRefresh = false) => {
      try {
        if (isManualRefresh) setRefreshing(true);
        else setLoading(true);

        const res = await fetch('/api/super-admin/overview', {
          method: 'GET',
          credentials: 'include',
          headers: token ? { Authorization: `Bearer ${token}` } : undefined
        });

        const isJson = res.headers.get('content-type')?.includes('application/json');
        const payload = isJson ? await res.json().catch(() => ({})) : {};

        if (res.status === 401) {
          handleSessionExpired();
          return;
        }
        if (res.status === 403) {
          handleUnauthorized();
          return;
        }
        if (!res.ok) {
          setError(payload.error || 'Failed to load institutional overview metrics.');
          return;
        }

        setData(payload);
        setError(null);
      } catch (err: any) {
        setError(err?.message || 'Unable to connect to the backend API.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token, handleSessionExpired, handleUnauthorized]
  );

  useEffect(() => {
    fetchOverview(false);
  }, [fetchOverview]);

  const filteredActivities = useMemo(() => {
    const list = data?.recentActivities || [];
    const q = activitySearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        item.action.toLowerCase().includes(q) ||
        item.userName.toLowerCase().includes(q) ||
        item.module.toLowerCase().includes(q) ||
        item.details.toLowerCase().includes(q)
    );
  }, [data?.recentActivities, activitySearch]);

  if (loading && !data) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading overview metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-xl p-5 h-[112px] animate-pulse space-y-3"
            >
              <div className="h-3 w-28 bg-slate-200 rounded" />
              <div className="h-7 w-20 bg-slate-200 rounded" />
              <div className="h-3 w-36 bg-slate-100 rounded" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-xl p-5 h-[116px] animate-pulse space-y-3"
            >
              <div className="h-3 w-32 bg-slate-200 rounded" />
              <div className="h-5 w-40 bg-slate-200 rounded" />
              <div className="h-3 w-44 bg-slate-100 rounded" />
            </div>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 animate-pulse">
          <div className="h-4 w-48 bg-slate-200 rounded" />
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-10 bg-slate-100 rounded" />
          ))}
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="bg-white border border-red-200 rounded-xl p-6 space-y-4 max-w-xl">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-slate-900">Unable to Load Overview Data</h2>
            <p className="text-xs text-slate-600">{error}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => fetchOverview(false)}
          className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const metricCards = [
    {
      label: 'Total Students',
      value: formatCount(data?.metrics.totalStudents),
      source: 'Verified student registry',
      icon: Users
    },
    {
      label: 'Total Administrators',
      value: formatCount(data?.metrics.totalAdministrators),
      source: 'Active super_admin accounts',
      icon: ShieldCheck
    },
    {
      label: 'Total Courses',
      value: formatCount(data?.metrics.totalCourses),
      source: 'Academic course catalogue',
      icon: BookOpen
    },
    {
      label: 'Total Examinations',
      value: formatCount(data?.metrics.totalExaminations),
      source: 'Configured CBT exam records',
      icon: ClipboardCheck
    },
    {
      label: 'Total Admission Records',
      value: formatCount(data?.metrics.totalAdmissionRecords),
      source: 'Applicant admission dossier count',
      icon: FileText
    },
    {
      label: 'Total Generated Documents',
      value: formatCount(data?.metrics.totalGeneratedDocuments),
      source: 'Verified transcript & document records',
      icon: FileBadge
    }
  ];

  const dbStatus = data?.systemStatus.database;
  const apiStatus = data?.systemStatus.api;
  const cbtStatus = data?.systemStatus.cbtSystem;

  const isDbConnected = dbStatus?.status === 'Connected';
  const isApiOperational = apiStatus?.status === 'Operational';
  const isCbtActive = cbtStatus?.configured && cbtStatus?.status !== 'Unavailable';

  return (
    <div className="space-y-6">
      {/* Context Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-emerald-800">
            {data?.institution.shortName || 'RICHEST KANO'} —{' '}
            <span className="font-mono tabular-nums">
              {data?.institution.currentSession || 'Not configured'}
            </span>{' '}
            {data?.institution.currentSemester
              ? `(Semester ${data.institution.currentSemester})`
              : ''}
          </p>
          <h2 className="text-lg font-bold text-slate-900 mt-0.5">
            Institutional Operations Overview
          </h2>
        </div>

        <button
          type="button"
          onClick={() => fetchOverview(true)}
          disabled={refreshing}
          className="self-start sm:self-auto px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Refreshing...' : 'Refresh Data'}</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Primary KPI Grid */}
      <section aria-label="Institutional Statistics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {metricCards.map((card) => {
            const Icon = card.icon;
            const isMissing = card.value === 'Unavailable' || card.value === 'Not configured';
            return (
              <div
                key={card.label}
                className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <p className="text-xs font-semibold text-slate-500">{card.label}</p>
                  <p
                    className={`text-2xl font-bold tracking-tight tabular-nums font-mono ${
                      isMissing ? 'text-slate-400 text-lg' : 'text-slate-900'
                    }`}
                  >
                    {card.value}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">{card.source}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200/80 text-emerald-800 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Infrastructure & Service Status */}
      <section aria-label="System Infrastructure Status">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Database Connection Status */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Database Connection Status
              </span>
              <Database className="w-4 h-4 text-emerald-800" />
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isDbConnected ? 'bg-emerald-600' : 'bg-red-600'
                }`}
              />
              <span
                className={`text-sm font-bold ${
                  isDbConnected ? 'text-emerald-800' : 'text-red-700'
                }`}
              >
                {dbStatus?.status || 'Unavailable'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              {dbStatus?.engine || 'Not configured'}
            </p>
          </div>

          {/* API Status */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">API Status</span>
              <Server className="w-4 h-4 text-emerald-800" />
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isApiOperational ? 'bg-emerald-600' : 'bg-red-600'
                }`}
              />
              <span
                className={`text-sm font-bold ${
                  isApiOperational ? 'text-emerald-800' : 'text-red-700'
                }`}
              >
                {apiStatus?.status || 'Unavailable'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-mono tabular-nums">
              Server Uptime: {formatUptime(apiStatus?.uptimeSeconds)}
            </p>
          </div>

          {/* CBT System Status */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">CBT System Status</span>
              <MonitorCheck className="w-4 h-4 text-emerald-800" />
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isCbtActive ? 'bg-emerald-600' : 'bg-amber-600'
                }`}
              />
              <span
                className={`text-sm font-bold ${
                  isCbtActive ? 'text-emerald-800' : 'text-amber-800'
                }`}
              >
                {cbtStatus?.status || 'Not configured'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
              <span className="font-mono tabular-nums">
                Local Exams: {formatCount(cbtStatus?.localExamCount)}
              </span>
              {cbtStatus?.portalUrl ? (
                <a
                  href={cbtStatus.portalUrl}
                  className="inline-flex items-center gap-1 font-semibold text-emerald-800 hover:underline whitespace-nowrap"
                >
                  <span>Open CBT Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span>Not configured</span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Recent Administrative Activities */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-emerald-800" />
            <h3 className="text-sm font-bold text-slate-900">
              Recent Administrative Activities
            </h3>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={activitySearch}
              onChange={(e) => setActivitySearch(e.target.value)}
              placeholder="Filter audit log entries..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
            />
          </div>
        </div>

        {filteredActivities.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <History className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">
              {activitySearch ? 'No Matching Activity Records' : 'No Administrative Activity Recorded Yet'}
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {activitySearch
                ? 'Adjust your filter query to inspect other logged administrative events.'
                : 'Verified administrative actions and security events will appear here automatically as they occur.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-4 whitespace-nowrap">Timestamp</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Administrator</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Action</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Module</th>
                  <th className="py-2.5 px-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
                {filteredActivities.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-4 font-mono tabular-nums text-[11px] text-slate-500 whitespace-nowrap">
                      {formatTimestamp(log.timestamp)}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                      {log.userName || log.userId}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-emerald-900 whitespace-nowrap">
                      {log.action}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 whitespace-nowrap">
                      {log.module}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 min-w-[240px]">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
