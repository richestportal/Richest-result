import React, { useState, useEffect, useCallback } from 'react';
import {
  Building2,
  Palette,
  BookOpen,
  UserPlus,
  MonitorCheck,
  Award,
  Sliders,
  Bell,
  Globe,
  History,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { SystemSettingsOverviewPayload } from './types';
import { ProfileBrandingWebsiteTab } from './settings/ProfileBrandingWebsiteTab';
import { OperationsModulesHistoryTab } from './settings/OperationsModulesHistoryTab';

type SettingsSubTab =
  | 'profile'
  | 'branding'
  | 'academic'
  | 'admission'
  | 'cbt'
  | 'results'
  | 'modules'
  | 'notifications'
  | 'website'
  | 'history';

export const SystemSettingsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SettingsSubTab>('profile');
  const [overview, setOverview] = useState<SystemSettingsOverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/super-admin/settings/overview', {
        credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to load system settings overview.');
      }
      setOverview(data);
    } catch (err: any) {
      setError(err?.message || 'Unable to load System Settings & Configuration Centre.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const tabs: Array<{
    key: SettingsSubTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: 'profile', label: 'School Profile', icon: Building2 },
    { key: 'branding', label: 'Branding & Appearance', icon: Palette },
    { key: 'academic', label: 'Academic Configuration', icon: BookOpen },
    { key: 'admission', label: 'Admission Settings', icon: UserPlus },
    { key: 'cbt', label: 'CBT Settings', icon: MonitorCheck },
    { key: 'results', label: 'Results Settings', icon: Award },
    { key: 'modules', label: 'Module Control', icon: Sliders },
    { key: 'notifications', label: 'Notifications', icon: Bell },
    { key: 'website', label: 'Website Configuration', icon: Globe },
    { key: 'history', label: 'Settings History', icon: History }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            System Settings, School Branding & Configuration
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Central institutional configuration across profile, branding, academic calendar, admissions, CBT, results publication, modules, announcements, website CMS, and versioned rollback.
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

      {/* 10-Tab Settings Navigation */}
      <div className="border-b border-slate-200 flex flex-wrap gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-3 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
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
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && !overview ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-xs text-slate-500">
          Loading System Settings & Configuration Centre...
        </div>
      ) : overview ? (
        activeTab === 'profile' || activeTab === 'branding' || activeTab === 'website' ? (
          <ProfileBrandingWebsiteTab
            mode={activeTab}
            overview={overview}
            onSaved={loadOverview}
          />
        ) : (
          <OperationsModulesHistoryTab
            mode={activeTab}
            overview={overview}
            onSaved={loadOverview}
          />
        )
      ) : null}
    </div>
  );
};
