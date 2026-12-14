import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  FileCode2,
  Plus,
  Save,
  CheckCircle2,
  Star,
  History,
  RotateCcw,
  Upload,
  Trash2,
  ShieldCheck,
  ShieldAlert,
  Search,
  Eye,
  Printer,
  RotateCw,
  Ban,
  AlertTriangle
} from 'lucide-react';
import {
  DocumentBrandingConfig,
  DocumentTemplateRecord,
  DocumentTypeKey,
  GeneratedDocumentRecord
} from '../../../types';
import {
  DocumentsOverviewPayload,
  DocumentVerificationPayload
} from '../types';
import { OfficialDocumentRenderer } from './OfficialDocumentRenderer';
import { DocumentSubTab } from './DocumentOverviewAndStudiosTab';

const DOCUMENT_TYPE_LABELS: Record<DocumentTypeKey, string> = {
  admission_letter: 'Admission Letter',
  statement_of_results: 'Statement of Results',
  school_certificate: 'School Certificate',
  student_id_card: 'Student ID Card'
};

interface Props {
  mode: 'templates' | 'verification' | 'history';
  overview: DocumentsOverviewPayload;
  onRefreshOverview: () => Promise<void>;
  onSelectPreviewDoc: (doc: GeneratedDocumentRecord) => void;
  onOpenSubTab: (tab: DocumentSubTab) => void;
}

export const TemplateStudioAndVerificationTab: React.FC<Props> = ({
  mode,
  overview,
  onRefreshOverview,
  onSelectPreviewDoc,
  onOpenSubTab
}) => {
  // =========================================================================
  // TEMPLATE EDITOR STATE
  // =========================================================================
  const [selectedTplId, setSelectedTplId] = useState<string>(
    overview.templates[0]?.id || ''
  );
  const [tplName, setTplName] = useState('');
  const [tplDesc, setTplDesc] = useState('');
  const [tplTitle, setTplTitle] = useState('');
  const [tplHeaderSubtitle, setTplHeaderSubtitle] = useState('');
  const [tplSubjectHeading, setTplSubjectHeading] = useState('');
  const [tplIntroText, setTplIntroText] = useState('');
  const [tplBodyClausesText, setTplBodyClausesText] = useState('');
  const [tplFooterNote, setTplFooterNote] = useState('');
  const [tplAccentColor, setTplAccentColor] = useState('#062E22');
  const [tplShowQr, setTplShowQr] = useState(true);
  const [tplShowPhoto, setTplShowPhoto] = useState(false);
  const [tplShowStamp, setTplShowStamp] = useState(true);
  const [tplShowSecondarySig, setTplShowSecondarySig] = useState(false);
  const [tplChangeNote, setTplChangeNote] = useState('');

  const [brandingForm, setBrandingForm] = useState<DocumentBrandingConfig>(overview.branding);
  const [tplBusy, setTplBusy] = useState(false);
  const [tplFeedback, setTplFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // New Template Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTplType, setNewTplType] = useState<DocumentTypeKey>('admission_letter');
  const [newTplName, setNewTplName] = useState('');
  const [newTplDesc, setNewTplDesc] = useState('');
  const [newTplTitle, setNewTplTitle] = useState('');
  const [newTplIntro, setNewTplIntro] = useState('');

  const selectedTemplate = useMemo<DocumentTemplateRecord | null>(() => {
    return (
      overview.templates.find((t) => t.id === selectedTplId) ||
      overview.templates[0] ||
      null
    );
  }, [overview.templates, selectedTplId]);

  useEffect(() => {
    setBrandingForm(overview.branding);
  }, [overview.branding]);

  useEffect(() => {
    if (!selectedTemplate) return;
    setSelectedTplId(selectedTemplate.id);
    setTplName(selectedTemplate.name);
    setTplDesc(selectedTemplate.description);
    setTplTitle(selectedTemplate.content.title);
    setTplHeaderSubtitle(selectedTemplate.content.headerSubtitle);
    setTplSubjectHeading(selectedTemplate.content.subjectHeading);
    setTplIntroText(selectedTemplate.content.introText);
    setTplBodyClausesText((selectedTemplate.content.bodyClauses || []).join('\n'));
    setTplFooterNote(selectedTemplate.content.footerNote);
    setTplAccentColor(selectedTemplate.content.accentColor || '#062E22');
    setTplShowQr(selectedTemplate.content.showQrCode);
    setTplShowPhoto(selectedTemplate.content.showPassportPhoto);
    setTplShowStamp(selectedTemplate.content.showOfficialStamp);
    setTplShowSecondarySig(selectedTemplate.content.showSecondarySignature);
    setTplChangeNote('');
  }, [selectedTemplate]);

  const handleImageUpload = (
    file: File | undefined,
    field: 'logoUrl' | 'registrarSignatureUrl' | 'provostSignatureUrl' | 'officialStampUrl'
  ) => {
    if (!file) return;
    if (file.size > 1_400_000) {
      setTplFeedback({
        type: 'error',
        text: 'Image exceeds 1.4MB limit. Please compress or choose a smaller PNG/JPEG/WEBP file.'
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setBrandingForm((prev) => ({
        ...prev,
        ...(field === 'logoUrl' ? { logoMode: 'custom_image' as const } : {}),
        [field]: result
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setTplBusy(true);
    setTplFeedback(null);
    try {
      const res = await fetch('/api/super-admin/documents/templates', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentType: newTplType,
          name: newTplName,
          description: newTplDesc,
          content: {
            title: newTplTitle || DOCUMENT_TYPE_LABELS[newTplType],
            introText: newTplIntro
          }
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to create template.');
      await onRefreshOverview();
      setSelectedTplId(data.template.id);
      setShowCreateModal(false);
      setNewTplName('');
      setNewTplDesc('');
      setNewTplTitle('');
      setNewTplIntro('');
      setTplFeedback({
        type: 'success',
        text: `Created new ${DOCUMENT_TYPE_LABELS[newTplType]} template "${data.template.name}".`
      });
    } catch (err: any) {
      setTplFeedback({ type: 'error', text: err?.message || 'Unable to create template.' });
    } finally {
      setTplBusy(false);
    }
  };

  const handleSaveTemplateVersion = async () => {
    if (!selectedTemplate) return;
    setTplBusy(true);
    setTplFeedback(null);
    try {
      const clauses = tplBodyClausesText
        .split('\n')
        .map((c) => c.trim())
        .filter(Boolean);
      const res = await fetch(`/api/super-admin/documents/templates/${selectedTemplate.id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: tplName,
          description: tplDesc,
          changeNote: tplChangeNote || 'Updated template layout and clauses',
          content: {
            title: tplTitle,
            headerSubtitle: tplHeaderSubtitle,
            subjectHeading: tplSubjectHeading,
            introText: tplIntroText,
            bodyClauses: clauses,
            footerNote: tplFooterNote,
            accentColor: tplAccentColor,
            showQrCode: tplShowQr,
            showPassportPhoto: tplShowPhoto,
            showOfficialStamp: tplShowStamp,
            showSecondarySignature: tplShowSecondarySig
          }
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to save template version.');
      await onRefreshOverview();
      setTplFeedback({
        type: 'success',
        text: `Saved version v${data.template.currentVersion} of "${data.template.name}". Previously generated documents remain unchanged.`
      });
    } catch (err: any) {
      setTplFeedback({ type: 'error', text: err?.message || 'Unable to save template.' });
    } finally {
      setTplBusy(false);
    }
  };

  const handleTemplateAction = async (action: 'publish' | 'set-default') => {
    if (!selectedTemplate) return;
    setTplBusy(true);
    setTplFeedback(null);
    try {
      const res = await fetch(`/api/super-admin/documents/templates/${selectedTemplate.id}/${action}`, {
        method: 'POST',
        credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || `Failed to ${action} template.`);
      await onRefreshOverview();
      setTplFeedback({
        type: 'success',
        text:
          action === 'publish'
            ? `Published "${data.template.name}" at v${data.template.currentVersion}.`
            : `Set "${data.template.name}" as default template for ${DOCUMENT_TYPE_LABELS[data.template.documentType]}.`
      });
    } catch (err: any) {
      setTplFeedback({ type: 'error', text: err?.message || 'Action failed.' });
    } finally {
      setTplBusy(false);
    }
  };

  const handleRestoreVersion = async (versionNumber: number) => {
    if (!selectedTemplate) return;
    setTplBusy(true);
    setTplFeedback(null);
    try {
      const res = await fetch(`/api/super-admin/documents/templates/${selectedTemplate.id}/restore`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ versionNumber })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to restore template version.');
      await onRefreshOverview();
      setTplFeedback({
        type: 'success',
        text: `Restored "${data.template.name}" from v${versionNumber} into new active v${data.template.currentVersion}.`
      });
    } catch (err: any) {
      setTplFeedback({ type: 'error', text: err?.message || 'Restore failed.' });
    } finally {
      setTplBusy(false);
    }
  };

  const handleSaveBranding = async () => {
    setTplBusy(true);
    setTplFeedback(null);
    try {
      const res = await fetch('/api/super-admin/documents/branding', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(brandingForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to update branding.');
      await onRefreshOverview();
      setTplFeedback({
        type: 'success',
        text: 'Saved institutional branding, signatory seals, and reference numbering settings.'
      });
    } catch (err: any) {
      setTplFeedback({ type: 'error', text: err?.message || 'Branding update failed.' });
    } finally {
      setTplBusy(false);
    }
  };

  // =========================================================================
  // VERIFICATION TOOL STATE
  // =========================================================================
  const [verifyQuery, setVerifyQuery] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<DocumentVerificationPayload | null>(null);

  const runVerification = async (targetRef: string) => {
    const clean = targetRef.trim();
    if (!clean) return;
    setVerifying(true);
    try {
      const res = await fetch(
        `/api/super-admin/documents/verify/${encodeURIComponent(clean)}`,
        { credentials: 'include' }
      );
      const data = await res.json();
      setVerifyResult(data);
    } catch {
      setVerifyResult({
        success: false,
        found: false,
        status: 'Not Found',
        verification: null
      });
    } finally {
      setVerifying(false);
    }
  };

  // =========================================================================
  // HISTORY & REVOCATION STATE
  // =========================================================================
  const [histDocs, setHistDocs] = useState<GeneratedDocumentRecord[]>(overview.recentDocuments);
  const [histLoading, setHistLoading] = useState(false);
  const [histSearch, setHistSearch] = useState('');
  const [histType, setHistType] = useState<string>('all');
  const [histStatus, setHistStatus] = useState<string>('all');
  const [histStudent, setHistStudent] = useState<string>('all');
  const [histMsg, setHistMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [revokeTarget, setRevokeTarget] = useState<GeneratedDocumentRecord | null>(null);
  const [revokeReason, setRevokeReason] = useState('');
  const [revokeConfirmed, setRevokeConfirmed] = useState(false);
  const [revoking, setRevoking] = useState(false);

  const loadHistory = useCallback(async () => {
    setHistLoading(true);
    try {
      const qs = new URLSearchParams({
        search: histSearch,
        documentType: histType,
        status: histStatus,
        studentId: histStudent
      });
      const res = await fetch(`/api/super-admin/documents/history?${qs.toString()}`, {
        credentials: 'include'
      });
      const data = await res.json();
      if (res.ok) {
        setHistDocs(data.documents || []);
      }
    } finally {
      setHistLoading(false);
    }
  }, [histSearch, histType, histStatus, histStudent]);

  useEffect(() => {
    if (mode === 'history') {
      loadHistory();
    }
  }, [mode, loadHistory]);

  const handleHistoryReprint = async (doc: GeneratedDocumentRecord) => {
    setHistMsg(null);
    try {
      const res = await fetch(`/api/super-admin/documents/${doc.id}/reprint`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Authorized reprint from Document History' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Reprint failed.');
      await Promise.all([loadHistory(), onRefreshOverview()]);
      onSelectPreviewDoc(data.document);
      onOpenSubTab('preview');
    } catch (err: any) {
      setHistMsg({ type: 'error', text: err?.message || 'Unable to reprint document.' });
    }
  };

  const handleRevokeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revokeTarget) return;
    setRevoking(true);
    setHistMsg(null);
    try {
      const res = await fetch(`/api/super-admin/documents/${revokeTarget.id}/revoke`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: revokeReason,
          confirmed: revokeConfirmed
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Revocation failed.');
      setRevokeTarget(null);
      setRevokeReason('');
      setRevokeConfirmed(false);
      await Promise.all([loadHistory(), onRefreshOverview()]);
      setHistMsg({
        type: 'success',
        text: `Document ${data.document.referenceNumber} has been officially revoked.`
      });
    } catch (err: any) {
      setHistMsg({ type: 'error', text: err?.message || 'Revocation failed.' });
    } finally {
      setRevoking(false);
    }
  };

  // =========================================================================
  // RENDER 1: DOCUMENT TEMPLATE EDITOR & BRANDING STUDIO
  // =========================================================================
  if (mode === 'templates') {
    const sampleStudent = overview.lookups.students[0];
    const sampleHolder: GeneratedDocumentRecord['snapshot']['holder'] = {
      fullName: sampleStudent?.fullName || 'Amina Yusuf Bello',
      registrationNumber: sampleStudent?.matricNumber || 'RIG/CHEW/2025/001',
      passportUrl: sampleStudent?.passportUrl || '',
      stateOfOrigin: 'Kano State',
      lga: 'Nassarawa',
      programmeName: sampleStudent?.programmeName || 'Community Health Extension Worker (CHEW)',
      departmentName: sampleStudent?.departmentName || 'Community Health',
      facultyName: 'School of Health Sciences',
      level: sampleStudent?.level || 100,
      session: sampleStudent?.session || '2025/2026',
      durationYears: 2,
      admissionDate: new Date().toISOString().slice(0, 10),
      awardDate: new Date().toISOString().slice(0, 10),
      qualificationAwarded: sampleStudent?.programmeName || 'National Diploma in Community Health',
      expiryLabel: '2028'
    };

    return (
      <div className="space-y-6">
        {tplFeedback && (
          <div
            className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
              tplFeedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            {tplFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{tplFeedback.text}</span>
          </div>
        )}

        {/* Template Selector Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {overview.templates.map((tpl) => {
              const active = tpl.id === selectedTemplate?.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTplId(tpl.id)}
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                    active
                      ? 'bg-[#062E22] border-[#062E22] text-white'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>{tpl.name}</span>
                  <span className="font-mono opacity-80">v{tpl.currentVersion}</span>
                  {tpl.isDefault && <Star className="w-3 h-3 fill-amber-400 text-amber-400" />}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="px-3 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Template</span>
          </button>
        </div>

        {selectedTemplate && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Left Column: Template Fields & Versioning + Branding Studio */}
            <div className="xl:col-span-6 space-y-6">
              {/* Template Version Editor */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Edit Template — {DOCUMENT_TYPE_LABELS[selectedTemplate.documentType]}
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Status: <strong className="uppercase">{selectedTemplate.status}</strong> · Current v{selectedTemplate.currentVersion} · Safe versioning keeps past issued documents untouched.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={tplBusy}
                      onClick={() => handleTemplateAction('publish')}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Publish
                    </button>
                    <button
                      type="button"
                      disabled={tplBusy || selectedTemplate.isDefault}
                      onClick={() => handleTemplateAction('set-default')}
                      className="px-2.5 py-1.5 rounded-lg border border-emerald-700 text-[#062E22] hover:bg-emerald-50 disabled:opacity-50 text-xs font-semibold cursor-pointer"
                    >
                      {selectedTemplate.isDefault ? 'Default Active' : 'Set Default'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Template Name</label>
                    <input
                      type="text"
                      value={tplName}
                      onChange={(e) => setTplName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Accent Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={tplAccentColor}
                        onChange={(e) => setTplAccentColor(e.target.value)}
                        className="h-9 w-12 rounded border border-slate-300 p-0.5"
                      />
                      <input
                        type="text"
                        value={tplAccentColor}
                        onChange={(e) => setTplAccentColor(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-lg border border-slate-300 font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Document Heading</label>
                    <input
                      type="text"
                      value={tplTitle}
                      onChange={(e) => setTplTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Header Subtitle</label>
                    <input
                      type="text"
                      value={tplHeaderSubtitle}
                      onChange={(e) => setTplHeaderSubtitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                </div>

                <div className="text-xs">
                  <label className="block font-semibold text-slate-700 mb-1">Subject Line</label>
                  <input
                    type="text"
                    value={tplSubjectHeading}
                    onChange={(e) => setTplSubjectHeading(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>

                <div className="text-xs">
                  <label className="block font-semibold text-slate-700 mb-1">Opening / Introduction Text</label>
                  <textarea
                    rows={3}
                    value={tplIntroText}
                    onChange={(e) => setTplIntroText(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>

                <div className="text-xs">
                  <label className="block font-semibold text-slate-700 mb-1">
                    Body Clauses (One clause per line)
                  </label>
                  <textarea
                    rows={5}
                    value={tplBodyClausesText}
                    onChange={(e) => setTplBodyClausesText(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-sans"
                  />
                </div>

                <div className="text-xs">
                  <label className="block font-semibold text-slate-700 mb-1">Footer Verification Note</label>
                  <input
                    type="text"
                    value={tplFooterNote}
                    onChange={(e) => setTplFooterNote(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-1">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={tplShowQr} onChange={(e) => setTplShowQr(e.target.checked)} />
                    <span>QR Code</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={tplShowPhoto} onChange={(e) => setTplShowPhoto(e.target.checked)} />
                    <span>Passport Photo</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={tplShowStamp} onChange={(e) => setTplShowStamp(e.target.checked)} />
                    <span>Official Stamp</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={tplShowSecondarySig} onChange={(e) => setTplShowSecondarySig(e.target.checked)} />
                    <span>Provost Signatory</span>
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200">
                  <input
                    type="text"
                    value={tplChangeNote}
                    onChange={(e) => setTplChangeNote(e.target.value)}
                    placeholder="Version change note..."
                    className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                  <button
                    type="button"
                    disabled={tplBusy}
                    onClick={handleSaveTemplateVersion}
                    className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-950 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save New Version (v{selectedTemplate.currentVersion + 1})</span>
                  </button>
                </div>
              </div>

              {/* Version History & Restore */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                  <History className="w-4 h-4 text-[#062E22]" />
                  <h3 className="text-sm font-bold text-slate-900">Template Version History</h3>
                </div>
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {selectedTemplate.versions.map((ver) => (
                    <div
                      key={ver.version}
                      className="p-3 rounded-lg border border-slate-200 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900">
                          Version v{ver.version}
                          {ver.version === selectedTemplate.currentVersion && (
                            <span className="ml-2 text-emerald-700 font-semibold">(Active)</span>
                          )}
                        </p>
                        <p className="text-[11px] text-slate-600">{ver.changeNote}</p>
                        <p className="text-[10px] text-slate-400 tabular-nums">
                          {ver.savedBy} · {new Date(ver.savedAt).toLocaleString()}
                        </p>
                      </div>
                      {ver.version !== selectedTemplate.currentVersion && (
                        <button
                          type="button"
                          disabled={tplBusy}
                          onClick={() => handleRestoreVersion(ver.version)}
                          className="px-2.5 py-1.5 rounded border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Restore</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Institutional Branding, Signatories, Stamp & Numbering */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="border-b border-slate-200 pb-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    School Branding, Signatures, Official Stamp & Numbering
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Super Admin control for college crest, signatory seals, and official reference sequence.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Official School Title</label>
                    <input
                      type="text"
                      value={brandingForm.schoolTitle}
                      onChange={(e) => setBrandingForm((p) => ({ ...p, schoolTitle: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">School Address</label>
                    <input
                      type="text"
                      value={brandingForm.schoolAddress}
                      onChange={(e) => setBrandingForm((p) => ({ ...p, schoolAddress: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Registrar Name</label>
                    <input
                      type="text"
                      value={brandingForm.registrarSignatoryName}
                      onChange={(e) =>
                        setBrandingForm((p) => ({ ...p, registrarSignatoryName: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Provost Name</label>
                    <input
                      type="text"
                      value={brandingForm.provostSignatoryName}
                      onChange={(e) =>
                        setBrandingForm((p) => ({ ...p, provostSignatoryName: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                </div>

                {/* Image Uploads: Logo, Stamp, Signatures */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {(
                    [
                      { key: 'logoUrl', label: 'School Logo Upload' },
                      { key: 'officialStampUrl', label: 'Official Stamp Image' },
                      { key: 'registrarSignatureUrl', label: 'Registrar Signature Image' },
                      { key: 'provostSignatureUrl', label: 'Provost Signature Image' }
                    ] as const
                  ).map((item) => (
                    <div key={item.key} className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-700">{item.label}</span>
                        {brandingForm[item.key] && (
                          <button
                            type="button"
                            onClick={() =>
                              setBrandingForm((p) => ({
                                ...p,
                                ...(item.key === 'logoUrl' ? { logoMode: 'official_seal' as const } : {}),
                                [item.key]: ''
                              }))
                            }
                            className="text-rose-600 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" /> Clear
                          </button>
                        )}
                      </div>
                      <label className="flex items-center gap-2 px-2.5 py-1.5 rounded border border-slate-300 bg-white cursor-pointer hover:bg-slate-50">
                        <Upload className="w-3.5 h-3.5 text-slate-600" />
                        <span className="truncate">
                          {brandingForm[item.key] ? 'Replace Uploaded Image' : 'Upload PNG / JPEG / SVG'}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          className="hidden"
                          onChange={(e) => handleImageUpload(e.target.files?.[0], item.key)}
                        />
                      </label>
                    </div>
                  ))}
                </div>

                {/* Numbering Rules */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-200">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Admission Prefix</label>
                    <input
                      type="text"
                      value={brandingForm.numbering.admissionLetterPrefix}
                      onChange={(e) =>
                        setBrandingForm((p) => ({
                          ...p,
                          numbering: { ...p.numbering, admissionLetterPrefix: e.target.value }
                        }))
                      }
                      className="w-full px-2.5 py-1.5 rounded border border-slate-300 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Results Prefix</label>
                    <input
                      type="text"
                      value={brandingForm.numbering.statementOfResultsPrefix}
                      onChange={(e) =>
                        setBrandingForm((p) => ({
                          ...p,
                          numbering: { ...p.numbering, statementOfResultsPrefix: e.target.value }
                        }))
                      }
                      className="w-full px-2.5 py-1.5 rounded border border-slate-300 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Certificate Prefix</label>
                    <input
                      type="text"
                      value={brandingForm.numbering.schoolCertificatePrefix}
                      onChange={(e) =>
                        setBrandingForm((p) => ({
                          ...p,
                          numbering: { ...p.numbering, schoolCertificatePrefix: e.target.value }
                        }))
                      }
                      className="w-full px-2.5 py-1.5 rounded border border-slate-300 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">ID Card Prefix</label>
                    <input
                      type="text"
                      value={brandingForm.numbering.studentIdCardPrefix}
                      onChange={(e) =>
                        setBrandingForm((p) => ({
                          ...p,
                          numbering: { ...p.numbering, studentIdCardPrefix: e.target.value }
                        }))
                      }
                      className="w-full px-2.5 py-1.5 rounded border border-slate-300 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Next Sequence</label>
                    <input
                      type="number"
                      min={1}
                      value={brandingForm.numbering.nextSequence}
                      onChange={(e) =>
                        setBrandingForm((p) => ({
                          ...p,
                          numbering: { ...p.numbering, nextSequence: Number(e.target.value) || 1 }
                        }))
                      }
                      className="w-full px-2.5 py-1.5 rounded border border-slate-300 font-mono tabular-nums"
                    />
                  </div>
                  <div className="flex items-end pb-1.5">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={brandingForm.numbering.includeYear}
                        onChange={(e) =>
                          setBrandingForm((p) => ({
                            ...p,
                            numbering: { ...p.numbering, includeYear: e.target.checked }
                          }))
                        }
                      />
                      <span>Include Year in Ref</span>
                    </label>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={tplBusy}
                  onClick={handleSaveBranding}
                  className="w-full px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                >
                  Save Branding, Signatures & Numbering Rules
                </button>
              </div>
            </div>

            {/* Right Column: Live Template Draft Renderer */}
            <div className="xl:col-span-6 space-y-3">
              <div className="bg-slate-100 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-700 flex items-center justify-between">
                <span>Live Unsaved Draft Preview</span>
                <span className="font-mono text-[11px]">{DOCUMENT_TYPE_LABELS[selectedTemplate.documentType]}</span>
              </div>
              <OfficialDocumentRenderer
                documentType={selectedTemplate.documentType}
                branding={brandingForm}
                templateContent={{
                  ...selectedTemplate.content,
                  title: tplTitle,
                  headerSubtitle: tplHeaderSubtitle,
                  subjectHeading: tplSubjectHeading,
                  introText: tplIntroText,
                  bodyClauses: tplBodyClausesText
                    .split('\n')
                    .map((x) => x.trim())
                    .filter(Boolean),
                  footerNote: tplFooterNote,
                  accentColor: tplAccentColor,
                  showQrCode: tplShowQr,
                  showPassportPhoto: tplShowPhoto,
                  showOfficialStamp: tplShowStamp,
                  showSecondarySignature: tplShowSecondarySig
                }}
                holder={sampleHolder}
                resultsSummary={
                  selectedTemplate.documentType === 'statement_of_results'
                    ? {
                        rows: [
                          {
                            courseCode: 'CHE 101',
                            courseTitle: 'Sample Approved Course Preview',
                            creditUnits: 3,
                            totalScore: 72,
                            grade: 'A',
                            gradePoint: 4,
                            qualityPoint: 12,
                            remark: 'Pass',
                            session: sampleHolder.session,
                            semester: 1
                          }
                        ],
                        totalCredits: 3,
                        totalQualityPoints: 12,
                        gpaSupported: Boolean(
                          overview.gradingPolicy.isConfigured && overview.gradingPolicy.enableGpaCgpa
                        ),
                        gpa: 4.0,
                        cgpa: 4.0
                      }
                    : undefined
                }
                referenceNumber="TEMPLATE-DRAFT-PREVIEW"
                serialNumber="SN-TEMPLATE-PREVIEW"
                issueDate={new Date().toISOString().slice(0, 10)}
              />
            </div>
          </div>
        )}

        {/* Create New Template Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
            <form
              onSubmit={handleCreateTemplate}
              className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-5 space-y-4 shadow-xl"
            >
              <h3 className="text-sm font-bold text-slate-900">Create New Document Template</h3>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Document Category</label>
                  <select
                    value={newTplType}
                    onChange={(e) => setNewTplType(e.target.value as DocumentTypeKey)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  >
                    <option value="admission_letter">Admission Letter</option>
                    <option value="statement_of_results">Statement of Results</option>
                    <option value="school_certificate">School Certificate</option>
                    <option value="student_id_card">Student ID Card</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Template Name</label>
                  <input
                    required
                    minLength={3}
                    value={newTplName}
                    onChange={(e) => setNewTplName(e.target.value)}
                    placeholder="e.g., 2025/2026 Special Direct Entry Offer"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Document Title</label>
                  <input
                    value={newTplTitle}
                    onChange={(e) => setNewTplTitle(e.target.value)}
                    placeholder="Official Document Heading"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Description</label>
                  <input
                    value={newTplDesc}
                    onChange={(e) => setNewTplDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Introduction Text</label>
                  <textarea
                    rows={3}
                    value={newTplIntro}
                    onChange={(e) => setNewTplIntro(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={tplBusy}
                  className="px-4 py-1.5 rounded-lg bg-[#062E22] text-white text-xs font-bold cursor-pointer"
                >
                  Create Draft Template
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // RENDER 2: DOCUMENT VERIFICATION TOOL
  // =========================================================================
  if (mode === 'verification') {
    return (
      <div className="max-w-3xl space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Official Document Authenticity Verification
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Verify any issued Admission Letter, Statement of Results, School Certificate, or Student ID Card by Reference Number, Serial Number, or Hash. Public verification on <code className="font-mono">/verify</code> exposes strictly minimal confirmation fields without confidential student PII.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runVerification(verifyQuery);
            }}
            className="flex flex-wrap gap-2"
          >
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={verifyQuery}
                onChange={(e) => setVerifyQuery(e.target.value)}
                placeholder="Enter Reference No (e.g., RIGCHEST/ADM/2026/01001) or Serial..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={verifying || !verifyQuery.trim()}
              className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-950 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
            >
              {verifying ? 'Checking Registry...' : 'Verify Reference'}
            </button>
          </form>

          {overview.recentDocuments.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500">Quick select recent reference:</span>
              {overview.recentDocuments.slice(0, 4).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setVerifyQuery(d.referenceNumber);
                    runVerification(d.referenceNumber);
                  }}
                  className="px-2 py-1 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 font-mono text-[11px] cursor-pointer"
                >
                  {d.referenceNumber}
                </button>
              ))}
            </div>
          )}
        </div>

        {verifyResult && (
          <div
            className={`border rounded-xl p-5 space-y-4 ${
              verifyResult.status === 'Valid'
                ? 'bg-emerald-50 border-emerald-200'
                : verifyResult.status === 'Revoked'
                ? 'bg-rose-50 border-rose-200'
                : 'bg-amber-50 border-amber-200'
            }`}
          >
            <div className="flex items-center gap-3">
              {verifyResult.status === 'Valid' ? (
                <ShieldCheck className="w-6 h-6 text-emerald-700 shrink-0" />
              ) : (
                <ShieldAlert
                  className={`w-6 h-6 shrink-0 ${
                    verifyResult.status === 'Revoked' ? 'text-rose-700' : 'text-amber-700'
                  }`}
                />
              )}
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Verification Status: {verifyResult.status}
                </p>
                <p className="text-xs text-slate-600">
                  {verifyResult.status === 'Valid'
                    ? 'This document matches an authentic, active institutional record.'
                    : verifyResult.status === 'Revoked'
                    ? `This document was officially revoked${
                        verifyResult.verification?.revokedReason
                          ? `: ${verifyResult.verification.revokedReason}`
                          : '.'
                      }`
                    : 'No issued document matches the supplied Reference Number or Serial.'}
                </p>
              </div>
            </div>

            {verifyResult.verification && (
              <div className="bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-[11px] text-slate-500">Document Type</p>
                  <p className="font-bold text-slate-900">{verifyResult.verification.documentTypeLabel}</p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Reference / Serial</p>
                  <p className="font-mono font-bold text-slate-900">
                    {verifyResult.verification.referenceNumber} · {verifyResult.verification.serialNumber}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Holder Full Name</p>
                  <p className="font-bold text-slate-900">{verifyResult.verification.holderName}</p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Matric / Reg No</p>
                  <p className="font-mono font-semibold text-slate-900">
                    {verifyResult.verification.registrationNumber}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Programme & Department</p>
                  <p className="font-semibold text-slate-800">
                    {verifyResult.verification.programmeName} ({verifyResult.verification.departmentName})
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Session / Issue Date</p>
                  <p className="font-semibold text-slate-800 tabular-nums">
                    {verifyResult.verification.session} · Issued {verifyResult.verification.issueDate}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // RENDER 3: DOCUMENT HISTORY, REPRINTING & REVOCATION
  // =========================================================================
  return (
    <div className="space-y-5">
      {histMsg && (
        <div
          className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
            histMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {histMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{histMsg.text}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={histSearch}
            onChange={(e) => setHistSearch(e.target.value)}
            placeholder="Search holder, reg no, ref..."
            className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-300"
          />
        </div>
        <select
          value={histType}
          onChange={(e) => setHistType(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
        >
          <option value="all">All Document Types</option>
          <option value="admission_letter">Admission Letters</option>
          <option value="statement_of_results">Statements of Results</option>
          <option value="school_certificate">School Certificates</option>
          <option value="student_id_card">Student ID Cards</option>
        </select>
        <select
          value={histStatus}
          onChange={(e) => setHistStatus(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="valid">Valid Only</option>
          <option value="revoked">Revoked Only</option>
        </select>
        <select
          value={histStudent}
          onChange={(e) => setHistStudent(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
        >
          <option value="all">All Students / Candidates</option>
          {overview.lookups.students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.fullName} ({s.matricNumber})
            </option>
          ))}
        </select>
      </div>

      {/* Issued Documents Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between text-xs">
          <span className="font-bold text-slate-900">
            Issued Document Registry ({histDocs.length})
          </span>
          {histLoading && <span className="text-slate-500">Filtering...</span>}
        </div>

        {histDocs.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            No generated documents match the active filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-600">
                  <th className="px-4 py-2.5">Reference & Serial</th>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5">Holder</th>
                  <th className="px-4 py-2.5">Template & Issuer</th>
                  <th className="px-4 py-2.5">Status / Reprints</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {histDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono">
                      <div className="font-bold text-slate-900">{doc.referenceNumber}</div>
                      <div className="text-[11px] text-slate-500">{doc.serialNumber}</div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800">
                      {DOCUMENT_TYPE_LABELS[doc.documentType]}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{doc.holderName}</div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {doc.registrationNumber} · {doc.programmeName}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 tabular-nums">
                      <div>
                        {doc.templateName} <span className="font-mono">v{doc.templateVersion}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {doc.issueDate} by {doc.generatedByName}
                      </div>
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <div
                        className={`font-bold uppercase text-[11px] ${
                          doc.status === 'valid' ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {doc.status === 'valid' ? 'Valid' : 'Revoked'}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Reprints: {doc.reprintCount || 0}
                      </div>
                      {doc.status === 'revoked' && doc.revokedReason && (
                        <div className="text-[10px] text-rose-700 max-w-[180px] truncate">
                          {doc.revokedReason}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectPreviewDoc(doc);
                          onOpenSubTab('preview');
                        }}
                        className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View</span>
                      </button>
                      <button
                        type="button"
                        disabled={doc.status === 'revoked'}
                        onClick={() => handleHistoryReprint(doc)}
                        className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Printer className="w-3 h-3" />
                        <span>Reprint</span>
                      </button>
                      {doc.status === 'valid' && (
                        <button
                          type="button"
                          onClick={() => {
                            setRevokeTarget(doc);
                            setRevokeReason('');
                            setRevokeConfirmed(false);
                          }}
                          className="px-2.5 py-1 rounded border border-rose-300 bg-white hover:bg-rose-50 font-semibold text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Ban className="w-3 h-3" />
                          <span>Revoke</span>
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

      {/* Revocation Confirmation Modal */}
      {revokeTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleRevokeSubmit}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl text-xs"
          >
            <div className="flex items-start gap-2.5 text-rose-800">
              <Ban className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">Revoke Issued Document</h3>
                <p className="text-slate-600 mt-0.5">
                  Revoking <strong className="font-mono">{revokeTarget.referenceNumber}</strong> ({revokeTarget.holderName}) marks it permanently invalid in both internal and public verification registries and prevents future reprinting.
                </p>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Official Revocation Reason (Min 5 characters)
              </label>
              <textarea
                required
                minLength={5}
                rows={3}
                value={revokeReason}
                onChange={(e) => setRevokeReason(e.target.value)}
                placeholder="State reason for cancellation or re-issuance..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>

            <label className="flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={revokeConfirmed}
                onChange={(e) => setRevokeConfirmed(e.target.checked)}
              />
              <span>I confirm permanent revocation of this issued document.</span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRevokeTarget(null)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={revoking || !revokeConfirmed || revokeReason.trim().length < 5}
                className="px-4 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 disabled:opacity-50 text-white font-bold cursor-pointer"
              >
                {revoking ? 'Revoking...' : 'Confirm Revocation'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
