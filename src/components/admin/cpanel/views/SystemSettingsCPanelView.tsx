import React, { useState } from 'react';
import {
  Sliders,
  Database,
  Download,
  Upload,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  Save,
  Server,
  ShieldAlert,
  Power
} from 'lucide-react';
import { FeatureFlags } from '../../../../types';

interface SystemSettingsCPanelViewProps {
  featureFlags: FeatureFlags;
  initialTab?: 'flags' | 'backup';
  onRefresh: () => void;
}

export const SystemSettingsCPanelView: React.FC<SystemSettingsCPanelViewProps> = ({
  featureFlags: propFlags,
  initialTab = 'flags',
  onRefresh
}) => {
  const [activeTab, setActiveTab] = useState<'flags' | 'backup'>(initialTab);
  const [flags, setFlags] = useState<FeatureFlags>(propFlags);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleSaveFlags = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/feature-flags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ featureFlags: flags })
      });
      if (res.ok) {
        alert('Institutional Feature Flags & Maintenance parameters updated!');
        onRefresh();
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleExportBackup = () => {
    window.open('/api/admin/backup/export', '_blank');
  };

  const handleResetDatabase = async () => {
    if (
      !window.confirm(
        'CRITICAL WARNING: This will re-seed and reset the entire RIGCHEST institutional database to default factory state. All custom entries will be restored to initial seed. Proceed?'
      )
    ) {
      return;
    }

    setResetting(true);
    try {
      const res = await fetch('/api/admin/reset-db', { method: 'POST' });
      if (res.ok) {
        alert('Institutional database successfully re-seeded to factory default state!');
        onRefresh();
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Switcher */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('flags')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'flags'
                ? 'bg-slate-800 text-white border border-slate-700'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Feature Flags & Maintenance</span>
          </button>

          <button
            onClick={() => setActiveTab('backup')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'backup'
                ? 'bg-red-800 text-white shadow-md shadow-red-950'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Database Backup & Disaster Recovery</span>
          </button>
        </div>

        {activeTab === 'flags' && (
          <button
            onClick={handleSaveFlags}
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save System Flags'}</span>
          </button>
        )}
      </div>

      {/* FEATURE FLAGS */}
      {activeTab === 'flags' && (
        <div className="space-y-6">
          {/* Maintenance Mode Callout */}
          <div
            className={`p-5 rounded-2xl border transition-all ${
              flags.maintenanceMode
                ? 'bg-rose-950/60 border-rose-600/60 text-rose-200'
                : 'bg-slate-900 border-slate-800 text-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-xl ${flags.maintenanceMode ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
                  <Power className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-white">Institutional Maintenance Mode</h4>
                  <p className="text-xs text-slate-400">
                    When active, public visitors and standard students see an official maintenance notice. Super Admins bypass automatically.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={flags.maintenanceMode}
                  onChange={e => setFlags({ ...flags, maintenanceMode: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-600"></div>
              </label>
            </div>

            {flags.maintenanceMode && (
              <div className="mt-4 pt-3 border-t border-rose-800/40 text-xs">
                <label className="font-bold text-rose-300 block mb-1">Maintenance Notice Message</label>
                <input
                  type="text"
                  value={flags.maintenanceMessage ?? ''}
                  onChange={e => setFlags({ ...flags, maintenanceMessage: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-rose-700/50 rounded-xl text-white font-medium"
                />
              </div>
            )}
          </div>

          {/* Module Feature Flags Grid */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
            <h4 className="text-sm font-black text-white border-b border-slate-800 pb-3">
              Portal Capability & Student Feature Toggles
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <label className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer hover:border-slate-700">
                <div>
                  <div className="font-bold text-white">Online Admissions Application</div>
                  <div className="text-[11px] text-slate-400">Permit prospective students to submit new 2025/2026 applications</div>
                </div>
                <input
                  type="checkbox"
                  checked={flags.enableOnlineAdmissions}
                  onChange={e => setFlags({ ...flags, enableOnlineAdmissions: e.target.checked })}
                  className="rounded accent-teal-500 w-4 h-4"
                />
              </label>

              <label className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer hover:border-slate-700">
                <div>
                  <div className="font-bold text-white">Applicant Status Checking Portal</div>
                  <div className="text-[11px] text-slate-400">Allow candidates to check admission lists and print letters</div>
                </div>
                <input
                  type="checkbox"
                  checked={flags.enableApplicantStatusCheck}
                  onChange={e => setFlags({ ...flags, enableApplicantStatusCheck: e.target.checked })}
                  className="rounded accent-teal-500 w-4 h-4"
                />
              </label>

              <label className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer hover:border-slate-700">
                <div>
                  <div className="font-bold text-white">CBT Examination System</div>
                  <div className="text-[11px] text-slate-400">Enable computerized screening and semester testing modules</div>
                </div>
                <input
                  type="checkbox"
                  checked={flags.enableCBTExams}
                  onChange={e => setFlags({ ...flags, enableCBTExams: e.target.checked })}
                  className="rounded accent-teal-500 w-4 h-4"
                />
              </label>

              <label className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer hover:border-slate-700">
                <div>
                  <div className="font-bold text-white">Remita Bursary Online Payments</div>
                  <div className="text-[11px] text-slate-400">Permit online bank cards and RRR invoice generation</div>
                </div>
                <input
                  type="checkbox"
                  checked={flags.enableFeePayments}
                  onChange={e => setFlags({ ...flags, enableFeePayments: e.target.checked })}
                  className="rounded accent-teal-500 w-4 h-4"
                />
              </label>

              <label className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer hover:border-slate-700">
                <div>
                  <div className="font-bold text-white">Semester Course Registration</div>
                  <div className="text-[11px] text-slate-400">Enable students to register curriculum course units online</div>
                </div>
                <input
                  type="checkbox"
                  checked={flags.enableCourseRegistration}
                  onChange={e => setFlags({ ...flags, enableCourseRegistration: e.target.checked })}
                  className="rounded accent-teal-500 w-4 h-4"
                />
              </label>

              <label className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer hover:border-slate-700">
                <div>
                  <div className="font-bold text-white">Online Results & Transcript Checker</div>
                  <div className="text-[11px] text-slate-400">Expose approved examination grades to student dashboards</div>
                </div>
                <input
                  type="checkbox"
                  checked={flags.enableResultsChecking}
                  onChange={e => setFlags({ ...flags, enableResultsChecking: e.target.checked })}
                  className="rounded accent-teal-500 w-4 h-4"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* DATABASE BACKUP & RESTORE */}
      {activeTab === 'backup' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
          <div className="border-b border-slate-800 pb-3">
            <h4 className="text-base font-black text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-red-400" />
              Database Backup Snapshot & Recovery Center
            </h4>
            <p className="text-xs text-slate-400">
              Download complete institutional JSON data archives or trigger authorized factory re-seeding
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Export */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Download className="w-5 h-5" />
              </div>
              <h5 className="font-bold text-white text-sm">Download Institutional Snapshot</h5>
              <p className="text-slate-400 leading-relaxed">
                Generates an instant, complete JSON archive of all website pages, navigation links, student profiles, academic courses, fee ledgers, and audit logs.
              </p>
              <button
                onClick={handleExportBackup}
                className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold flex items-center justify-center gap-2 transition-colors shadow-md shadow-emerald-950"
              >
                <Download className="w-4 h-4" />
                <span>Download Database JSON Backup</span>
              </button>
            </div>

            {/* Factory Re-seed */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-red-900/40 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h5 className="font-bold text-rose-300 text-sm">Factory Re-seed & Reset</h5>
              <p className="text-slate-400 leading-relaxed">
                Restores the institutional database schema and seed data to the initial factory baseline. Useful for demo testing or clearing corrupt states.
              </p>
              <button
                onClick={handleResetDatabase}
                disabled={resetting}
                className="w-full py-2.5 rounded-xl bg-rose-800 hover:bg-rose-700 text-white font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${resetting ? 'animate-spin' : ''}`} />
                <span>{resetting ? 'Re-seeding System...' : 'Factory Re-seed Institutional Database'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
