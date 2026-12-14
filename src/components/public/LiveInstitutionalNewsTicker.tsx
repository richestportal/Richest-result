import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  AlertTriangle,
  Bell,
  Volume2,
  VolumeX,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Radio,
  Clock,
  ShieldCheck,
  Building2,
  Layers,
  ArrowRight,
  Share2,
  Download,
  Printer,
  CheckCircle2,
  Filter,
  PlusCircle,
  RefreshCw,
  X
} from 'lucide-react';
import { AnnouncementItem } from '../../types';
import { OfficialSealLogo } from '../common/OfficialSealLogo';

interface LiveInstitutionalNewsTickerProps {
  initialAnnouncements?: AnnouncementItem[];
  onNavigate: (view: string) => void;
  onOpenFeedModal?: () => void;
}

export const LiveInstitutionalNewsTicker: React.FC<LiveInstitutionalNewsTickerProps> = ({
  initialAnnouncements = [],
  onNavigate,
  onOpenFeedModal
}) => {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(initialAnnouncements);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [cycleSpeedMs, setCycleSpeedMs] = useState<number>(5500);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<AnnouncementItem | null>(null);
  const [isSimulateModalOpen, setIsSimulateModalOpen] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('Just now');
  const [newAlertBadge, setNewAlertBadge] = useState<boolean>(false);

  // Form state for test broadcast simulation
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastCategory, setBroadcastCategory] = useState<'Academic' | 'Admission' | 'Clinical' | 'Examination' | 'Bursary' | 'Emergency' | 'General'>('Admission');
  const [broadcastPriority, setBroadcastPriority] = useState<'normal' | 'high' | 'urgent'>('urgent');
  const [broadcastAudience, setBroadcastAudience] = useState<'all' | 'students' | 'staff' | 'applicants'>('all');
  const [broadcastActionLabel, setBroadcastActionLabel] = useState('View Guidelines');
  const [isSubmittingBroadcast, setIsSubmittingBroadcast] = useState(false);

  const prevCountRef = useRef<number>(initialAnnouncements.length);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Play subtle gentle notification chime using Web Audio API
  const playAlertChime = (isUrgent: boolean) => {
    if (!soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = isUrgent ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(isUrgent ? 680 : 520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(isUrgent ? 880 : 780, ctx.currentTime + 0.15);
      
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch (e) {
      console.warn('Audio chime unsupported or blocked by browser policy:', e);
    }
  };

  // Fetch latest announcements from server
  const fetchLiveAnnouncements = async (isManual = false) => {
    if (isManual) setIsRefreshing(true);
    try {
      const res = await fetch('/api/announcements/live');
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const json = await res.json();
        if (json.announcements && Array.isArray(json.announcements)) {
          // Check if new announcements arrived
          if (json.announcements.length > prevCountRef.current && prevCountRef.current > 0) {
            setNewAlertBadge(true);
            const latest = json.announcements[0];
            playAlertChime(latest?.priority === 'urgent');
            // Auto switch to the newest announcement
            setCurrentIndex(0);
          }
          prevCountRef.current = json.announcements.length;
          setAnnouncements(json.announcements);
          setLastSyncTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
        }
      }
    } catch (err) {
      console.error('Failed to poll live announcements:', err);
    } finally {
      if (isManual) {
        setTimeout(() => setIsRefreshing(false), 500);
      }
    }
  };

  // Initial fetch, CPanel live update listener, and 15s polling interval
  useEffect(() => {
    fetchLiveAnnouncements();
    const onUpdated = () => fetchLiveAnnouncements(true);
    window.addEventListener('rigchest:cpanel-updated', onUpdated);
    const interval = setInterval(() => {
      fetchLiveAnnouncements();
    }, 15000);
    return () => {
      window.removeEventListener('rigchest:cpanel-updated', onUpdated);
      clearInterval(interval);
    };
  }, [soundEnabled]);

  // Auto cycle ticker timer
  useEffect(() => {
    if (!isPlaying || announcements.length <= 1) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % announcements.length);
    }, cycleSpeedMs);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, cycleSpeedMs, announcements.length]);

  const handleNext = () => {
    if (announcements.length === 0) return;
    setCurrentIndex(prev => (prev + 1) % announcements.length);
    setNewAlertBadge(false);
  };

  const handlePrev = () => {
    if (announcements.length === 0) return;
    setCurrentIndex(prev => (prev - 1 + announcements.length) % announcements.length);
    setNewAlertBadge(false);
  };

  const handleBroadcastSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastMessage.trim()) return;

    setIsSubmittingBroadcast(true);
    try {
      const res = await fetch('/api/announcements/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: broadcastTitle.trim(),
          message: broadcastMessage.trim(),
          category: broadcastCategory,
          priority: broadcastPriority,
          targetAudience: broadcastAudience,
          actionLabel: broadcastActionLabel || undefined,
          actionUrl: broadcastCategory === 'Admission' ? 'admission_wizard' : 'news_events'
        })
      });

      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        if (data.announcements) {
          setAnnouncements(data.announcements);
          prevCountRef.current = data.announcements.length;
          setCurrentIndex(0);
          playAlertChime(broadcastPriority === 'urgent');
        }
        setIsSimulateModalOpen(false);
        setBroadcastTitle('');
        setBroadcastMessage('');
      }
    } catch (err) {
      console.error('Failed to post announcement:', err);
    } finally {
      setIsSubmittingBroadcast(false);
    }
  };

  if (!announcements || announcements.length === 0) {
    return null;
  }

  const currentItem = announcements[currentIndex] || announcements[0];

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return {
          barBg: 'bg-rose-950/95 border-rose-800 text-rose-100',
          badgeBg: 'bg-rose-600 text-white shadow-rose-900/50',
          indicator: 'bg-rose-400',
          label: 'URGENT DISPATCH'
        };
      case 'high':
        return {
          barBg: 'bg-amber-950/90 border-amber-800 text-amber-100',
          badgeBg: 'bg-amber-600 text-white shadow-amber-900/50',
          indicator: 'bg-amber-400',
          label: 'HIGH PRIORITY'
        };
      default:
        return {
          barBg: 'bg-emerald-950 border-emerald-800/80 text-emerald-100',
          badgeBg: 'bg-emerald-700 text-emerald-100 shadow-emerald-900/50',
          indicator: 'bg-emerald-400',
          label: 'CAMPUS NOTICE'
        };
    }
  };

  const currentStyle = getPriorityStyle(currentItem?.priority || 'normal');

  return (
    <>
      {/* Top Banner Ticker Bar */}
      <aside
        aria-label="Institutional announcements ticker"
        className={`w-full ${currentStyle.barBg} border-b text-xs px-3 sm:px-6 py-2 transition-colors duration-500 shadow-inner relative z-30 select-none`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Left Live Status Beacon & Priority Badge */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 bg-black/40 px-2 py-0.5 rounded-full border border-white/10 text-[10px] uppercase font-bold tracking-wider text-slate-200">
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${currentStyle.indicator}`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${currentStyle.indicator}`}></span>
              </span>
              <span className="hidden sm:inline">Live</span> Feed
            </div>

            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-xs ${currentStyle.badgeBg}`}>
              {currentItem.priority === 'urgent' && <AlertTriangle className="w-3 h-3 animate-pulse" />}
              {currentItem.priority === 'high' && <Sparkles className="w-3 h-3" />}
              {currentItem.category ? currentItem.category : currentStyle.label}
            </span>
          </div>

          {/* Center Ticker Text Display */}
          <div
            className="flex-1 overflow-hidden cursor-pointer group"
            onClick={() => setSelectedAnnouncement(currentItem)}
            title="Click to view full institutional circular"
          >
            <div className="flex items-center gap-2 truncate">
              <span className="font-bold text-white group-hover:text-emerald-300 transition-colors truncate">
                {currentItem.title}
              </span>
              <span className="text-slate-300 hidden md:inline truncate opacity-90">
                — {currentItem.message}
              </span>
              <span className="text-[10px] text-emerald-400 underline font-medium shrink-0 ml-1 group-hover:text-white hidden lg:inline">
                Read Bulletin →
              </span>
            </div>
          </div>

          {/* Right Controls & Navigation */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0 text-slate-300">
            {/* Announcement Counter */}
            <span className="text-[10px] font-mono text-slate-400 bg-black/30 px-1.5 py-0.5 rounded border border-white/5 hidden sm:inline">
              {currentIndex + 1}/{announcements.length}
            </span>

            {/* Prev / Next Buttons */}
            <div className="flex items-center bg-black/40 rounded border border-white/10 overflow-hidden">
              <button
                id="btn-ticker-prev"
                onClick={handlePrev}
                aria-label="Previous announcement"
                className="p-1 hover:bg-white/10 hover:text-white transition-colors"
                title="Previous Bulletin"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                id="btn-ticker-toggle-play"
                onClick={() => setIsPlaying(!isPlaying)}
                aria-label={isPlaying ? "Pause ticker" : "Resume ticker"}
                className="p-1 hover:bg-white/10 hover:text-white transition-colors border-x border-white/10"
                title={isPlaying ? 'Pause Ticker' : 'Play Ticker'}
              >
                {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              </button>
              <button
                id="btn-ticker-next"
                onClick={handleNext}
                aria-label="Next announcement"
                className="p-1 hover:bg-white/10 hover:text-white transition-colors"
                title="Next Bulletin"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Sound Chime Toggle */}
            <button
              id="btn-ticker-sound"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playAlertChime(false);
              }}
              aria-label={soundEnabled ? "Disable announcement chime" : "Enable announcement chime"}
              className={`p-1.5 rounded transition-colors ${soundEnabled ? 'text-emerald-300 bg-emerald-900/60' : 'text-slate-400 hover:text-white'}`}
              title={soundEnabled ? 'Live Audio Chime Enabled' : 'Enable Audio Chime on New Bulletins'}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            {/* Refresh Feed Button */}
            <button
              id="btn-ticker-refresh"
              onClick={() => fetchLiveAnnouncements(true)}
              aria-label="Refresh institutional announcements feed"
              className={`p-1.5 rounded hover:text-white transition-colors ${isRefreshing ? 'animate-spin text-emerald-400' : 'text-slate-400'}`}
              title={`Last synchronized at ${lastSyncTime}. Click to refresh.`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>

            {/* Broadcast Test Dispatch / Simulator Button */}
            <button
              id="btn-ticker-broadcast-modal"
              onClick={() => setIsSimulateModalOpen(true)}
              className="hidden xl:flex items-center gap-1 bg-emerald-800/70 hover:bg-emerald-700 text-emerald-100 font-semibold px-2 py-0.5 rounded border border-emerald-600/60 text-[10px] transition-all"
              title="Issue instant test broadcast circular"
            >
              <PlusCircle className="w-3 h-3" />
              <span>Broadcast Memo</span>
            </button>
          </div>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* BULLETIN DETAIL MODAL (Official Memo Letterhead Layout) */}
      {/* ========================================================================= */}
      {selectedAnnouncement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white text-slate-900 rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden relative max-h-[90vh] flex flex-col">
            
            {/* Close Button */}
            <button
              onClick={() => setSelectedAnnouncement(null)}
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Official Letterhead Banner */}
            <div className="bg-gradient-to-r from-emerald-900 via-slate-900 to-teal-950 text-white p-6 sm:p-7 border-b border-emerald-800 relative">
              <div className="flex items-center gap-4">
                <OfficialSealLogo size="md" />
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-emerald-400 uppercase">
                    Official Institutional Bulletin
                  </p>
                  <h2 className="text-base sm:text-lg font-black text-white leading-tight">
                    Richest Gerawa College of Health Science & Technology
                  </h2>
                  <p className="text-[11px] text-slate-300">
                    Gerawa Complex, Along Zaria Road, Kano State • SIMS Public Dispatch Registry
                  </p>
                </div>
              </div>
            </div>

            {/* Circular Metadata Bar */}
            <div className="bg-slate-50 px-6 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="font-mono font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                  Ref: {selectedAnnouncement.referenceNo || `RGCHST/CIR/${selectedAnnouncement.id}`}
                </span>
                <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                  selectedAnnouncement.priority === 'urgent'
                    ? 'bg-rose-100 text-rose-800 border border-rose-200'
                    : selectedAnnouncement.priority === 'high'
                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}>
                  Priority: {selectedAnnouncement.priority}
                </span>
              </div>

              <div className="flex items-center gap-2 text-slate-500 font-medium">
                <Clock className="w-3.5 h-3.5" />
                <span>Date: {selectedAnnouncement.date}</span>
              </div>
            </div>

            {/* Bulletin Content Body */}
            <div className="p-6 sm:p-7 overflow-y-auto space-y-4 text-slate-800">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                  Target Audience: {selectedAnnouncement.targetAudience.toUpperCase()}
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 leading-snug">
                  {selectedAnnouncement.title}
                </h2>
              </div>

              <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                {selectedAnnouncement.message}
              </div>

              {/* Issuing Signature Block */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <div>
                    <p className="font-bold text-slate-900">{selectedAnnouncement.issuedBy || 'Office of the Registrar'}</p>
                    <p className="text-[11px] text-slate-500">Authorized Electronic Institutional Memo</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[10px]">
                    <CheckCircle2 className="w-3 h-3" /> Digitally Certified
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="bg-white hover:bg-slate-100 text-slate-700 font-semibold px-3 py-2 rounded-xl border border-slate-200 shadow-xs flex items-center gap-1.5 text-xs transition-colors"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-500" />
                  <span>Print Circular</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                {selectedAnnouncement.actionUrl && (
                  <button
                    onClick={() => {
                      const url = selectedAnnouncement.actionUrl!;
                      setSelectedAnnouncement(null);
                      onNavigate(url);
                    }}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2 rounded-xl shadow-sm text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <span>{selectedAnnouncement.actionLabel || 'Proceed to Portal'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={() => setSelectedAnnouncement(null)}
                  className="bg-slate-800 hover:bg-slate-900 text-white font-semibold px-4 py-2 rounded-xl text-xs transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* BROADCAST TEST DISPATCH SIMULATOR MODAL */}
      {/* ========================================================================= */}
      {isSimulateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white text-slate-900 rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden relative">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Radio className="w-5 h-5 text-emerald-400 animate-pulse" />
                <div>
                  <h3 className="font-bold text-sm">Issue Live Institutional Announcement</h3>
                  <p className="text-[11px] text-slate-300">Broadcasts immediately to the ticker and public stream</p>
                </div>
              </div>
              <button
                onClick={() => setIsSimulateModalOpen(false)}
                className="w-7 h-7 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBroadcastSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Circular Title / Subject <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Schedule for 2025/2026 Resumption & Biometric Check-In"
                  value={broadcastTitle}
                  onChange={e => setBroadcastTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-xs font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={broadcastCategory}
                    onChange={e => setBroadcastCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-xs"
                  >
                    <option value="Admission">Admission</option>
                    <option value="Academic">Academic</option>
                    <option value="Clinical">Clinical</option>
                    <option value="Examination">Examination</option>
                    <option value="Bursary">Bursary & Finance</option>
                    <option value="Emergency">Emergency</option>
                    <option value="General">General Notice</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Priority Level</label>
                  <select
                    value={broadcastPriority}
                    onChange={e => setBroadcastPriority(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-xs"
                  >
                    <option value="normal">Normal</option>
                    <option value="high">High Priority</option>
                    <option value="urgent">Urgent Flash</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Target Audience</label>
                  <select
                    value={broadcastAudience}
                    onChange={e => setBroadcastAudience(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-xs"
                  >
                    <option value="all">Entire Community</option>
                    <option value="students">Registered Students</option>
                    <option value="applicants">Prospective Applicants</option>
                    <option value="staff">Academic & Non-Teaching Staff</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Call to Action Label</label>
                  <input
                    type="text"
                    placeholder="e.g. Read Guidelines"
                    value={broadcastActionLabel}
                    onChange={e => setBroadcastActionLabel(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-xs font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Full Announcement Text / Directive <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Enter detailed directives, dates, room numbers, or guidelines..."
                  value={broadcastMessage}
                  onChange={e => setBroadcastMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-xs"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsSimulateModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingBroadcast}
                  className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold px-4 py-2 rounded-lg shadow-sm flex items-center gap-1.5"
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>{isSubmittingBroadcast ? 'Broadcasting...' : 'Broadcast Live Now'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
