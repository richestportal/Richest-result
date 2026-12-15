import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Archive,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  FolderOpen,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Wifi,
  X
} from 'lucide-react';
import { DatabaseOverviewPayload } from './types';
import { DatabaseOverviewAndBackupTab } from './database/DatabaseOverviewAndBackupTab';
import { StorageImportSyncTab } from './database/StorageImportSyncTab';

type SubTabKey = 'overview' | 'backups' | 'restore' | 'storage' | 'import_export' | 'cbt_sync';

const SUB_TABS: Array<{
  key: SubTabKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: 'overview', label: 'Database & Schema', icon: Database },
  { key: 'backups', label: 'Backup Centre', icon: Archive },
  { key: 'restore', label: 'Restore Centre', icon: RotateCcw },
  { key: 'storage', label: 'Storage Buckets', icon: FolderOpen },
  { key: 'import_export', label: 'Import & Export', icon: FileSpreadsheet },
  { key: 'cbt_sync', label: 'CBT Sync Monitor', icon: Wifi }
];

export const DatabaseBackupView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SubTabKey>('overview');
  const [overview, setOverview] = useState<DatabaseOverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadOverview = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/super-admin/database/overview', {
        credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load database overview.');
      setOverview(data);
    } catch (err: any) {
      setLoadError(err?.message || 'Could not load Database & Backup Control Centre.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOverview(false);
  }, [loadOverview]);

  const handleBanner = (type: 'success' | 'error', message: string) => {
    setBanner({ type, message });
  };

  if (loading && !overview) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
        <RefreshCw className="w-6 h-6 text-[#062E22] animate-spin mx-auto" />
        <p className="text-sm font-semibold text-slate-700">Loading Database, Storage & Backup Control Centre...</p>
      </div>
    );
  }

  if (loadError && !overview) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center space-y-3">
        <p className="text-sm font-bold text-red-900">{loadError}</p>
        <button
          type="button"
          onClick={() => loadOverview(false)}
          className="px-4 py-2 rounded-lg bg-[#062E22] text-white text-xs font-semibold cursor-pointer"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  if (!overview) return null;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[#062E22] text-[11px] font-bold uppercase tracking-wider">
              <Database className="w-3 h-3" /> Batch 8 Control Centre
            </span>
            <span className="text-xs text-slate-500">
              {overview.database.status === 'Connected' ? 'Engine Healthy' : 'Check Engine'}
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 mt-1">
            Database, Storage, Backup & CBT Sync Control
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Inspect live tables, manage encrypted backups, validate restores in sandbox, govern storage buckets, and monitor CBT sync.
          </p>
        </div>

        <button
          type="button"
          disabled={refreshing}
          onClick={() => loadOverview(true)}
          className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 self-start lg:self-auto cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Refreshing...' : 'Refresh Live Metrics'}</span>
        </button>
      </div>

      {/* Action Feedback Banner */}
      {banner && (
        <div
          className={`rounded-xl px-4 py-3 border flex items-center justify-between gap-3 text-xs ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            {banner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-red-700 shrink-0" />
            )}
            <span>{banner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="p-1 rounded hover:bg-black/5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Sub-module Navigation Tabs */}
      <div className="bg-white border border-slate-200 rounded-xl p-1.5 flex overflow-x-auto sm:flex-wrap gap-1 scrollbar-none">
        {SUB_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#062E22] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
              {tab.key === 'cbt_sync' && overview.cbtSync.pendingCount + overview.cbtSync.failedCount > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-amber-500 text-white text-[10px] font-bold tabular-nums shrink-0">
                  {overview.cbtSync.pendingCount + overview.cbtSync.failedCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Workspace */}
      {activeTab === 'overview' || activeTab === 'backups' || activeTab === 'restore' ? (
        <DatabaseOverviewAndBackupTab
          subTab={activeTab}
          overview={overview}
          onRefresh={() => loadOverview(true)}
          onBanner={handleBanner}
        />
      ) : (
        <StorageImportSyncTab
          subTab={activeTab}
          overview={overview}
          onRefresh={() => loadOverview(true)}
          onBanner={handleBanner}
        />
      )}

      {/* Database & Security Audit Trail */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#062E22]" />
            <h3 className="text-sm font-bold text-slate-900">
              Database, Backup & Storage Security Audit Log
            </h3>
          </div>
          <span className="text-xs text-slate-500 tabular-nums">
            Showing latest {overview.recentDatabaseLogs.length} events
          </span>
        </div>
        {overview.recentDatabaseLogs.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            No database, backup, restore, storage, import/export, or sync audit events logged yet.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-80">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase sticky top-0">
                  <th className="py-2 px-4">Timestamp</th>
                  <th className="py-2 px-4">Action</th>
                  <th className="py-2 px-4">Actor</th>
                  <th className="py-2 px-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overview.recentDatabaseLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="py-2 px-4 text-slate-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString('en-NG')}
                    </td>
                    <td className="py-2 px-4 font-semibold text-slate-900 whitespace-nowrap">{log.action}</td>
                    <td className="py-2 px-4 text-slate-700 whitespace-nowrap">
                      {log.userName} ({log.userRole})
                    </td>
                    <td className="py-2 px-4 text-slate-600">{log.details}</td>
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
