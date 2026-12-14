import React, { useState } from 'react';
import {
  Download,
  Upload,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ImportPreviewPayload } from './types';

interface StudentImportExportViewProps {
  activeFiltersQuery: string;
  onImportCommitted: () => Promise<void>;
}

export const StudentImportExportView: React.FC<StudentImportExportViewProps> = ({
  activeFiltersQuery,
  onImportCommitted
}) => {
  const { token, handleSessionExpired, handleUnauthorized } = useAuth();
  const [downloading, setDownloading] = useState<'csv' | 'xlsx' | 'tpl-csv' | 'tpl-xlsx' | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [preview, setPreview] = useState<ImportPreviewPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const downloadAuthenticatedFile = async (
    url: string,
    defaultFileName: string,
    mode: 'csv' | 'xlsx' | 'tpl-csv' | 'tpl-xlsx'
  ) => {
    setError(null);
    setSuccessMsg(null);
    setDownloading(mode);
    try {
      const res = await fetch(url, {
        method: 'GET',
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (res.status === 403) {
        handleUnauthorized();
        return;
      }
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        setError(errBody.error || 'Failed to generate download file.');
        return;
      }
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objUrl;
      anchor.download = defaultFileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objUrl);
      setSuccessMsg(`Downloaded ${defaultFileName} successfully.`);
    } catch (err: any) {
      setError(err?.message || 'Unable to export spreadsheet.');
    } finally {
      setDownloading(null);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError(null);
    setSuccessMsg(null);
    setPreview(null);

    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.csv') && !lower.endsWith('.xlsx')) {
      setError('Unsupported file type. Please upload a .csv or .xlsx Excel workbook.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('File size exceeds the 5 MB safety limit.');
      return;
    }

    setPreviewLoading(true);
    try {
      const base64: string = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read selected file.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/super-admin/students/import/preview', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          fileName: file.name,
          fileContentBase64: base64
        })
      });

      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (res.status === 403) {
        handleUnauthorized();
        return;
      }
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(payload.error || 'Failed to validate uploaded spreadsheet.');
        return;
      }
      setPreview(payload);
    } catch (err: any) {
      setError(err?.message || 'Error reading spreadsheet file.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleConfirmCommit = async () => {
    if (!preview) return;
    setCommitting(true);
    setError(null);
    try {
      const validRows = preview.rows.filter((r) => r.validationStatus === 'valid');
      const res = await fetch('/api/super-admin/students/import/commit', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          confirmed: true,
          fileName: preview.fileName,
          rows: validRows
        })
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (res.status === 403) {
        handleUnauthorized();
        return;
      }
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(payload.error || 'Failed to import student records.');
        return;
      }
      setConfirmOpen(false);
      setPreview(null);
      setSuccessMsg(
        payload.message || `Imported ${payload.importedCount} student record(s) cleanly.`
      );
      await onImportCommitted();
    } catch (err: any) {
      setError(err?.message || 'Import commit failed.');
    } finally {
      setCommitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Export Control Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Export Student Records</h3>
              <p className="text-xs text-slate-500 mt-1">
                Download verified student profiles matching your current registry filters in Excel (.xlsx) or UTF-8 CSV format.
              </p>
            </div>
            <FileSpreadsheet className="w-5 h-5 text-emerald-800 shrink-0" />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              disabled={downloading !== null}
              onClick={() =>
                downloadAuthenticatedFile(
                  `/api/super-admin/students/export?format=xlsx${activeFiltersQuery ? `&${activeFiltersQuery}` : ''}`,
                  'richest_students_export.xlsx',
                  'xlsx'
                )
              }
              className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloading === 'xlsx' ? 'Exporting Excel...' : 'Export Excel (.xlsx)'}</span>
            </button>

            <button
              type="button"
              disabled={downloading !== null}
              onClick={() =>
                downloadAuthenticatedFile(
                  `/api/super-admin/students/export?format=csv${activeFiltersQuery ? `&${activeFiltersQuery}` : ''}`,
                  'richest_students_export.csv',
                  'csv'
                )
              }
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloading === 'csv' ? 'Exporting CSV...' : 'Export CSV (.csv)'}</span>
            </button>
          </div>
        </div>

        {/* Import Template & Upload Control Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Validated Import Centre</h3>
              <p className="text-xs text-slate-500 mt-1">
                Upload a CSV or Excel (.xlsx) file to validate column structure, detect duplicate registration numbers, and preview records before saving.
              </p>
            </div>
            <Upload className="w-5 h-5 text-emerald-800 shrink-0" />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <label className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer">
              {previewLoading ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{previewLoading ? 'Validating File...' : 'Upload & Preview (.csv / .xlsx)'}</span>
              <input
                type="file"
                accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                onChange={handleFileUpload}
                disabled={previewLoading}
                className="hidden"
              />
            </label>

            <button
              type="button"
              disabled={downloading !== null}
              onClick={() =>
                downloadAuthenticatedFile(
                  '/api/super-admin/students/template?format=xlsx',
                  'richest_student_import_template.xlsx',
                  'tpl-xlsx'
                )
              }
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Template (.xlsx)
            </button>

            <button
              type="button"
              disabled={downloading !== null}
              onClick={() =>
                downloadAuthenticatedFile(
                  '/api/super-admin/students/template?format=csv',
                  'richest_student_import_template.csv',
                  'tpl-csv'
                )
              }
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Template (.csv)
            </button>
          </div>
        </div>
      </div>

      {/* Preview Table */}
      {preview && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Import Validation Preview · {preview.fileName}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                Total: {preview.summary.totalRows} · Ready: {preview.summary.validCount} · Duplicates:{' '}
                {preview.summary.duplicateCount} · Errors: {preview.summary.errorCount}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Discard Preview
              </button>
              <button
                type="button"
                disabled={preview.summary.validCount === 0}
                onClick={() => setConfirmOpen(true)}
                className="px-4 py-1.5 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                Confirm & Import ({preview.summary.validCount})
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                  <th className="py-2.5 px-3">Row</th>
                  <th className="py-2.5 px-3">Validation</th>
                  <th className="py-2.5 px-3">Reg. Number</th>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">Email</th>
                  <th className="py-2.5 px-3">Course / Level / Session</th>
                  <th className="py-2.5 px-3">Issues Detected</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {preview.rows.map((row) => (
                  <tr
                    key={row.rowNumber}
                    className={
                      row.validationStatus === 'valid'
                        ? 'bg-white'
                        : row.validationStatus === 'duplicate'
                          ? 'bg-amber-50/50'
                          : 'bg-red-50/50'
                    }
                  >
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-500">{row.rowNumber}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {row.validationStatus === 'valid' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-800 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Ready
                        </span>
                      ) : row.validationStatus === 'duplicate' ? (
                        <span className="inline-flex items-center gap-1 text-amber-800 font-semibold">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Duplicate
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-red-700 font-semibold">
                          <XCircle className="w-3.5 h-3.5" />
                          Error
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-900">
                      {row.matricNumber || '—'}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{row.fullName || '—'}</td>
                    <td className="py-2.5 px-3 text-slate-600">{row.email || '—'}</td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {row.programmeLabel} · {row.level}L · {row.session}
                    </td>
                    <td className="py-2.5 px-3 text-red-800">
                      {row.errors.length === 0 ? (
                        <span className="text-slate-400">None</span>
                      ) : (
                        row.errors.join(' ')
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {confirmOpen && preview && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-slate-900">Confirm Student Import</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              You are about to import{' '}
              <strong className="text-slate-900">{preview.summary.validCount}</strong> verified new student record(s) from{' '}
              <span className="font-mono">{preview.fileName}</span>.{' '}
              {preview.summary.duplicateCount + preview.summary.errorCount > 0 &&
                `${preview.summary.duplicateCount + preview.summary.errorCount} duplicate or invalid row(s) will be skipped automatically without overwriting existing records.`}
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={committing}
                onClick={() => setConfirmOpen(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={committing}
                onClick={handleConfirmCommit}
                className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {committing ? 'Importing...' : 'Proceed with Import'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
