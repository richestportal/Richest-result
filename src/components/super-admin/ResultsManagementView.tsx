import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutGrid,
  UserCheck,
  BookOpen,
  MonitorCheck,
  CheckSquare,
  Edit3,
  Sliders,
  BarChart3,
  FileSpreadsheet,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import {
  EnrichedAcademicResult,
  ResultsOverviewPayload
} from './types';
import { ResultsOverviewAndProcessingTab } from './results/ResultsOverviewAndProcessingTab';
import { ApprovalCorrectionGradingTab } from './results/ApprovalCorrectionGradingTab';
import { SheetsAndAnalyticsTab } from './results/SheetsAndAnalyticsTab';

type ResultsSubTab =
  | 'overview'
  | 'individual'
  | 'course'
  | 'exam'
  | 'approval'
  | 'corrections'
  | 'grading'
  | 'analytics'
  | 'sheets';

export const ResultsManagementView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ResultsSubTab>('overview');
  const [overview, setOverview] = useState<ResultsOverviewPayload | null>(null);
  const [results, setResults] = useState<EnrichedAcademicResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ovRes, listRes] = await Promise.all([
        fetch('/api/super-admin/results/overview', { credentials: 'include' }),
        fetch('/api/super-admin/results/list', { credentials: 'include' })
      ]);
      const ovJson = await ovRes.json();
      const listJson = await listRes.json();
      if (!ovRes.ok) throw new Error(ovJson?.error || 'Failed to load results dashboard overview.');
      if (!listRes.ok) throw new Error(listJson?.error || 'Failed to load academic results list.');
      setOverview(ovJson);
      setResults(listJson.results || []);
    } catch (err: any) {
      setError(err?.message || 'Unable to load Results Management workspace.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const tabs: Array<{
    key: ResultsSubTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: 'overview', label: 'Overview', icon: LayoutGrid },
    { key: 'individual', label: 'Individual Results', icon: UserCheck },
    { key: 'course', label: 'Course Results', icon: BookOpen },
    { key: 'exam', label: 'Examination Results', icon: MonitorCheck },
    { key: 'approval', label: 'Result Approval', icon: CheckSquare },
    { key: 'corrections', label: 'Result Corrections', icon: Edit3 },
    { key: 'grading', label: 'Grading Configuration', icon: Sliders },
    { key: 'analytics', label: 'Performance Analytics', icon: BarChart3 },
    { key: 'sheets', label: 'Result Reports', icon: FileSpreadsheet }
  ];

  return (
    <div className="space-y-6">
      {/* Header (hidden when printing A4 Result Sheets) */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Results Management & Grading Control</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Complete processing, official grading policy governance, multi-stage approvals, immutable corrections, printable sheets, and approved analytics.
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {/* Sub-navigation Tabs */}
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

      {loading && !overview ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-xs text-slate-500">
          Loading Results Management Centre...
        </div>
      ) : error ? (
        <div className="bg-white border border-rose-200 rounded-xl p-6 text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : overview ? (
        <>
          {(activeTab === 'overview' ||
            activeTab === 'individual' ||
            activeTab === 'course' ||
            activeTab === 'exam') && (
            <ResultsOverviewAndProcessingTab
              mode={activeTab}
              overview={overview}
              results={results}
              onRefresh={loadData}
            />
          )}
          {(activeTab === 'approval' ||
            activeTab === 'corrections' ||
            activeTab === 'grading') && (
            <ApprovalCorrectionGradingTab
              mode={activeTab}
              overview={overview}
              results={results}
              onRefresh={loadData}
            />
          )}
          {(activeTab === 'analytics' || activeTab === 'sheets') && (
            <SheetsAndAnalyticsTab mode={activeTab} overview={overview} />
          )}
        </>
      ) : null}
    </div>
  );
};
