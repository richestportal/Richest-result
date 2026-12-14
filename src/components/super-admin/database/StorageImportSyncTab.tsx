import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  FileDown,
  FileSpreadsheet,
  FolderOpen,
  HardDrive,
  Link2,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  Wifi
} from 'lucide-react';
import { StorageAccessLevel, StorageBucketKey, StorageBucketPolicy } from '../../../types';
import { DatabaseOverviewPayload } from '../types';

interface Props {
  subTab: 'storage' | 'import_export' | 'cbt_sync';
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

export const StorageImportSyncTab: React.FC<Props> = ({
  subTab,
  overview,
  onRefresh,
  onBanner
}) => {
  // Storage filters & upload state
  const [bucketFilter, setBucketFilter] = useState<'ALL' | StorageBucketKey>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [fileSearch, setFileSearch] = useState('');
  const [uploadBucket, setUploadBucket] = useState<StorageBucketKey>('institutional_media');
  const [uploadProtected, setUploadProtected] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [savingBucketKey, setSavingBucketKey] = useState<string | null>(null);
  const [signedLinkInfo, setSignedLinkInfo] = useState<{ fileName: string; signedUrl: string; expiresAt: string } | null>(null);

  // Import/Export state
  const [importTarget, setImportTarget] = useState<'students' | 'courses' | 'cbtQuestions'>('students');
  const [importFormat, setImportFormat] = useState<'csv' | 'json'>('csv');
  const [importFileName, setImportFileName] = useState('');
  const [importContent, setImportContent] = useState('');
  const [previewingImport, setPreviewingImport] = useState(false);
  const [committingImport, setCommittingImport] = useState(false);
  const [importConfirmed, setImportConfirmed] = useState(false);
  const [importPreview, setImportPreview] = useState<{
    summary: { totalRows: number; validCount: number; duplicateCount: number; errorCount: number };
    validRowsPreview: any[];
    duplicates: Array<{ rowNumber: number; identifier: string; reason: string }>;
    errors: Array<{ rowNumber: number; reason: string }>;
  } | null>(null);

  // CBT Sync state
  const [retryingSync, setRetryingSync] = useState(false);

  const filteredFiles = useMemo(() => {
    const q = fileSearch.trim().toLowerCase();
    return overview.storage.files.filter((f) => {
      if (bucketFilter !== 'ALL' && f.bucket !== bucketFilter) return false;
      if (typeFilter !== 'ALL' && f.category !== typeFilter) return false;
      if (!q) return true;
      return (
        f.fileName.toLowerCase().includes(q) ||
        f.originalName.toLowerCase().includes(q) ||
        f.uploadedBy.toLowerCase().includes(q) ||
        (f.linkedEntityType || '').toLowerCase().includes(q)
      );
    });
  }, [overview.storage.files, bucketFilter, typeFilter, fileSearch]);

  const handleUploadLocalFile = (file: File | null) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      onBanner('error', 'Selected file exceeds the 5 MB upload ceiling.');
      return;
    }
    setUploadingFile(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch('/api/super-admin/storage/files', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bucket: uploadBucket,
            fileName: file.name,
            mimeType: file.type || 'application/octet-stream',
            base64Data: String(reader.result || ''),
            isProtected: uploadProtected
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'File upload failed.');
        await onRefresh();
        onBanner('success', `Uploaded "${data.file.fileName}" to ${uploadBucket}.`);
      } catch (err: any) {
        onBanner('error', err?.message || 'Could not upload file.');
      } finally {
        setUploadingFile(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateBucketPolicy = async (
    bucket: StorageBucketPolicy,
    patch: Partial<Pick<StorageBucketPolicy, 'accessLevel' | 'allowUpload' | 'allowDelete'>>
  ) => {
    setSavingBucketKey(bucket.key);
    try {
      const res = await fetch(`/api/super-admin/storage/buckets/${encodeURIComponent(bucket.key)}/policy`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessLevel: patch.accessLevel ?? bucket.accessLevel,
          allowUpload: patch.allowUpload ?? bucket.allowUpload,
          allowDelete: patch.allowDelete ?? bucket.allowDelete
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update bucket policy.');
      await onRefresh();
      onBanner('success', `Updated permissions for "${bucket.label}".`);
    } catch (err: any) {
      onBanner('error', err?.message || 'Permission update failed.');
    } finally {
      setSavingBucketKey(null);
    }
  };

  const handleGenerateSignedUrl = async (fileId: string, fileName: string) => {
    try {
      const res = await fetch(
        `/api/super-admin/storage/files/${encodeURIComponent(fileId)}/signed-url?ttlMinutes=15`,
        { credentials: 'include' }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate signed URL.');
      setSignedLinkInfo({
        fileName,
        signedUrl: `${window.location.origin}${data.signedUrl}`,
        expiresAt: data.expiresAt
      });
      onBanner('success', `Generated 15-minute signed download URL for "${fileName}".`);
    } catch (err: any) {
      onBanner('error', err?.message || 'Failed to generate signed link.');
    }
  };

  const handleDeleteStorageFile = async (fileId: string, fileName: string) => {
    try {
      const res = await fetch(
        `/api/super-admin/storage/files/${encodeURIComponent(fileId)}?confirmed=true`,
        {
          method: 'DELETE',
          credentials: 'include'
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not delete file.');
      await onRefresh();
      onBanner('success', `Deleted "${fileName}" cleanly.`);
    } catch (err: any) {
      onBanner('error', err?.message || 'Deletion blocked.');
    }
  };

  const handleLoadImportFile = (file: File | null) => {
    if (!file) return;
    setImportFileName(file.name);
    if (file.name.toLowerCase().endsWith('.json')) setImportFormat('json');
    else setImportFormat('csv');
    const reader = new FileReader();
    reader.onload = () => {
      setImportContent(String(reader.result || ''));
      setImportPreview(null);
      setImportConfirmed(false);
    };
    reader.readAsText(file);
  };

  const handlePreviewImport = async () => {
    setPreviewingImport(true);
    setImportPreview(null);
    setImportConfirmed(false);
    try {
      const res = await fetch('/api/super-admin/database/import/preview', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target: importTarget,
          format: importFormat,
          content: importContent
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Preview validation failed.');
      setImportPreview({
        summary: data.summary,
        validRowsPreview: data.validRowsPreview,
        duplicates: data.duplicates,
        errors: data.errors
      });
      onBanner(
        'success',
        `Validated ${data.summary.totalRows} row(s): ${data.summary.validCount} ready, ${data.summary.duplicateCount} duplicate(s), ${data.summary.errorCount} invalid.`
      );
    } catch (err: any) {
      onBanner('error', err?.message || 'Import validation failed.');
    } finally {
      setPreviewingImport(false);
    }
  };

  const handleCommitImport = async () => {
    setCommittingImport(true);
    try {
      const res = await fetch('/api/super-admin/database/import/commit', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target: importTarget,
          format: importFormat,
          content: importContent,
          fileName: importFileName || 'manual_paste',
          confirmed: importConfirmed
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Import commit failed.');
      setImportContent('');
      setImportFileName('');
      setImportPreview(null);
      setImportConfirmed(false);
      await onRefresh();
      onBanner('success', `Successfully imported ${data.importedCount} ${importTarget} record(s).`);
    } catch (err: any) {
      onBanner('error', err?.message || 'Could not import records.');
    } finally {
      setCommittingImport(false);
    }
  };

  const handleRetryCbtSync = async () => {
    setRetryingSync(true);
    try {
      const res = await fetch('/api/super-admin/database/cbt-sync/retry', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sync retry failed.');
      await onRefresh();
      onBanner('success', data.syncRun?.details || 'Synchronization cycle completed.');
    } catch (err: any) {
      onBanner('error', err?.message || 'CBT sync retry failed.');
    } finally {
      setRetryingSync(false);
    }
  };

  // =========================================================================
  // SUB-TAB 4: STORAGE MANAGEMENT
  // =========================================================================
  if (subTab === 'storage') {
    return (
      <div className="space-y-6">
        {/* Bucket Summary & Access Permission Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {overview.storage.buckets.map((bucket) => (
            <div key={bucket.key} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{bucket.label}</h4>
                  <code className="text-[11px] text-slate-500">{bucket.key}</code>
                </div>
                <span className="text-xs font-bold text-[#062E22] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded tabular-nums">
                  {bucket.fileCount} files
                </span>
              </div>
              <p className="text-xs text-slate-600">{bucket.description}</p>
              <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
                <span>Volume: {formatBytes(bucket.totalSizeBytes)}</span>
                <select
                  disabled={savingBucketKey === bucket.key}
                  value={bucket.accessLevel}
                  onChange={(e) =>
                    handleUpdateBucketPolicy(bucket, { accessLevel: e.target.value as StorageAccessLevel })
                  }
                  className="px-2 py-1 text-[11px] border border-slate-300 rounded bg-white font-semibold text-slate-700"
                >
                  <option value="private_super_admin">Super Admin Private</option>
                  <option value="authenticated_portal">Authenticated Portal</option>
                  <option value="public_read_only">Public Read-Only</option>
                </select>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-700">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={savingBucketKey === bucket.key}
                    checked={bucket.allowUpload}
                    onChange={(e) => handleUpdateBucketPolicy(bucket, { allowUpload: e.target.checked })}
                  />
                  <span>Allow Uploads</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={savingBucketKey === bucket.key}
                    checked={bucket.allowDelete}
                    onChange={(e) => handleUpdateBucketPolicy(bucket, { allowDelete: e.target.checked })}
                  />
                  <span>Allow Deletes</span>
                </label>
              </div>
            </div>
          ))}
        </div>

        {/* Upload Control Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Upload Institutional File to Bucket</h3>
            <p className="text-xs text-slate-500">
              Validated uploads (PNG, JPG, WEBP, SVG, PDF, CSV, JSON — max 5 MB)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={uploadBucket}
              onChange={(e) => setUploadBucket(e.target.value as StorageBucketKey)}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              {overview.storage.buckets.map((b) => (
                <option key={b.key} value={b.key}>
                  {b.label}
                </option>
              ))}
            </select>
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={uploadProtected}
                onChange={(e) => setUploadProtected(e.target.checked)}
              />
              <span>Protect File</span>
            </label>
            <label className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploadingFile ? 'Uploading...' : 'Select & Upload File'}</span>
              <input
                type="file"
                disabled={uploadingFile}
                className="hidden"
                onChange={(e) => handleUploadLocalFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>
        </div>

        {signedLinkInfo && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="min-w-0">
              <p className="font-bold text-emerald-900">
                Time-Limited Signed URL for "{signedLinkInfo.fileName}" (expires {formatDateTime(signedLinkInfo.expiresAt)})
              </p>
              <code className="block truncate text-[11px] text-emerald-800 mt-1">{signedLinkInfo.signedUrl}</code>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(signedLinkInfo.signedUrl);
                  onBanner('success', 'Signed download URL copied to clipboard.');
                }}
                className="px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-800 font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" /> Copy
              </button>
              <a
                href={signedLinkInfo.signedUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-lg bg-[#062E22] text-white font-semibold inline-flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> Open
              </a>
            </div>
          </div>
        )}

        {/* Unified Storage File Explorer */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-[#062E22]" />
              <h3 className="text-sm font-bold text-slate-900">
                Storage Objects ({filteredFiles.length} of {overview.storage.totalFiles})
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={fileSearch}
                  onChange={(e) => setFileSearch(e.target.value)}
                  placeholder="Search files..."
                  className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <select
                value={bucketFilter}
                onChange={(e) => setBucketFilter(e.target.value as any)}
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="ALL">All Buckets</option>
                {overview.storage.buckets.map((b) => (
                  <option key={b.key} value={b.key}>
                    {b.label}
                  </option>
                ))}
              </select>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="ALL">All Types</option>
                <option value="image">Images</option>
                <option value="pdf">PDF / Receipts</option>
                <option value="document">Documents</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase">
                  <th className="py-2.5 px-4">File Object</th>
                  <th className="py-2.5 px-4">Bucket</th>
                  <th className="py-2.5 px-4">Origin / Guard</th>
                  <th className="py-2.5 px-4 text-right">Size</th>
                  <th className="py-2.5 px-4">Uploaded</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredFiles.slice(0, 80).map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4">
                      <p className="font-semibold text-slate-900">{f.originalName}</p>
                      <code className="text-[11px] text-slate-500">
                        {f.fileName} · {f.mimeType}
                      </code>
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">{f.bucket}</td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                          f.source === 'linked_record'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : f.isProtected
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {(f.source === 'linked_record' || f.isProtected) && <Lock className="w-3 h-3" />}
                        {f.source === 'linked_record'
                          ? `DB Linked (${f.linkedEntityType})`
                          : f.isProtected
                            ? 'Uploaded (Protected)'
                            : 'Uploaded File'}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                      {formatBytes(f.sizeBytes)}
                    </td>
                    <td className="py-2.5 px-4 text-slate-500">
                      <p>{formatDateTime(f.uploadedAt)}</p>
                      <p className="text-[11px]">{f.uploadedBy}</p>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleGenerateSignedUrl(f.id, f.fileName)}
                          className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                          title="Generate Signed Download URL"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={`/api/super-admin/storage/files/${encodeURIComponent(f.id)}/download`}
                          className="p-1.5 rounded-lg border border-slate-200 hover:bg-emerald-50 text-emerald-700"
                          title="Authorized Download"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                        {f.source === 'uploaded_file' && (
                          <button
                            type="button"
                            onClick={() => handleDeleteStorageFile(f.id, f.fileName)}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-red-50 text-red-700 cursor-pointer"
                            title="Delete Uploaded File"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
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
  // SUB-TAB 5: DATA IMPORT & EXPORT
  // =========================================================================
  if (subTab === 'import_export') {
    const exportDatasets = [
      { key: 'students', label: 'Student Registry', desc: 'Matric numbers, names, programmes, sessions & levels', supportsCsv: true },
      { key: 'academic', label: 'Academic & Courses', desc: 'Faculties, departments, programmes & course curriculum', supportsCsv: true },
      { key: 'examinations', label: 'CBT Examinations', desc: 'CBT exams, schedules, question counts & attempt metadata', supportsCsv: true },
      { key: 'results', label: 'Academic Results', desc: 'CA scores, exam scores, total scores, grades & approval state', supportsCsv: true },
      { key: 'document_metadata', label: 'Document Metadata', desc: 'Issued admission letters, statements, certificates & ID refs', supportsCsv: true },
      { key: 'full_backup', label: 'Full Database Snapshot', desc: 'Complete authenticated institutional database JSON archive', supportsCsv: false }
    ];

    return (
      <div className="space-y-6">
        {/* Authorized Data Export Grid */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <FileDown className="w-4 h-4 text-[#062E22]" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">Authorized Institutional Data Export</h3>
              <p className="text-xs text-slate-500">All exports are Super Admin authenticated and recorded in the audit log</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {exportDatasets.map((ds) => (
              <div key={ds.key} className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">{ds.label}</h4>
                  <p className="text-[11px] text-slate-500 mt-1">{ds.desc}</p>
                </div>
                <div className="flex items-center gap-2">
                  {ds.supportsCsv && (
                    <a
                      href={`/api/super-admin/database/export?dataset=${ds.key}&format=csv`}
                      className="flex-1 py-1.5 px-3 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" /> CSV
                    </a>
                  )}
                  <a
                    href={`/api/super-admin/database/export?dataset=${ds.key}&format=json`}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-[#062E22] hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> JSON
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Validated Import Pipeline */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Upload className="w-4 h-4 text-[#062E22]" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">Validated CSV / JSON Import Pipeline</h3>
              <p className="text-xs text-slate-500">
                Validates required fields, flags invalid rows, blocks duplicate keys, and previews before commit
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Target Collection</label>
              <select
                value={importTarget}
                onChange={(e) => {
                  setImportTarget(e.target.value as any);
                  setImportPreview(null);
                }}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="students">Student Records (matricNumber, fullName, email)</option>
                <option value="courses">Course List (code, title, creditUnits, level, semester)</option>
                <option value="cbtQuestions">CBT Question Bank (courseCode, questionText, optionA..D, correctOptionIndex)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Source Format</label>
              <select
                value={importFormat}
                onChange={(e) => {
                  setImportFormat(e.target.value as any);
                  setImportPreview(null);
                }}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="csv">CSV (.csv)</option>
                <option value="json">JSON (.json)</option>
              </select>
            </div>

            <div className="flex items-end">
              <label className="w-full py-2 px-3 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center justify-center gap-2 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span className="truncate">{importFileName || 'Load CSV / JSON File'}</span>
                <input
                  type="file"
                  accept=".csv,.json,text/csv,application/json"
                  className="hidden"
                  onChange={(e) => handleLoadImportFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Paste or Edit Import Payload
            </label>
            <textarea
              rows={5}
              value={importContent}
              onChange={(e) => {
                setImportContent(e.target.value);
                setImportPreview(null);
              }}
              placeholder={
                importTarget === 'students'
                  ? 'matricNumber,fullName,email,level\nRIGCHEST/26A/CHEW/201,Amina Bello,amina.bello@student.richest.edu.ng,100'
                  : importTarget === 'courses'
                    ? 'code,title,creditUnits,level,semester,departmentId\nCHE199,Rural Health Fieldwork,2,100,2,dept-chew'
                    : 'courseCode,questionText,optionA,optionB,optionC,optionD,correctOptionIndex\nCHE101,Primary healthcare priority?,Curative only,Preventive & promotive,Surgery only,None,1'
              }
              className="w-full p-3 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={!importContent.trim() || previewingImport}
              onClick={handlePreviewImport}
              className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{previewingImport ? 'Validating...' : 'Validate & Preview Import'}</span>
            </button>
          </div>

          {importPreview && (
            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-white border border-slate-200 rounded-lg p-3">
                  <span className="text-slate-500">Total Parsed</span>
                  <p className="text-lg font-bold text-slate-900 tabular-nums">{importPreview.summary.totalRows}</p>
                </div>
                <div className="bg-white border border-emerald-200 rounded-lg p-3">
                  <span className="text-emerald-700">Valid New Rows</span>
                  <p className="text-lg font-bold text-emerald-700 tabular-nums">{importPreview.summary.validCount}</p>
                </div>
                <div className="bg-white border border-amber-200 rounded-lg p-3">
                  <span className="text-amber-700">Duplicates Skipped</span>
                  <p className="text-lg font-bold text-amber-700 tabular-nums">{importPreview.summary.duplicateCount}</p>
                </div>
                <div className="bg-white border border-red-200 rounded-lg p-3">
                  <span className="text-red-700">Invalid Rows</span>
                  <p className="text-lg font-bold text-red-700 tabular-nums">{importPreview.summary.errorCount}</p>
                </div>
              </div>

              {(importPreview.duplicates.length > 0 || importPreview.errors.length > 0) && (
                <div className="bg-white border border-amber-200 rounded-lg p-3 text-xs space-y-1.5 max-h-40 overflow-y-auto">
                  {importPreview.duplicates.map((d, i) => (
                    <p key={`dup-${i}`} className="text-amber-800">
                      Row {d.rowNumber} ({d.identifier}): {d.reason}
                    </p>
                  ))}
                  {importPreview.errors.map((er, i) => (
                    <p key={`err-${i}`} className="text-red-700">
                      Row {er.rowNumber}: {er.reason}
                    </p>
                  ))}
                </div>
              )}

              {importPreview.summary.validCount > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={importConfirmed}
                      onChange={(e) => setImportConfirmed(e.target.checked)}
                    />
                    <span>
                      Confirm importing {importPreview.summary.validCount} valid record(s) without overwriting existing data
                    </span>
                  </label>
                  <button
                    type="button"
                    disabled={!importConfirmed || committingImport}
                    onClick={handleCommitImport}
                    className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-900 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {committingImport ? 'Importing...' : `Commit ${importPreview.summary.validCount} Valid Record(s)`}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // SUB-TAB 6: CBT OFFLINE / ONLINE SYNCHRONIZATION MONITOR
  // =========================================================================
  const sync = overview.cbtSync;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs font-medium text-slate-500">Online CBT Engine</span>
          <p className="mt-1 text-base font-bold text-slate-900 flex items-center gap-1.5">
            <Wifi className={`w-4 h-4 ${sync.onlineEnabled ? 'text-emerald-700' : 'text-slate-400'}`} />
            {sync.onlineEnabled ? 'Active' : 'Paused'}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs font-medium text-slate-500">Pending Sync</span>
          <p className="mt-1 text-2xl font-bold text-amber-700 tabular-nums">{sync.pendingCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs font-medium text-slate-500">Synced Attempts</span>
          <p className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">{sync.syncedCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs font-medium text-slate-500">Failed / Conflicts</span>
          <p className="mt-1 text-2xl font-bold text-red-700 tabular-nums">{sync.failedCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs font-medium text-slate-500">Last Successful Sync</span>
          <p className="mt-1 text-xs font-semibold text-slate-900">{formatDateTime(sync.lastSuccessfulSyncAt)}</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#062E22] shrink-0 mt-0.5" />
          <div className="text-xs text-slate-700">
            <p className="font-bold text-slate-900">Zero-Data-Loss Offline Synchronization Guarantee</p>
            <p className="mt-0.5">
              Pending and failed offline CBT submissions are permanently preserved until safely reconciled. Duplicate student submissions are quarantined for review rather than overwritten.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={retryingSync}
          onClick={handleRetryCbtSync}
          className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${retryingSync ? 'animate-spin' : ''}`} />
          <span>{retryingSync ? 'Retrying Sync...' : 'Retry CBT Synchronization'}</span>
        </button>
      </div>

      {/* Pending & Failed Records Queues */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Pending Offline Queue ({sync.pendingRecords.length})</h3>
          </div>
          {sync.pendingRecords.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">No pending offline CBT submissions.</div>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {sync.pendingRecords.map((rec) => (
                <div key={rec.id} className="p-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-900">{rec.studentName}</p>
                    <p className="text-slate-500 font-mono text-[11px]">
                      {rec.matricNumber} · Exam {rec.examId}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold text-[11px]">
                    Pending Sync
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Sync Errors & Conflicts ({sync.failedRecords.length})</h3>
          </div>
          {sync.failedRecords.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">Zero failed synchronization records.</div>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {sync.failedRecords.map((rec) => (
                <div key={rec.id} className="p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-slate-900">
                      {rec.studentName} ({rec.matricNumber})
                    </p>
                    <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 font-semibold text-[11px]">
                      Preserved Failed
                    </span>
                  </div>
                  <p className="text-red-700 text-[11px]">{rec.incidentSummary || 'Unresolved exam/student mismatch'}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sync Run History */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center gap-2">
          <HardDrive className="w-4 h-4 text-[#062E22]" />
          <h3 className="text-sm font-bold text-slate-900">CBT Synchronization History</h3>
        </div>
        {sync.syncHistory.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No manual or batch sync reconciliation runs recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase">
                  <th className="py-2.5 px-4">Triggered At</th>
                  <th className="py-2.5 px-4">Operator</th>
                  <th className="py-2.5 px-4 text-right">Synced</th>
                  <th className="py-2.5 px-4 text-right">Failed</th>
                  <th className="py-2.5 px-4 text-right">Duplicates</th>
                  <th className="py-2.5 px-4">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {sync.syncHistory.map((run) => (
                  <tr key={run.id}>
                    <td className="py-2.5 px-4 text-slate-600">{formatDateTime(run.triggeredAt)}</td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900">{run.triggeredBy}</td>
                    <td className="py-2.5 px-4 text-right font-bold text-emerald-700">{run.syncedCount}</td>
                    <td className="py-2.5 px-4 text-right font-bold text-red-700">{run.failedCount}</td>
                    <td className="py-2.5 px-4 text-right text-amber-700">{run.skippedDuplicates}</td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          run.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : run.status === 'Partial'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {run.status}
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
