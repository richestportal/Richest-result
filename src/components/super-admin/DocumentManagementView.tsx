import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutGrid,
  FileText,
  FileCheck2,
  Award,
  CreditCard,
  FileCode2,
  Eye,
  ShieldCheck,
  History,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { GeneratedDocumentRecord } from '../../types';
import { DocumentsOverviewPayload } from './types';
import {
  DocumentOverviewAndStudiosTab,
  DocumentSubTab
} from './documents/DocumentOverviewAndStudiosTab';
import { TemplateStudioAndVerificationTab } from './documents/TemplateStudioAndVerificationTab';

export const DocumentManagementView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<DocumentSubTab>('overview');
  const [overview, setOverview] = useState<DocumentsOverviewPayload | null>(null);
  const [selectedDocPreview, setSelectedDocPreview] = useState<GeneratedDocumentRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/super-admin/documents/overview', {
        credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to load Document Management overview.');
      }
      setOverview(data);
    } catch (err: any) {
      setError(err?.message || 'Unable to load Document Management & Template Studio.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleDocumentGenerated = async (doc: GeneratedDocumentRecord) => {
    setSelectedDocPreview(doc);
    await loadOverview();
    setActiveTab('preview');
  };

  const tabs: Array<{
    key: DocumentSubTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: 'overview', label: 'Document Overview', icon: LayoutGrid },
    { key: 'admission_letter', label: 'Admission Letter Studio', icon: FileText },
    { key: 'statement_of_results', label: 'Statement of Results Studio', icon: FileCheck2 },
    { key: 'school_certificate', label: 'School Certificate Studio', icon: Award },
    { key: 'student_id_card', label: 'Student ID Card Studio', icon: CreditCard },
    { key: 'templates', label: 'Template Editor', icon: FileCode2 },
    { key: 'preview', label: 'Document Preview', icon: Eye },
    { key: 'verification', label: 'Document Verification', icon: ShieldCheck },
    { key: 'history', label: 'Document History', icon: History }
  ];

  return (
    <div className="space-y-6">
      {/* Header (hidden when printing A4 / CR-80 documents) */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Document Management & Template Studio
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Official admission letters, Senate-approved statements of results, school certificates, CR-80 student ID cards, versioned templates, and registry verification.
          </p>
        </div>
        <button
          type="button"
          onClick={loadOverview}
          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* 9-View Navigation Strip */}
      <div className="border-b border-slate-200 flex flex-wrap gap-1 print:hidden">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-3 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                isActive
                  ? 'border-[#062E22] text-[#062E22]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2 print:hidden">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && !overview ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-xs text-slate-500">
          Loading Document Management & Template Studio...
        </div>
      ) : overview ? (
        activeTab === 'templates' || activeTab === 'verification' || activeTab === 'history' ? (
          <TemplateStudioAndVerificationTab
            mode={activeTab}
            overview={overview}
            onRefreshOverview={loadOverview}
            onSelectPreviewDoc={setSelectedDocPreview}
            onOpenSubTab={setActiveTab}
          />
        ) : (
          <DocumentOverviewAndStudiosTab
            mode={activeTab}
            overview={overview}
            selectedDocPreview={selectedDocPreview}
            onGenerated={handleDocumentGenerated}
            onSelectPreviewDoc={setSelectedDocPreview}
            onOpenSubTab={setActiveTab}
          />
        )
      ) : null}
    </div>
  );
};
