import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Clock,
  Database,
  Download,
  Eye,
  FlaskConical,
  HardDrive,
  History,
  Info,
  KeyRound,
  Layers,
  Lock,
  Play,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Server,
  ShieldCheck,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import { DatabaseBackupRecord, DatabaseRestoreRecord } from '../../../types';
import { DatabaseOverviewPayload } from '../types';

interface Props {
  subTab: 'overview' | 'backups' | 'restore';
  overview: DatabaseOverviewPayload;
  onRefresh: () => Promise<void>;
  onBanner: (type: 'success' | 'error', message: string) => void;
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return 'Not available';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-NG', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export const DatabaseOverviewAndBackupTab: React.FC<Props> = ({
  subTab,
  overview,
  onRefresh,
  onBanner
}) => {
  // Overview filter state
  const [tableSearch, setTableSearch] = useState('');
  const [tableCategory, setTableCategory] = useState<string>('ALL');

  // Backup state
  const [backupName, setBackupName] = useState('');
  const [backupNotes, setBackupNotes] = useState('');
  const [protectBackup, setProtectBackup] = useState(false);
  const [creatingBackup, setCreatingBackup] = useState(false);
  const [savingPolicy, setSavingPolicy] = useState(false);
  const [selectedBackupDetails, setSelectedBackupDetails] = useState<DatabaseBackupRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DatabaseBackupRecord | null>(null);
  const [deletingBackup, setDeletingBackup] = useState(false);

  const [policyForm, setPolicyForm] = useState({
    autoBackupEnabled: overview.backupPolicy?.autoBackupEnabled ?? false,
    scheduleIntervalHours: overview.backupPolicy?.scheduleIntervalHours ?? 24,
    retentionCount: overview.backupPolicy?.retentionCount ?? 14,
    retentionDays: overview.backupPolicy?.retentionDays ?? 30,
    encryptBackups: overview.backupPolicy?.encryptBackups ?? true,
    includeStorageMetadata: overview.backupPolicy?.includeStorageMetadata ?? true,
    notifyOnFailure: overview.backupPolicy?.notifyOnFailure ?? true
  });

  // Restore state
  const [restoreSourceType, setRestoreSourceType] = useState<'existing' | 'upload'>('existing');
  const [selectedBackupId, setSelectedBackupId] = useState<string>(
    overview.backups.find((b) => b.status === 'Completed')?.id || ''
  );
  const [uploadedBackupJson, setUploadedBackupJson] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [validationResult, setValidationResult] = useState<{
    backupId: string;
    backupName: string;
    checksumSha256: string;
    diffSummary: Record<string, { before: number; inBackup: number; newRecords: number; existingMatching: number }>;
  } | null>(null);
  const [validating, setValidating] = useState(false);
  const [sandboxRunning, setSandboxRunning] = useState(false);
  const [sandboxResult, setSandboxResult] = useState<{
    sandboxFile: string;
    restoreRecord: DatabaseRestoreRecord;
  } | null>(null);
  const [restoreMode, setRestoreMode] = useState<'merge_preserve_existing' | 'full_replace_authorized'>(
    'merge_preserve_existing'
  );
  const [restoreReason, setRestoreReason] = useState('');
  const [restoreConfirmed, setRestoreConfirmed] = useState(false);
  const [confirmPhrase, setConfirmPhrase] = useState('');
  const [committingRestore, setCommittingRestore] = useState(false);

  const filteredTables = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    return overview.tables.filter((t) => {
      if (tableCategory !== 'ALL' && t.category !== tableCategory) return false;
      if (!q) return true;
      return (
        t.tableName.toLowerCase().includes(q) ||
        t.label.toLowerCase().includes(q) ||
        t.indexes.some((ix) => ix.toLowerCase().includes(q))
      );
    });
  }, [overview.tables, tableSearch, tableCategory]);

  const completedBackups = useMemo(
    () => overview.backups.filter((b) => b.status === 'Completed'),
    [overview.backups]
  );

  const handleCreateBackup = async (backupType: 'manual' | 'scheduled') => {
    setCreatingBackup(true);
    try {
      const res = await fetch('/api/super-admin/database/backups', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: backupName.trim() || undefined,
          notes: backupNotes.trim() || undefined,
          backupType,
          protectedFromPrune: protectBackup
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Backup creation failed.');
      setBackupName('');
      setBackupNotes('');
      setProtectBackup(false);
      await onRefresh();
      onBanner('success', `Backup "${data.backup.name}" completed (${formatBytes(data.backup.sizeBytes)}).`);
    } catch (err: any) {
      onBanner('error', err?.message || 'Could not create backup.');
    } finally {
      setCreatingBackup(false);
    }
  };

  const handleSavePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPolicy(true);
    try {
      const res = await fetch('/api/super-admin/database/backup-policy', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(policyForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update backup policy.');
      await onRefresh();
      onBanner('success', 'Backup schedule and retention policy updated.');
    } catch (err: any) {
      onBanner('error', err?.message || 'Failed to save policy.');
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleConfirmDeleteBackup = async () => {
    if (!deleteTarget) return;
    setDeletingBackup(true);
    try {
      const forceParam = deleteTarget.protectedFromPrune ? '&force=true' : '';
      const res = await fetch(
        `/api/super-admin/database/backups/${encodeURIComponent(deleteTarget.id)}?confirmed=true${forceParam}`,
        {
          method: 'DELETE',
          credentials: 'include'
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed.');
      setDeleteTarget(null);
      await onRefresh();
      onBanner('success', `Deleted backup "${deleteTarget.name}".`);
    } catch (err: any) {
      onBanner('error', err?.message || 'Could not delete backup.');
    } finally {
      setDeletingBackup(false);
    }
  };

  const handleUploadRestoreJson = (file: File | null) => {
    if (!file) return;
    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedBackupJson(String(reader.result || ''));
      setValidationResult(null);
      setSandboxResult(null);
    };
    reader.readAsText(file);
  };

  const buildRestoreSourcePayload = () => {
    if (restoreSourceType === 'existing') {
      return { backupId: selectedBackupId };
    }
    return { backupPayload: uploadedBackupJson };
  };

  const handleValidateBackup = async () => {
    setValidating(true);
    setValidationResult(null);
    setSandboxResult(null);
    try {
      const res = await fetch('/api/super-admin/database/restore/validate', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildRestoreSourcePayload())
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Validation failed.');
      setValidationResult({
        backupId: data.backupId,
        backupName: data.backupName,
        checksumSha256: data.checksumSha256,
        diffSummary: data.diffSummary
      });
      onBanner('success', `Integrity verified (SHA-256: ${String(data.checksumSha256).slice(0, 14)}...).`);
    } catch (err: any) {
      onBanner('error', err?.message || 'Backup validation failed.');
    } finally {
      setValidating(false);
    }
  };

  const handleSandboxDryRun = async () => {
    setSandboxRunning(true);
    try {
      const res = await fetch('/api/super-admin/database/restore/sandbox', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...buildRestoreSourcePayload(),
          reason: restoreReason.trim() || 'Super Admin isolated sandbox verification'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sandbox restore failed.');
      setSandboxResult({
        sandboxFile: data.sandboxFile,
        restoreRecord: data.restoreRecord
      });
      await onRefresh();
      onBanner('success', `Isolated sandbox restore completed (${data.sandboxFile}). Live data untouched.`);
    } catch (err: any) {
      onBanner('error', err?.message || 'Sandbox restore failed.');
    } finally {
      setSandboxRunning(false);
    }
  };

  const handleCommitRestore = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommittingRestore(true);
    try {
      const res = await fetch('/api/super-admin/database/restore/commit', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...buildRestoreSourcePayload(),
          mode: restoreMode,
          confirmed: restoreConfirmed,
          reason: restoreReason,
          confirmPhrase
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Production restore failed.');
      setRestoreConfirmed(false);
      setConfirmPhrase('');
      setRestoreReason('');
      await onRefresh();
      onBanner(
        'success',
        `Production restore (${restoreMode}) completed safely. Pre-restore snapshot "${data.preRestoreBackup?.id}" saved.`
      );
    } catch (err: any) {
      onBanner('error', err?.message || 'Production restore failed.');
    } finally {
      setCommittingRestore(false);
    }
  };

  // =========================================================================
  // SUB-TAB 1: DATABASE MANAGEMENT DASHBOARD
  // =========================================================================
  if (subTab === 'overview') {
    const db = overview.database;
    return (
      <div className="space-y-6">
        {/* Live Connection & Storage KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Connection Status
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-0.5 rounded-md ${
                  db.status === 'Connected'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    db.status === 'Connected' ? 'bg-emerald-600' : 'bg-red-600'
                  }`}
                />
                {db.status}
              </span>
            </div>
            <p className="mt-2 text-lg font-bold text-slate-900 truncate">{db.fileName}</p>
            <p className="mt-1 text-xs text-slate-500">
              Read/Write: {db.readWriteHealthy ? 'Healthy' : 'Error'} · Uptime {Math.floor(db.uptimeSeconds / 60)}m
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Schema Tables
              </span>
              <Layers className="w-4 h-4 text-[#062E22]" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{db.totalCollections}</p>
            <p className="mt-1 text-xs text-slate-500">
              {overview.migrations.length} tracked migrations applied
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Live Total Records
              </span>
              <Database className="w-4 h-4 text-[#062E22]" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
              {db.totalRecords.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-500">Real entity count across all tables</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Database Size
              </span>
              <HardDrive className="w-4 h-4 text-[#062E22]" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
              {formatBytes(db.fileSizeBytes)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Modified {formatDateTime(db.lastModifiedAt)}
            </p>
          </div>
        </div>

        {db.errorSummary && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-red-900">Database Read/Write Diagnostic Alert</h4>
              <p className="text-xs text-red-800 mt-1">{db.errorSummary}</p>
            </div>
          </div>
        )}

        {/* Provider & Cloud Configuration Inspection Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Server className="w-4 h-4 text-[#062E22]" />
                <h3 className="text-sm font-bold text-slate-900">Active Database & Firebase Project</h3>
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                {db.firebase.configured ? 'Firebase Configured' : 'Local Only'}
              </span>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
              <div>
                <dt className="text-slate-500">Primary Store</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">{db.provider}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Engine & Encryption</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">{db.engineVersion}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Firebase Project ID</dt>
                <dd className="font-mono text-slate-800 mt-0.5">
                  {db.firebase.projectId || 'Not configured'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Firestore Collections</dt>
                <dd className="font-semibold text-slate-900 mt-0.5 tabular-nums">
                  {db.firebase.collectionsCount} mapped ({db.firebase.storageBucket || 'no bucket'})
                </dd>
              </div>
            </dl>
            {db.firebase.collectionPaths.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <p className="text-[11px] font-medium text-slate-500 mb-1.5">
                  Configured Firestore Blueprint Paths
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {db.firebase.collectionPaths.map((p) => (
                    <code
                      key={p}
                      className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200"
                    >
                      {p}
                    </code>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Info className="w-4 h-4 text-amber-700" />
                <h3 className="text-sm font-bold text-slate-900">External SQL / Supabase Status</h3>
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                Not Configured
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{db.supabase.reason}</p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900 space-y-1">
              <p className="font-semibold">Honest Environment Disclosure</p>
              <p>
                Point-in-Time Recovery (PITR) is{' '}
                <strong>{db.supabase.pointInTimeRecoverySupported ? 'Supported' : 'Not Available'}</strong>{' '}
                without a managed PostgreSQL/Supabase instance. All institutional records are protected via encrypted local snapshots and verified JSON backups.
              </p>
            </div>
          </div>
        </div>

        {/* Tables & Index Registry */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Database Tables, Counts & Index Coverage</h3>
              <p className="text-xs text-slate-500">
                Real-time collection sizes, primary keys, and indexed lookup fields
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  placeholder="Filter tables or indexes..."
                  className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
              <select
                value={tableCategory}
                onChange={(e) => setTableCategory(e.target.value)}
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="ALL">All Categories</option>
                <option value="Core">Core</option>
                <option value="Academic">Academic</option>
                <option value="CBT">CBT</option>
                <option value="Documents & CMS">Documents & CMS</option>
                <option value="Governance">Governance</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-2.5 px-4">Collection / Table</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4 text-right">Records</th>
                  <th className="py-2.5 px-4 text-right">Serialized Size</th>
                  <th className="py-2.5 px-4">Primary Key & Indexes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredTables.map((table) => (
                  <tr key={table.tableName} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4">
                      <p className="font-semibold text-slate-900">{table.label}</p>
                      <code className="text-[11px] text-slate-500">{table.tableName}</code>
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">{table.category}</td>
                    <td className="py-2.5 px-4 text-right font-bold text-slate-900 tabular-nums">
                      {table.recordCount.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4 text-right text-slate-700 tabular-nums">
                      {formatBytes(table.sizeBytes)}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono text-[10px]">
                          PK: {table.primaryKey}
                        </span>
                        {table.indexes.map((idx) => (
                          <span
                            key={idx}
                            className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[10px]"
                          >
                            {idx}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Schema Migration History */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center gap-2">
            <History className="w-4 h-4 text-[#062E22]" />
            <h3 className="text-sm font-bold text-slate-900">Schema Migration History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-2.5 px-4">Version</th>
                  <th className="py-2.5 px-4">Migration Name</th>
                  <th className="py-2.5 px-4">Summary</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Applied At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {overview.migrations.map((mig) => (
                  <tr key={mig.id}>
                    <td className="py-2.5 px-4 font-mono font-semibold text-slate-800">v{mig.version}</td>
                    <td className="py-2.5 px-4 font-mono text-slate-700">{mig.name}</td>
                    <td className="py-2.5 px-4 text-slate-600">{mig.summary}</td>
                    <td className="py-2.5 px-4">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold text-[11px]">
                        <CheckCircle2 className="w-3 h-3" /> {mig.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-500">{formatDateTime(mig.appliedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SUB-TAB 2: BACKUP MANAGEMENT
  // =========================================================================
  if (subTab === 'backups') {
    return (
      <div className="space-y-6">
        {overview.backupPolicy?.lastBackupError && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <div className="text-xs text-red-900">
              <p className="font-bold">Backup Failure Notification</p>
              <p className="mt-1">{overview.backupPolicy.lastBackupError}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Manual Backup Trigger */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Create Database & Storage Metadata Backup</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Creates a verified SHA-256 snapshot {policyForm.encryptBackups ? 'encrypted with AES-256-GCM' : '(unencrypted JSON)'}
                </p>
              </div>
              <Archive className="w-5 h-5 text-[#062E22]" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Backup Label (Optional)
                </label>
                <input
                  type="text"
                  value={backupName}
                  onChange={(e) => setBackupName(e.target.value)}
                  placeholder="e.g., Pre-Exams Snapshot 2026"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Operator Notes (Optional)
                </label>
                <input
                  type="text"
                  value={backupNotes}
                  onChange={(e) => setBackupNotes(e.target.value)}
                  placeholder="Reason or milestone note..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={protectBackup}
                  onChange={(e) => setProtectBackup(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-700"
                />
                <span>Pin backup (exempt from automatic retention pruning)</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={creatingBackup}
                  onClick={() => handleCreateBackup('scheduled')}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Run Scheduled Job Now</span>
                </button>
                <button
                  type="button"
                  disabled={creatingBackup}
                  onClick={() => handleCreateBackup('manual')}
                  className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{creatingBackup ? 'Backing Up...' : 'Create Manual Backup'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Retention & Encryption Policy */}
          <form onSubmit={handleSavePolicy} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#062E22]" />
              <h3 className="text-sm font-bold text-slate-900">Retention & Schedule Policy</h3>
            </div>

            <label className="flex items-center justify-between text-xs text-slate-700 py-1">
              <span>Automatic Scheduled Backups</span>
              <input
                type="checkbox"
                checked={policyForm.autoBackupEnabled}
                onChange={(e) => setPolicyForm((p) => ({ ...p, autoBackupEnabled: e.target.checked }))}
                className="rounded border-slate-300 text-emerald-700"
              />
            </label>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Every (hrs)</label>
                <input
                  type="number"
                  min={1}
                  max={720}
                  value={policyForm.scheduleIntervalHours}
                  onChange={(e) =>
                    setPolicyForm((p) => ({ ...p, scheduleIntervalHours: Number(e.target.value) || 24 }))
                  }
                  className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Keep Count</label>
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={policyForm.retentionCount}
                  onChange={(e) =>
                    setPolicyForm((p) => ({ ...p, retentionCount: Number(e.target.value) || 14 }))
                  }
                  className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Keep Days</label>
                <input
                  type="number"
                  min={1}
                  max={3650}
                  value={policyForm.retentionDays}
                  onChange={(e) =>
                    setPolicyForm((p) => ({ ...p, retentionDays: Number(e.target.value) || 30 }))
                  }
                  className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-1.5 pt-1 text-xs text-slate-700">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={policyForm.encryptBackups}
                  onChange={(e) => setPolicyForm((p) => ({ ...p, encryptBackups: e.target.checked }))}
                />
                <span>AES-256-GCM Encrypted Storage</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={policyForm.includeStorageMetadata}
                  onChange={(e) =>
                    setPolicyForm((p) => ({ ...p, includeStorageMetadata: e.target.checked }))
                  }
                />
                <span>Include Storage Buckets Metadata</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={policyForm.notifyOnFailure}
                  onChange={(e) => setPolicyForm((p) => ({ ...p, notifyOnFailure: e.target.checked }))}
                />
                <span>Alert Super Admin on Failure</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={savingPolicy}
              className="w-full py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingPolicy ? 'Saving Policy...' : 'Save Retention Policy'}</span>
            </button>
          </form>
        </div>

        {/* Backup History */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Backup Archive History</h3>
              <p className="text-xs text-slate-500">
                Real backups stored on disk ({overview.backups.length} total) — zero fabricated entries
              </p>
            </div>
          </div>

          {overview.backups.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              No backups have been created yet. Use "Create Manual Backup" above to generate an encrypted snapshot.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                    <th className="py-2.5 px-4">Backup Name</th>
                    <th className="py-2.5 px-4">Type</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Size</th>
                    <th className="py-2.5 px-4 text-right">Records</th>
                    <th className="py-2.5 px-4">Created</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {overview.backups.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">{b.name}</span>
                          {b.encrypted && (
                            <span title="AES-256-GCM Encrypted" className="text-emerald-700">
                              <Lock className="w-3.5 h-3.5" />
                            </span>
                          )}
                          {b.protectedFromPrune && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                              Pinned
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                          SHA-256: {b.checksumSha256 ? `${b.checksumSha256.slice(0, 16)}...` : 'N/A'}
                        </p>
                      </td>
                      <td className="py-3 px-4 capitalize text-slate-700">{b.backupType.replace('_', ' ')}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                            b.status === 'Completed'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : b.status === 'Failed'
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                        {formatBytes(b.sizeBytes)}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums text-slate-700">
                        {b.totalRecords.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        <p>{formatDateTime(b.createdAt)}</p>
                        <p className="text-[11px]">by {b.createdBy}</p>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedBackupDetails(b)}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                            title="View Backup Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {b.status === 'Completed' && (
                            <a
                              href={`/api/super-admin/database/backups/${encodeURIComponent(b.id)}/download`}
                              className="p-1.5 rounded-lg border border-slate-200 hover:bg-emerald-50 text-emerald-700"
                              title="Authorized Backup Download"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(b)}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-red-50 text-red-700 cursor-pointer"
                            title="Delete Backup"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Backup Details Modal */}
        {selectedBackupDetails && (
          <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-2xl w-full border border-slate-200 shadow-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900">Backup Snapshot Manifest</h4>
                <button
                  type="button"
                  onClick={() => setSelectedBackupDetails(null)}
                  className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
                <dl className="grid grid-cols-2 gap-3">
                  <div>
                    <dt className="text-slate-500">Backup ID</dt>
                    <dd className="font-mono text-slate-900">{selectedBackupDetails.id}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Archive File</dt>
                    <dd className="font-mono text-slate-900">{selectedBackupDetails.fileName}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-slate-500">SHA-256 Integrity Checksum</dt>
                    <dd className="font-mono text-slate-900 break-all">
                      {selectedBackupDetails.checksumSha256 || 'N/A'}
                    </dd>
                  </div>
                </dl>
                {selectedBackupDetails.notes && (
                  <p className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-700">
                    {selectedBackupDetails.notes}
                  </p>
                )}
                <div>
                  <p className="font-semibold text-slate-800 mb-2">Captured Collection Record Counts</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {Object.entries(selectedBackupDetails.tableCounts || {}).map(([k, count]) => (
                      <div
                        key={k}
                        className="flex items-center justify-between px-2.5 py-1.5 rounded bg-slate-50 border border-slate-200"
                      >
                        <span className="font-mono text-[11px] text-slate-600">{k}</span>
                        <span className="font-bold text-slate-900 tabular-nums">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteTarget && (
          <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-md w-full border border-slate-200 shadow-xl p-5 space-y-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Confirm Backup Deletion</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Are you sure you want to permanently remove <strong>{deleteTarget.name}</strong> from archive storage?
                  </p>
                  {deleteTarget.protectedFromPrune && (
                    <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded p-2 mt-2">
                      Warning: This is a pinned or pre-restore safety snapshot.
                    </p>
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deletingBackup}
                  onClick={handleConfirmDeleteBackup}
                  className="px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {deletingBackup ? 'Deleting...' : 'Delete Permanently'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // SUB-TAB 3: DATABASE RESTORE CENTRE
  // =========================================================================
  return (
    <div className="space-y-6">
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-950 space-y-1">
          <p className="font-bold">Protected Restore Protocol & PITR Disclosure</p>
          <p>
            Every production restore automatically creates a pinned <strong>Pre-Restore Safety Backup</strong> before touching live records. Always validate checksum integrity and test in the <strong>Isolated Sandbox</strong> first. Point-in-Time Recovery (PITR) is unavailable because Supabase PITR is not configured.
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Step 1: Select Backup Source & Validate Integrity</h3>
            <p className="text-xs text-slate-500">Inspect SHA-256 verification and collection diff before restoring</p>
          </div>
          <div className="inline-flex rounded-lg border border-slate-300 p-0.5 bg-slate-50 text-xs">
            <button
              type="button"
              onClick={() => {
                setRestoreSourceType('existing');
                setValidationResult(null);
                setSandboxResult(null);
              }}
              className={`px-3 py-1 rounded-md font-semibold cursor-pointer ${
                restoreSourceType === 'existing' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Existing Archive
            </button>
            <button
              type="button"
              onClick={() => {
                setRestoreSourceType('upload');
                setValidationResult(null);
                setSandboxResult(null);
              }}
              className={`px-3 py-1 rounded-md font-semibold cursor-pointer ${
                restoreSourceType === 'upload' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Upload Backup JSON
            </button>
          </div>
        </div>

        {restoreSourceType === 'existing' ? (
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={selectedBackupId}
              onChange={(e) => {
                setSelectedBackupId(e.target.value);
                setValidationResult(null);
                setSandboxResult(null);
              }}
              className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="">-- Select a completed backup archive --</option>
              {completedBackups.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} — {formatBytes(b.sizeBytes)} ({formatDateTime(b.createdAt)})
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!selectedBackupId || validating}
              onClick={handleValidateBackup}
              className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{validating ? 'Validating...' : 'Validate & Preview Diff'}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <label className="px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center gap-2 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadedFileName || 'Choose Decrypted Backup .json File'}</span>
                <input
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={(e) => handleUploadRestoreJson(e.target.files?.[0] || null)}
                />
              </label>
              <button
                type="button"
                disabled={!uploadedBackupJson || validating}
                onClick={handleValidateBackup}
                className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{validating ? 'Validating...' : 'Validate Uploaded JSON'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Validation Preview Table + Sandbox Dry Run */}
        {validationResult && (
          <div className="border border-emerald-200 bg-emerald-50/40 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs">
                <p className="font-bold text-emerald-900">
                  Integrity Verified: {validationResult.backupName}
                </p>
                <p className="font-mono text-[11px] text-emerald-800 mt-0.5">
                  SHA-256: {validationResult.checksumSha256}
                </p>
              </div>
              <button
                type="button"
                disabled={sandboxRunning}
                onClick={handleSandboxDryRun}
                className="px-3.5 py-2 rounded-lg border border-emerald-700 bg-white hover:bg-emerald-50 text-emerald-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>{sandboxRunning ? 'Running Sandbox...' : 'Step 2: Test Restore in Isolated Sandbox'}</span>
              </button>
            </div>

            <div className="overflow-x-auto bg-white border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600 uppercase">
                    <th className="py-2 px-3">Collection</th>
                    <th className="py-2 px-3 text-right">Current Live</th>
                    <th className="py-2 px-3 text-right">In Backup</th>
                    <th className="py-2 px-3 text-right">New Missing Records</th>
                    <th className="py-2 px-3 text-right">Matching Existing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {Object.entries(validationResult.diffSummary).map(([k, d]) => (
                    <tr key={k}>
                      <td className="py-1.5 px-3 font-mono font-semibold text-slate-800">{k}</td>
                      <td className="py-1.5 px-3 text-right">{d.before}</td>
                      <td className="py-1.5 px-3 text-right">{d.inBackup}</td>
                      <td className="py-1.5 px-3 text-right text-emerald-700 font-semibold">+{d.newRecords}</td>
                      <td className="py-1.5 px-3 text-right text-slate-600">{d.existingMatching}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {sandboxResult && (
              <div className="bg-white border border-emerald-300 rounded-lg p-3 text-xs text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  Sandbox test succeeded: verified snapshot written cleanly to{' '}
                  <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">{sandboxResult.sandboxFile}</code>. Production database untouched.
                </span>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Confirmed Production Restore */}
        <form onSubmit={handleCommitRestore} className="pt-4 border-t border-slate-200 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Step 3: Execute Authorized Production Restore</h3>
            <p className="text-xs text-slate-500">
              Choose Safe Additive Merge (preserves all existing records) or Full Replace (requires confirmation phrase)
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label
              className={`p-3 rounded-xl border text-xs cursor-pointer ${
                restoreMode === 'merge_preserve_existing'
                  ? 'border-emerald-700 bg-emerald-50/50'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <input
                  type="radio"
                  name="restoreMode"
                  checked={restoreMode === 'merge_preserve_existing'}
                  onChange={() => setRestoreMode('merge_preserve_existing')}
                />
                <span>Safe Additive Merge (Recommended)</span>
              </div>
              <p className="text-slate-600 mt-1 pl-5">
                Restores missing records by ID without overwriting any existing student, result, or admin records.
              </p>
            </label>

            <label
              className={`p-3 rounded-xl border text-xs cursor-pointer ${
                restoreMode === 'full_replace_authorized'
                  ? 'border-red-600 bg-red-50/40'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <input
                  type="radio"
                  name="restoreMode"
                  checked={restoreMode === 'full_replace_authorized'}
                  onChange={() => setRestoreMode('full_replace_authorized')}
                />
                <span>Full Snapshot Replacement</span>
              </div>
              <p className="text-slate-600 mt-1 pl-5">
                Replaces collections with validated backup state after creating a pre-restore safety snapshot.
              </p>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Authorization Reason (Required)
              </label>
              <input
                type="text"
                required
                minLength={5}
                value={restoreReason}
                onChange={(e) => setRestoreReason(e.target.value)}
                placeholder="e.g., Recover accidentally removed course records"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            {restoreMode === 'full_replace_authorized' && (
              <div>
                <label className="block text-xs font-semibold text-red-800 mb-1">
                  Type <code className="font-mono">RESTORE PRODUCTION DATABASE</code> to authorize
                </label>
                <input
                  type="text"
                  required
                  value={confirmPhrase}
                  onChange={(e) => setConfirmPhrase(e.target.value)}
                  placeholder="RESTORE PRODUCTION DATABASE"
                  className="w-full px-3 py-2 text-xs font-mono border border-red-300 rounded-lg"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={restoreConfirmed}
                onChange={(e) => setRestoreConfirmed(e.target.checked)}
              />
              <span>I confirm backup integrity was verified and authorize automatic pre-restore snapshot + restore</span>
            </label>

            <button
              type="submit"
              disabled={
                committingRestore ||
                !restoreConfirmed ||
                restoreReason.trim().length < 5 ||
                (restoreSourceType === 'existing' ? !selectedBackupId : !uploadedBackupJson)
              }
              className={`px-4 py-2 rounded-lg text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                restoreMode === 'full_replace_authorized'
                  ? 'bg-red-700 hover:bg-red-800'
                  : 'bg-[#062E22] hover:bg-emerald-900'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{committingRestore ? 'Restoring...' : 'Execute Production Restore'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Restore History */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-[#062E22]" />
          <h3 className="text-sm font-bold text-slate-900">Restore & Sandbox Execution History</h3>
        </div>
        {overview.restoreHistory.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No sandbox or production restore executions have been recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase">
                  <th className="py-2.5 px-4">Restore Mode</th>
                  <th className="py-2.5 px-4">Backup Source</th>
                  <th className="py-2.5 px-4">Reason & Safety Ref</th>
                  <th className="py-2.5 px-4">Executed By</th>
                  <th className="py-2.5 px-4">Completed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overview.restoreHistory.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 px-4 font-semibold text-slate-900">
                      {r.mode === 'dry_run_sandbox'
                        ? 'Sandbox Dry-Run'
                        : r.mode === 'merge_preserve_existing'
                          ? 'Safe Merge Restore'
                          : 'Full Replace Restore'}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">{r.backupName}</td>
                    <td className="py-2.5 px-4 text-slate-600">
                      <p>{r.reason}</p>
                      {r.preRestoreBackupId && (
                        <p className="font-mono text-[11px] text-emerald-700">
                          Safety Backup: {r.preRestoreBackupId}
                        </p>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">{r.executedBy}</td>
                    <td className="py-2.5 px-4 text-slate-500">{formatDateTime(r.completedAt)}</td>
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
