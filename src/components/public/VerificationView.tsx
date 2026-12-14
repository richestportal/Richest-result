import React, { useState, useEffect } from 'react';
import {
  FileCheck,
  Search,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Building2,
  Calendar,
  Award,
  ExternalLink,
  Printer,
  QrCode
} from 'lucide-react';
import { QRCodeDisplay } from '../common/QRCodeDisplay';

export const VerificationView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [record, setRecord] = useState<any | null>(null);

  // Quick verification presets for test evaluator
  const quickSamples = [
    { label: 'Fatima Umar (Matric No)', code: 'RGCHST/NS/2025/0018' },
    { label: 'Transcript Code', code: 'TR-RGCHST-2025-99201' },
    { label: 'Zubaida Haruna (Admission App)', code: 'RGCHST/APP/2026/000101' },
    { label: 'Payment Receipt Ref', code: 'REC-2025-00812' }
  ];

  const handleVerify = async (codeToVerify?: string) => {
    const targetCode = (codeToVerify || query).trim();
    if (!targetCode) return;

    setLoading(true);
    setError(null);
    setRecord(null);

    try {
      const res = await fetch(`/api/verify/${encodeURIComponent(targetCode)}`);
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        setRecord(data);
      } else {
        setError('No verified institutional record found matching this reference code. Please verify the number and try again.');
      }
    } catch (err) {
      setError('Network error contacting verification server. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Title Header */}
        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-xs text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold uppercase tracking-wider border border-emerald-200">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Official Public Verification Gateway
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Institutional Document & Credential Verification
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Verify the authenticity of Student Identification Cards, Official Academic Transcripts, Provisional Admission Letters, and Bursary Payment Receipts issued by Rikiya Gerawa College of Health Sciences and Technology, Kano.
          </p>

          {/* Search Box */}
          <div className="max-w-xl mx-auto pt-4">
            <div className="flex gap-2">
              <div className="relative grow">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Enter Matric No, Transcript Code, Receipt No, or App No..."
                  className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 bg-slate-50 focus:bg-white"
                />
              </div>
              <button
                onClick={() => handleVerify()}
                disabled={loading}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2.5 rounded-xl text-xs shrink-0 shadow-xs transition-colors"
              >
                {loading ? 'Verifying...' : 'Verify Now'}
              </button>
            </div>

            {/* Quick Presets */}
            <div className="pt-3 flex flex-wrap items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <span>Quick Test Samples:</span>
              {quickSamples.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => { setQuery(s.code); handleVerify(s.code); }}
                  className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono font-medium transition-colors"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Verification Result Card */}
        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {record && (
          <div className={`bg-white rounded-2xl border-2 ${record.status === 'Revoked' || record.verified === false ? 'border-rose-500/60' : 'border-emerald-500/40'} p-6 sm:p-8 shadow-md space-y-6`}>
            {/* Header Badge */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${record.status === 'Revoked' || record.verified === false ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-800'}`}>
                  {record.status === 'Revoked' || record.verified === false ? (
                    <AlertCircle className="w-6 h-6 text-rose-600" />
                  ) : (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  )}
                </div>
                <div>
                  <span className={`text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded border ${record.status === 'Revoked' || record.verified === false ? 'bg-rose-50 text-rose-800 border-rose-200' : 'bg-emerald-50 text-emerald-800 border-emerald-200'}`}>
                    {record.status === 'Revoked' || record.verified === false
                      ? 'Document Revoked / Invalidated'
                      : 'Official Institutional Verification Passed'}
                  </span>
                  <h3 className="text-lg font-black text-slate-900 mt-1">
                    {record.documentType}
                  </h3>
                  {record.status === 'Revoked' && record.revokedReason && (
                    <p className="text-xs text-rose-700 mt-0.5">
                      Revocation Reason: {record.revokedReason}
                    </p>
                  )}
                </div>
              </div>

              <QRCodeDisplay text={`RGCHST-VERIFIED:${record.referenceNumber}`} size={85} />
            </div>

            {/* Verified Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-[11px] text-slate-400 font-semibold uppercase">Document Holder / Student</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{record.holderName}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-[11px] text-slate-400 font-semibold uppercase">Official Reference / Serial</p>
                <p className="text-sm font-mono font-bold text-emerald-800 mt-0.5">{record.referenceNumber}</p>
              </div>

              {record.programme && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[11px] text-slate-400 font-semibold uppercase">Academic Programme</p>
                  <p className="text-xs font-bold text-slate-900 mt-0.5">{record.programme}</p>
                </div>
              )}

              {record.cgpa !== undefined && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[11px] text-slate-400 font-semibold uppercase">Cumulative GPA / Classification</p>
                  <p className="text-xs font-bold text-slate-900 mt-0.5">{record.cgpa} ({record.academicStanding})</p>
                </div>
              )}

              {record.amount && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[11px] text-slate-400 font-semibold uppercase">Amount Paid & Purpose</p>
                  <p className="text-xs font-bold text-slate-900 mt-0.5">{record.amount} • {record.purpose}</p>
                </div>
              )}

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-[11px] text-slate-400 font-semibold uppercase">Authorizing Unit / Signatory</p>
                <p className="text-xs font-semibold text-slate-900 mt-0.5">{record.verifiedBy}</p>
              </div>
            </div>

            {/* Official Security Watermark Notice */}
            <div className="p-4 rounded-xl bg-emerald-950 text-emerald-100 text-xs flex items-center justify-between">
              <div className="space-y-0.5">
                <p className="font-bold text-white">Registry & Academic Affairs Authenticated</p>
                <p className="text-[11px] text-emerald-300">
                  This electronic confirmation represents the primary verified record stored on the RGCHST College Central Database.
                </p>
              </div>
              <button
                onClick={() => window.print()}
                className="bg-emerald-800 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 shrink-0 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Confirmation</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
