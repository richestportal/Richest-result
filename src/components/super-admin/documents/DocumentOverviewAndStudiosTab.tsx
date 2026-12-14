import React, { useEffect, useState, useMemo } from 'react';
import {
  FileText,
  Award,
  CreditCard,
  FileCheck2,
  Clock,
  Printer,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Eye,
  RotateCw,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import {
  DocumentTypeKey,
  GeneratedDocumentRecord
} from '../../../types';
import {
  DocumentPreviewSourcePayload,
  DocumentsOverviewPayload
} from '../types';
import { OfficialDocumentRenderer } from './OfficialDocumentRenderer';

export type DocumentSubTab =
  | 'overview'
  | 'admission_letter'
  | 'statement_of_results'
  | 'school_certificate'
  | 'student_id_card'
  | 'templates'
  | 'preview'
  | 'verification'
  | 'history';

const DOCUMENT_LABELS: Record<DocumentTypeKey, string> = {
  admission_letter: 'Admission Letter',
  statement_of_results: 'Statement of Results',
  school_certificate: 'School Certificate',
  student_id_card: 'Student ID Card'
};

interface Props {
  mode: 'overview' | 'admission_letter' | 'statement_of_results' | 'school_certificate' | 'student_id_card' | 'preview';
  overview: DocumentsOverviewPayload;
  selectedDocPreview: GeneratedDocumentRecord | null;
  onGenerated: (doc: GeneratedDocumentRecord) => void;
  onSelectPreviewDoc: (doc: GeneratedDocumentRecord) => void;
  onOpenSubTab: (tab: DocumentSubTab) => void;
}

export const DocumentOverviewAndStudiosTab: React.FC<Props> = ({
  mode,
  overview,
  selectedDocPreview,
  onGenerated,
  onSelectPreviewDoc,
  onOpenSubTab
}) => {
  // Studio configuration states
  const [subjectType, setSubjectType] = useState<'student' | 'applicant'>('applicant');
  const [subjectId, setSubjectId] = useState<string>('');
  const [templateId, setTemplateId] = useState<string>('');
  const [sessionFilter, setSessionFilter] = useState<string>('all');
  const [semesterFilter, setSemesterFilter] = useState<string>('all');
  const [admissionDate, setAdmissionDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [admissionConditions, setAdmissionConditions] = useState<string>('');
  const [qualificationAwarded, setQualificationAwarded] = useState<string>('');
  const [awardDate, setAwardDate] = useState<string>(() => new Date().toISOString().slice(0, 10));

  const [previewSource, setPreviewSource] = useState<DocumentPreviewSourcePayload | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [actionMsg, setActionMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [reprinting, setReprinting] = useState(false);

  const isStudioMode =
    mode === 'admission_letter' ||
    mode === 'statement_of_results' ||
    mode === 'school_certificate' ||
    mode === 'student_id_card';

  const activeTemplates = useMemo(() => {
    if (!isStudioMode) return [];
    return (overview.templates || []).filter((t) => t.documentType === mode);
  }, [overview.templates, mode, isStudioMode]);

  const selectedTemplate = useMemo(() => {
    return (
      activeTemplates.find((t) => t.id === templateId) ||
      activeTemplates.find((t) => t.isDefault) ||
      activeTemplates[0] ||
      null
    );
  }, [activeTemplates, templateId]);

  // Reset sensible defaults when switching between studio tabs
  useEffect(() => {
    setActionMsg(null);
    setPreviewError(null);
    if (!isStudioMode) return;

    const matchingTemplates = (overview.templates || []).filter((t) => t.documentType === mode);
    const defaultTpl = matchingTemplates.find((t) => t.isDefault) || matchingTemplates[0];
    if (defaultTpl) setTemplateId(defaultTpl.id);

    if (mode === 'admission_letter') {
      if (overview.lookups.applicants.length > 0) {
        setSubjectType('applicant');
        setSubjectId(overview.lookups.applicants[0].id);
      } else if (overview.lookups.students.length > 0) {
        setSubjectType('student');
        setSubjectId(overview.lookups.students[0].id);
      } else {
        setSubjectId('');
      }
      setSessionFilter('all');
    } else {
      setSubjectType('student');
      if (overview.lookups.students.length > 0) {
        setSubjectId(overview.lookups.students[0].id);
      } else {
        setSubjectId('');
      }
      setSessionFilter('all');
      setSemesterFilter('all');
    }
  }, [mode, isStudioMode, overview.templates, overview.lookups.applicants, overview.lookups.students]);

  // Ensure selected applicant/student aligns with chosen subjectType
  const handleSubjectTypeChange = (nextType: 'student' | 'applicant') => {
    setSubjectType(nextType);
    if (nextType === 'applicant') {
      setSubjectId(overview.lookups.applicants[0]?.id || '');
    } else {
      setSubjectId(overview.lookups.students[0]?.id || '');
    }
  };

  // Load live preview source whenever studio parameters change
  useEffect(() => {
    if (!isStudioMode || !subjectId) {
      setPreviewSource(null);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setPreviewLoading(true);
      setPreviewError(null);
      try {
        const qs = new URLSearchParams({
          documentType: mode,
          subjectType,
          subjectId,
          session: sessionFilter,
          semester: semesterFilter,
          admissionDate,
          admissionConditions,
          qualificationAwarded,
          awardDate
        });
        const res = await fetch(`/api/super-admin/documents/preview-source?${qs.toString()}`, {
          credentials: 'include'
        });
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setPreviewError(data?.error || 'Unable to load candidate data for preview.');
          setPreviewSource(null);
        } else {
          setPreviewSource(data);
        }
      } catch (err: any) {
        if (!cancelled) {
          setPreviewError(err?.message || 'Failed to fetch preview data.');
        }
      } finally {
        if (!cancelled) setPreviewLoading(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    isStudioMode,
    mode,
    subjectType,
    subjectId,
    sessionFilter,
    semesterFilter,
    admissionDate,
    admissionConditions,
    qualificationAwarded,
    awardDate
  ]);

  const handleGenerateDocument = async () => {
    if (!isStudioMode || !subjectId) return;
    setGenerating(true);
    setActionMsg(null);
    try {
      const res = await fetch('/api/super-admin/documents/generate', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentType: mode,
          subjectType,
          subjectId,
          templateId: selectedTemplate?.id,
          session: sessionFilter !== 'all' ? sessionFilter : undefined,
          semester: semesterFilter !== 'all' ? semesterFilter : undefined,
          admissionDate,
          admissionConditions,
          qualificationAwarded,
          awardDate
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to issue official document.');
      }
      setActionMsg({
        type: 'success',
        text: `Issued official ${DOCUMENT_LABELS[mode]} (${data.document.referenceNumber}). Immutable snapshot saved.`
      });
      onGenerated(data.document);
    } catch (err: any) {
      setActionMsg({
        type: 'error',
        text: err?.message || 'Document generation failed.'
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleReprintDocument = async (doc: GeneratedDocumentRecord) => {
    setReprinting(true);
    setActionMsg(null);
    try {
      const res = await fetch(`/api/super-admin/documents/${doc.id}/reprint`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Super Admin CPanel authorized reprint' })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Unable to reprint document.');
      }
      onSelectPreviewDoc(data.document);
      setActionMsg({
        type: 'success',
        text: `Reprint #${data.document.reprintCount} logged for ${data.document.referenceNumber}. Historical snapshot preserved.`
      });
      window.setTimeout(() => window.print(), 120);
    } catch (err: any) {
      setActionMsg({ type: 'error', text: err?.message || 'Reprint failed.' });
    } finally {
      setReprinting(false);
    }
  };

  // =========================================================================
  // 1. OVERVIEW DASHBOARD
  // =========================================================================
  if (mode === 'overview') {
    const s = overview.stats;
    const kpiCards = [
      {
        label: 'Admission Letters Generated',
        value: s.admissionLettersCount,
        icon: FileText,
        target: 'admission_letter' as DocumentSubTab
      },
      {
        label: 'Statements of Results Generated',
        value: s.statementsOfResultsCount,
        icon: FileCheck2,
        target: 'statement_of_results' as DocumentSubTab
      },
      {
        label: 'School Certificates Generated',
        value: s.schoolCertificatesCount,
        icon: Award,
        target: 'school_certificate' as DocumentSubTab
      },
      {
        label: 'Student ID Cards Generated',
        value: s.studentIdCardsCount,
        icon: CreditCard,
        target: 'student_id_card' as DocumentSubTab
      },
      {
        label: 'Pending Document Requests',
        value: s.pendingRequestsCount,
        sublabel: `${s.pendingTranscriptRequests} Transcripts · ${s.pendingAdmissionOffers} Admissions`,
        icon: Clock,
        target: 'history' as DocumentSubTab
      }
    ];

    return (
      <div className="space-y-6">
        {/* KPI Strip (Real DB Counts Only) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.label}
                type="button"
                onClick={() => onOpenSubTab(card.target)}
                className="bg-white border border-slate-200 rounded-xl p-4 text-left hover:border-emerald-700/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    {card.label}
                  </span>
                  <Icon className="w-4 h-4 text-[#062E22] shrink-0" />
                </div>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">{card.value}</p>
                {card.sublabel && (
                  <p className="text-[11px] text-slate-500 mt-1 tabular-nums">{card.sublabel}</p>
                )}
              </button>
            );
          })}
        </div>

        {/* Studio Launchers */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Official Document Studios</h2>
              <p className="text-xs text-slate-500">
                Select a studio to prepare, preview, and issue official college documents from verified records.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenSubTab('templates')}
                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Open Template Studio ({overview.templates.length})
              </button>
              <button
                type="button"
                onClick={() => onOpenSubTab('verification')}
                className="px-3 py-1.5 rounded-lg bg-[#062E22] hover:bg-emerald-950 text-white text-xs font-semibold cursor-pointer"
              >
                Verify Document
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                tab: 'admission_letter' as DocumentSubTab,
                title: 'Admission Letter Studio',
                desc: 'Official A4 provisional admission offer using verified RGCHST Kano wording & applicant/student records.',
                icon: FileText
              },
              {
                tab: 'statement_of_results' as DocumentSubTab,
                title: 'Statement of Results Studio',
                desc: 'A4 academic statement built exclusively from Senate/Board approved results with optional configured GPA/CGPA.',
                icon: FileCheck2
              },
              {
                tab: 'school_certificate' as DocumentSubTab,
                title: 'School Certificate Studio',
                desc: 'Formal portrait award certificate with Provost & Registrar signatures, eligibility checks, and unique serial.',
                icon: Award
              },
              {
                tab: 'student_id_card' as DocumentSubTab,
                title: 'Student ID Card Studio',
                desc: 'Dual-sided CR-80 landscape institutional ID card with passport photo, QR verification, and security hotline.',
                icon: CreditCard
              }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.tab}
                  className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between bg-slate-50/50"
                >
                  <div>
                    <div className="w-8 h-8 rounded-lg bg-[#062E22] text-white flex items-center justify-center mb-3">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenSubTab(item.tab)}
                    className="mt-4 w-full px-3 py-2 rounded-lg bg-white border border-slate-300 hover:border-[#062E22] hover:text-[#062E22] text-xs font-semibold text-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Launch Studio</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recently Generated Documents Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Recently Generated Documents</h2>
              <p className="text-xs text-slate-500">
                Real-time issuance log ({s.totalGeneratedCount} issued via Studio · {s.legacyTranscriptsCount} legacy transcripts).
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenSubTab('history')}
              className="text-xs font-semibold text-[#062E22] hover:underline cursor-pointer"
            >
              View Full History
            </button>
          </div>

          {overview.recentDocuments.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No official documents have been generated in the Document Studio yet. Launch any studio above to issue your first document.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-600">
                    <th className="px-4 py-2.5">Reference & Serial</th>
                    <th className="px-4 py-2.5">Document Type</th>
                    <th className="px-4 py-2.5">Holder</th>
                    <th className="px-4 py-2.5">Template</th>
                    <th className="px-4 py-2.5">Issued</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {overview.recentDocuments.map((doc) => (
                    <tr key={doc.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono">
                        <div className="font-bold text-slate-900">{doc.referenceNumber}</div>
                        <div className="text-[11px] text-slate-500">{doc.serialNumber}</div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-800">
                        {DOCUMENT_LABELS[doc.documentType]}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{doc.holderName}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {doc.registrationNumber}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {doc.templateName} <span className="font-mono">v{doc.templateVersion}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 tabular-nums">
                        <div>{doc.issueDate}</div>
                        <div className="text-[11px] text-slate-400">by {doc.generatedByName}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-[11px] font-bold uppercase ${
                            doc.status === 'valid' ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {doc.status === 'valid' ? 'Valid' : 'Revoked'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectPreviewDoc(doc);
                            onOpenSubTab('preview');
                          }}
                          className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Preview</span>
                        </button>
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
  }

  // =========================================================================
  // 2. DOCUMENT PREVIEW VIEW (IMMUTABLE ISSUED SNAPSHOT VIEWER)
  // =========================================================================
  if (mode === 'preview') {
    const doc = selectedDocPreview || overview.recentDocuments[0] || null;
    if (!doc) {
      return (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <FileText className="w-10 h-10 text-slate-300 mx-auto" />
          <h2 className="text-sm font-bold text-slate-900">No Issued Document Selected</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Generate an official document in any studio or select an existing issued record from Document History to inspect and print its frozen snapshot.
          </p>
          <div className="flex justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => onOpenSubTab('admission_letter')}
              className="px-3 py-1.5 rounded-lg bg-[#062E22] text-white text-xs font-semibold cursor-pointer"
            >
              Open Admission Letter Studio
            </button>
            <button
              type="button"
              onClick={() => onOpenSubTab('history')}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Browse History
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-5">
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                {DOCUMENT_LABELS[doc.documentType]} — {doc.referenceNumber}
              </h2>
              <span
                className={`text-[11px] font-bold uppercase ${
                  doc.status === 'valid' ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {doc.status === 'valid' ? 'Valid Snapshot' : 'Revoked'}
              </span>
            </div>
            <p className="text-xs text-slate-500 tabular-nums">
              Holder: {doc.holderName} ({doc.registrationNumber}) · Template v{doc.templateVersion} ·
              Issued {doc.issueDate} · Reprints: {doc.reprintCount}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save A4 PDF</span>
            </button>

            <button
              type="button"
              disabled={reprinting || doc.status === 'revoked'}
              onClick={() => handleReprintDocument(doc)}
              className="px-3 py-1.5 rounded-lg bg-[#062E22] hover:bg-emerald-950 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCw className={`w-3.5 h-3.5 ${reprinting ? 'animate-spin' : ''}`} />
              <span>{reprinting ? 'Logging Reprint...' : 'Log Official Reprint & Print'}</span>
            </button>
          </div>
        </div>

        {actionMsg && (
          <div
            className={`p-3 rounded-lg border text-xs font-semibold print:hidden ${
              actionMsg.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            {actionMsg.text}
          </div>
        )}

        <OfficialDocumentRenderer
          documentType={doc.documentType}
          branding={doc.snapshot.branding}
          templateContent={doc.snapshot.templateContent}
          holder={doc.snapshot.holder}
          resultsSummary={doc.snapshot.resultsSummary}
          referenceNumber={doc.referenceNumber}
          serialNumber={doc.serialNumber}
          issueDate={doc.issueDate}
          status={doc.status}
          revokedReason={doc.revokedReason}
        />
      </div>
    );
  }

  // =========================================================================
  // 3. INTERACTIVE DOCUMENT STUDIOS (ADMISSION / RESULTS / CERT / ID CARD)
  // =========================================================================
  const selectedStudent = overview.lookups.students.find((s) => s.id === subjectId);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left Studio Controls (Hidden in print) */}
      <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4 print:hidden">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-sm font-bold text-slate-900">{DOCUMENT_LABELS[mode]} Studio</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pulls real candidate fields, applies approved template versioning, and issues verifiable documents.
          </p>
        </div>

        {/* Subject Type (Admission Letter allows Applicants or Students) */}
        {mode === 'admission_letter' && (
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Candidate Source</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleSubjectTypeChange('applicant')}
                className={`px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                  subjectType === 'applicant'
                    ? 'border-[#062E22] bg-emerald-50 text-[#062E22]'
                    : 'border-slate-300 bg-white text-slate-600'
                }`}
              >
                Applicant ({overview.lookups.applicants.length})
              </button>
              <button
                type="button"
                onClick={() => handleSubjectTypeChange('student')}
                className={`px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                  subjectType === 'student'
                    ? 'border-[#062E22] bg-emerald-50 text-[#062E22]'
                    : 'border-slate-300 bg-white text-slate-600'
                }`}
              >
                Student ({overview.lookups.students.length})
              </button>
            </div>
          </div>
        )}

        {/* Candidate Selector */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Select {subjectType === 'applicant' ? 'Applicant' : 'Student'}
          </label>
          <select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
          >
            {subjectType === 'applicant' ? (
              overview.lookups.applicants.length === 0 ? (
                <option value="">No applicants in database</option>
              ) : (
                overview.lookups.applicants.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.fullName} ({a.applicationNumber}) — {a.status}
                  </option>
                ))
              )
            ) : overview.lookups.students.length === 0 ? (
              <option value="">No students in database</option>
            ) : (
              overview.lookups.students.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.fullName} ({st.matricNumber}) — {st.status}
                </option>
              ))
            )}
          </select>
        </div>

        {/* Template Selector */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold text-slate-700">Document Template</label>
            <button
              type="button"
              onClick={() => onOpenSubTab('templates')}
              className="text-[11px] font-semibold text-[#062E22] hover:underline cursor-pointer"
            >
              Manage Templates
            </button>
          </div>
          <select
            value={selectedTemplate?.id || ''}
            onChange={(e) => setTemplateId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
          >
            {activeTemplates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} (v{t.currentVersion}){t.isDefault ? ' [Default]' : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Academic Session Filter */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            {mode === 'statement_of_results' ? 'Results Session Filter' : 'Academic Session'}
          </label>
          <select
            value={sessionFilter}
            onChange={(e) => setSessionFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
          >
            <option value="all">
              {mode === 'statement_of_results' ? 'All Approved Sessions' : 'Use Candidate Session'}
            </option>
            {overview.lookups.sessions.map((ses) => (
              <option key={ses.id} value={ses.name}>
                {ses.name} {ses.isCurrent ? '(Current)' : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Admission Letter Specific Fields */}
        {mode === 'admission_letter' && (
          <>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Official Admission Date</label>
              <input
                type="date"
                value={admissionDate}
                onChange={(e) => setAdmissionDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Additional Admission Conditions (Optional)
              </label>
              <textarea
                rows={3}
                value={admissionConditions}
                onChange={(e) => setAdmissionConditions(e.target.value)}
                placeholder="Optional additional note from Admissions Board..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              />
            </div>
          </>
        )}

        {/* Statement of Results Specific Fields */}
        {mode === 'statement_of_results' && (
          <>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Semester Scope</label>
              <select
                value={semesterFilter}
                onChange={(e) => setSemesterFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              >
                <option value="all">All Semesters</option>
                <option value="1">First Semester</option>
                <option value="2">Second Semester</option>
              </select>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-700 space-y-1">
              <p className="font-bold text-slate-900">Academic Integrity Safeguard</p>
              <p>
                Only Senate/Exam/HOD approved or published results are included. Pending, draft, or missing results are excluded.
              </p>
              {(!overview.gradingPolicy.isConfigured || !overview.gradingPolicy.enableGpaCgpa) && (
                <p className="text-amber-800 font-semibold pt-1">
                  Note: Official GPA/CGPA rules are not enabled in Results Management; GPA/CGPA summary is omitted rather than fabricated.
                </p>
              )}
            </div>
          </>
        )}

        {/* School Certificate Specific Fields */}
        {mode === 'school_certificate' && (
          <>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Official Qualification Awarded <span className="text-rose-600">*</span>
                </label>
                {selectedStudent?.programmeName && (
                  <button
                    type="button"
                    onClick={() => setQualificationAwarded(selectedStudent.programmeName)}
                    className="text-[11px] font-semibold text-[#062E22] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" /> Use Programme
                  </button>
                )}
              </div>
              <input
                type="text"
                value={qualificationAwarded}
                onChange={(e) => setQualificationAwarded(e.target.value)}
                placeholder="Enter official awarded qualification..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Official Award Date <span className="text-rose-600">*</span>
              </label>
              <input
                type="date"
                value={awardDate}
                onChange={(e) => setAwardDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              />
            </div>
          </>
        )}

        {/* Validation Status Box */}
        {previewError && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{previewError}</span>
          </div>
        )}

        {previewSource && !previewSource.validForGeneration && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Generation Requirements Incomplete</span>
            </div>
            <ul className="list-disc pl-4 space-y-0.5">
              {previewSource.validationErrors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {actionMsg && (
          <div
            className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${
              actionMsg.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            {actionMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{actionMsg.text}</span>
          </div>
        )}

        <div className="pt-2 space-y-2">
          <button
            type="button"
            disabled={
              generating ||
              previewLoading ||
              !previewSource ||
              !previewSource.validForGeneration ||
              !selectedTemplate
            }
            onClick={handleGenerateDocument}
            className="w-full px-4 py-2.5 rounded-lg bg-[#062E22] hover:bg-emerald-950 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
          >
            {generating ? 'Issuing Official Document...' : `Generate & Issue ${DOCUMENT_LABELS[mode]}`}
          </button>

          <button
            type="button"
            disabled={!previewSource || !selectedTemplate}
            onClick={() => window.print()}
            className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Preview / Save A4 PDF</span>
          </button>
        </div>
      </div>

      {/* Right Live Document Render Stage */}
      <div className="xl:col-span-8 space-y-3">
        <div className="bg-slate-100 border border-slate-200 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-slate-600 print:hidden">
          <span>
            Live Official Layout Preview ({mode === 'student_id_card' ? 'CR-80 Card Front & Back' : 'A4 Portrait'})
          </span>
          {selectedTemplate && (
            <span className="font-mono text-[11px] text-slate-700">
              Template: {selectedTemplate.name} (v{selectedTemplate.currentVersion})
            </span>
          )}
        </div>

        {previewLoading ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-xs text-slate-500">
            Loading verified student/applicant details for official document preview...
          </div>
        ) : previewSource && selectedTemplate ? (
          <OfficialDocumentRenderer
            documentType={mode}
            branding={previewSource.branding}
            templateContent={selectedTemplate.content}
            holder={previewSource.holder}
            resultsSummary={previewSource.resultsSummary}
            referenceNumber="DRAFT-PREVIEW-REF"
            serialNumber="SN-PREVIEW"
            issueDate={new Date().toISOString().slice(0, 10)}
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-xs text-slate-500">
            Select a valid candidate record on the left panel to preview the official document layout.
          </div>
        )}
      </div>
    </div>
  );
};
