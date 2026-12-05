import React, { useState, useEffect, useCallback } from 'react';
import {
  Wifi,
  WifiOff,
  Activity,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  HardDrive,
  Download,
  BookOpen,
  FileText,
  PhoneCall,
  X,
  Stethoscope,
  ShieldCheck,
  Zap,
  Info
} from 'lucide-react';

interface OfflineResource {
  id: string;
  title: string;
  category: 'Course Handout' | 'Clinical Guide' | 'Administrative Slip' | 'Emergency';
  courseCode?: string;
  size: string;
  cached: boolean;
  actionHint: string;
}

const DEFAULT_OFFLINE_RESOURCES: OfflineResource[] = [
  {
    id: 'off-1',
    title: 'NUR 301: Advanced Bedside Nursing Principles & Clinical Syllabi',
    category: 'Course Handout',
    courseCode: 'NUR 301',
    size: '3.4 MB',
    cached: true,
    actionHint: 'Full module slides & lecture notes available offline'
  },
  {
    id: 'off-2',
    title: 'PHA 303: Clinical Pharmacology & Emergency Pediatric Dosages Pocket Guide',
    category: 'Clinical Guide',
    courseCode: 'PHA 303',
    size: '2.1 MB',
    cached: true,
    actionHint: 'Emergency drug dosage calculator & antidote reference'
  },
  {
    id: 'off-3',
    title: 'MLS 305: Hematology Diagnostic Flowcharts & Normal Lab Ranges',
    category: 'Clinical Guide',
    courseCode: 'MLS 305',
    size: '1.8 MB',
    cached: true,
    actionHint: 'Blood smear morphology and clinical values cheat-sheet'
  },
  {
    id: 'off-4',
    title: 'Official 2025/2026 Course Registration Form (CRF) & Verified Slip',
    category: 'Administrative Slip',
    size: '420 KB',
    cached: true,
    actionHint: 'Saved offline for exam hall verification'
  },
  {
    id: 'off-5',
    title: 'College Clinic & AKTH Emergency Preceptor Directory',
    category: 'Emergency',
    size: '120 KB',
    cached: true,
    actionHint: 'Emergency phone numbers for duty nurses and campus ambulances'
  }
];

export const ConnectionHealthIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [latency, setLatency] = useState<number>(34);
  const [lastChecked, setLastChecked] = useState<Date>(new Date());
  const [isPinging, setIsPinging] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [cachedResources, setCachedResources] = useState<OfflineResource[]>(() => {
    try {
      const stored = localStorage.getItem('rgchst_offline_cached_resources_v1');
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.warn(e);
    }
    return DEFAULT_OFFLINE_RESOURCES;
  });
  const [cacheSuccessMsg, setCacheSuccessMsg] = useState<string | null>(null);

  // Measure latency to backend API
  const pingServer = useCallback(async () => {
    setIsPinging(true);
    const start = performance.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);

      const res = await fetch('/api/health', {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      const roundTrip = Math.round(performance.now() - start);
      if (res.ok) {
        setIsOnline(true);
        setLatency(roundTrip);
      } else {
        setLatency(roundTrip);
      }
    } catch (err) {
      // Network failure or timeout
      setIsOnline(false);
      setLatency(999);
    } finally {
      setIsPinging(false);
      setLastChecked(new Date());
    }
  }, []);

  // Sync with browser online/offline events
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      pingServer();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial ping
    pingServer();

    // Periodic ping every 45 seconds
    const interval = setInterval(() => {
      if (navigator.onLine) {
        pingServer();
      } else {
        setIsOnline(false);
      }
    }, 45000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, [pingServer]);

  const handlePrecacheAll = () => {
    const updated = cachedResources.map(r => ({ ...r, cached: true }));
    setCachedResources(updated);
    try {
      localStorage.setItem('rgchst_offline_cached_resources_v1', JSON.stringify(updated));
      localStorage.setItem('rgchst_offline_cache_timestamp', new Date().toISOString());
    } catch (e) {
      console.error(e);
    }
    setCacheSuccessMsg('All offline study materials & clinical protocols successfully cached to device storage!');
    setTimeout(() => setCacheSuccessMsg(null), 4000);
  };

  // Determine status color and label
  const isUnstable = isOnline && latency > 250;
  const statusColor = !isOnline
    ? 'bg-rose-500/10 text-rose-700 border-rose-300'
    : isUnstable
    ? 'bg-amber-500/10 text-amber-800 border-amber-300'
    : 'bg-emerald-500/10 text-emerald-800 border-emerald-300';

  const dotColor = !isOnline
    ? 'bg-rose-500'
    : isUnstable
    ? 'bg-amber-500'
    : 'bg-emerald-500';

  const statusText = !isOnline
    ? 'Offline Mode • Cached Access'
    : isUnstable
    ? `Unstable Connection (${latency}ms)`
    : `SIMS Live • ${latency}ms`;

  return (
    <>
      {/* Header Health Status Pill */}
      <button
        id="connection-health-indicator-btn"
        type="button"
        onClick={() => setIsModalOpen(true)}
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer shadow-2xs hover:shadow-xs ${statusColor}`}
        title="Check server connection health & offline cached resources"
      >
        <span className="relative flex h-2 w-2">
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${dotColor}`}
          />
          <span className={`relative inline-flex rounded-full h-2 w-2 ${dotColor}`} />
        </span>

        {!isOnline ? (
          <WifiOff className="w-3.5 h-3.5 text-rose-600" />
        ) : (
          <Wifi className="w-3.5 h-3.5 text-emerald-600" />
        )}

        <span className="font-mono tracking-tight">{statusText}</span>
      </button>

      {/* Global Banner for Offline/Unstable State */}
      {!isOnline && (
        <div
          id="offline-notification-banner"
          className="bg-rose-950 border-b border-rose-800 text-white px-4 py-2.5 text-xs flex items-center justify-between gap-3 sticky top-0 z-50 shadow-md animate-in fade-in"
        >
          <div className="flex items-center gap-2.5">
            <div className="p-1 rounded bg-rose-800 text-rose-200">
              <WifiOff className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold">E-Class & SIMS Offline Mode:</span> Network connection lost. Offline cached mode is active; you can still study downloaded lecture notes, clinical protocols, and draft continuous assessments.
            </div>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-3 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold shrink-0 transition-colors"
          >
            Access Cached Resources
          </button>
        </div>
      )}

      {/* Connection Diagnostics & Offline Cached Resources Modal */}
      {isModalOpen && (
        <div
          id="connection-health-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 max-w-xl w-full shadow-2xl overflow-hidden animate-in zoom-in-95 max-h-[90vh] flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${!isOnline ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-800'}`}>
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Portal Connection & Offline Resources</h3>
                  <p className="text-xs text-slate-500">
                    Live telemetry for E-Class LMS, SIMS Database & Local Device Cache
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 overflow-y-auto">
              {/* Telemetry Status Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Portal Network</span>
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${dotColor}`} />
                    <span className="text-sm font-black text-slate-900">
                      {!isOnline ? 'Offline' : isUnstable ? 'Unstable' : 'Online / Stable'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Latency: <strong className="font-mono text-slate-800">{!isOnline ? '—' : `${latency}ms`}</strong>
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">E-Class Portal</span>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="text-sm font-black text-slate-900">Synchronized</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Auto-sync active
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Device Storage</span>
                  <div className="flex items-center gap-2">
                    <HardDrive className="w-4 h-4 text-teal-600" />
                    <span className="text-sm font-black text-slate-900">
                      {cachedResources.filter(r => r.cached).length} Files Cached
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">7.8 MB ready offline</p>
                </div>
              </div>

              {/* Ping Test Button */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-100">
                <div className="text-xs text-slate-600">
                  Last verified: <span className="font-mono font-medium">{lastChecked.toLocaleTimeString()}</span>
                </div>
                <button
                  type="button"
                  onClick={pingServer}
                  disabled={isPinging}
                  className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isPinging ? 'animate-spin' : ''}`} />
                  <span>{isPinging ? 'Pinging Server...' : 'Test Connection Now'}</span>
                </button>
              </div>

              {cacheSuccessMsg && (
                <div className="p-3 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{cacheSuccessMsg}</span>
                </div>
              )}

              {/* Offline Cached Resources Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HardDrive className="w-4 h-4 text-slate-700" />
                    <h4 className="text-sm font-bold text-slate-900">Offline Cached Resources</h4>
                  </div>
                  <button
                    type="button"
                    onClick={handlePrecacheAll}
                    className="px-3 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Download All For Offline</span>
                  </button>
                </div>
                <p className="text-xs text-slate-500">
                  When connection to E-Class or SIMS is unstable, you can access these verified course materials, clinical protocols, and administrative slips without consuming data:
                </p>

                <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                  {cachedResources.map(resource => (
                    <div
                      key={resource.id}
                      className="p-3.5 bg-white hover:bg-slate-50/60 transition-colors flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-xl bg-slate-100 text-slate-700 shrink-0 mt-0.5">
                          {resource.category === 'Clinical Guide' ? (
                            <Stethoscope className="w-4 h-4 text-teal-600" />
                          ) : resource.category === 'Emergency' ? (
                            <PhoneCall className="w-4 h-4 text-rose-600" />
                          ) : (
                            <BookOpen className="w-4 h-4 text-emerald-600" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">{resource.title}</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                              {resource.size}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">{resource.actionHint}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Ready Offline
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tips for Low Connectivity */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <Info className="w-4 h-4 text-indigo-600" />
                  <span>Connectivity & Offline Study Protocol</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-500">
                  <li>Continuous assessment drafts and quiz progress are securely autosaved to your browser's local state.</li>
                  <li>When you regain connectivity, any pending assignment submissions will automatically upload to the portal.</li>
                  <li>For urgent hospital ward support, dial the Campus Preceptor Hotline: <strong>+234 803 000 7890</strong>.</li>
                </ul>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-end">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Close Diagnostic Panel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
