import React, { useState, useEffect, useCallback } from 'react';
import {
  MonitorCheck,
  FileQuestion,
  Calendar,
  Wifi,
  BarChart3,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { CBTOverviewPayload } from './types';
import { ExamManagementTab } from './cbt/ExamManagementTab';
import { QuestionBankTab } from './cbt/QuestionBankTab';
import { OfflineSyncPanel, CBTReportsPanel } from './cbt/OfflineSyncReportsTab';

type CBTSubTab = 'exams' | 'schedule' | 'question_bank' | 'offline_sync' | 'reports';

export const CBTManagementView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CBTSubTab>('exams');
  const [overview, setOverview] = useState<CBTOverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/super-admin/cbt/overview', { credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to load CBT Management data.');
      setOverview(data);
    } catch (err: any) {
      setError(err?.message || 'Unable to load CBT Management console.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const tabs: Array<{ key: CBTSubTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: 'exams', label: 'Examinations & Assignment', icon: MonitorCheck },
    { key: 'schedule', label: 'Schedule & Conflicts', icon: Calendar },
    { key: 'question_bank', label: 'Question Bank', icon: FileQuestion },
    { key: 'offline_sync', label: 'Online & Offline Sync', icon: Wifi },
    { key: 'reports', label: 'Reports & Analytics', icon: BarChart3 }
  ];

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">CBT Examination Control & Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Central authority for RICHEST computer-based examinations, schedules, question banks, eligibility, and offline sync.
          </p>
        </div>
        <button
          type="button"
          onClick={loadOverview}
          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {/* Real KPI Summary Strip */}
      {overview && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <p className="text-[11px] font-medium text-slate-500">Total Exams</p>
            <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">{overview.stats.totalExams}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <p className="text-[11px] font-medium text-slate-500">Published</p>
            <p className="text-xl font-bold text-emerald-800 tabular-nums mt-0.5">{overview.stats.publishedExams}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <p className="text-[11px] font-medium text-slate-500">Active / Scheduled</p>
            <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
              {overview.stats.activeNowCount} / {overview.stats.scheduledCount}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <p className="text-[11px] font-medium text-slate-500">Question Bank</p>
            <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">{overview.stats.questionBankCount}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <p className="text-[11px] font-medium text-slate-500">Live Sessions</p>
            <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">{overview.stats.liveSessionsCount}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <p className="text-[11px] font-medium text-slate-500">Total Submissions</p>
            <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">{overview.stats.totalAttempts}</p>
          </div>
        </div>
      )}

      {/* Sub-Module Navigation Tabs */}
      <div className="border-b border-slate-200 flex flex-wrap gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-3.5 py-2.5 text-xs font-semibold inline-flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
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

      {/* Active Workspace */}
      {loading && !overview ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-xs text-slate-500">
          Loading CBT Examination Control Centre...
        </div>
      ) : error ? (
        <div className="bg-white border border-rose-200 rounded-xl p-6 text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : overview ? (
        <>
          {(activeTab === 'exams' || activeTab === 'schedule') && (
            <ExamManagementTab
              exams={overview.exams}
              categories={overview.categories}
              studentGroups={overview.studentGroups}
              lookups={overview.lookups}
              initialMode={activeTab === 'schedule' ? 'schedule' : 'list'}
              onRefresh={loadOverview}
            />
          )}
          {activeTab === 'question_bank' && (
            <QuestionBankTab lookups={overview.lookups} onDataChanged={loadOverview} />
          )}
          {activeTab === 'offline_sync' && (
            <OfflineSyncPanel exams={overview.exams} onSynced={loadOverview} />
          )}
          {activeTab === 'reports' && <CBTReportsPanel exams={overview.exams} />}
        </>
      ) : null}
    </div>
  );
};
