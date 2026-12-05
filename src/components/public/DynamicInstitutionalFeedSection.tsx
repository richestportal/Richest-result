import React, { useState, useEffect } from 'react';
import {
  Bell,
  Sparkles,
  AlertTriangle,
  Search,
  Filter,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Clock,
  CheckCircle2,
  ExternalLink,
  Printer,
  ChevronRight,
  PlusCircle,
  RefreshCw,
  Radio,
  FileText,
  Bookmark,
  Building2,
  UserCheck,
  X
} from 'lucide-react';
import { AnnouncementItem } from '../../types';
import { OfficialSealLogo } from '../common/OfficialSealLogo';

interface DynamicInstitutionalFeedSectionProps {
  onNavigate: (view: string) => void;
}

export const DynamicInstitutionalFeedSection: React.FC<DynamicInstitutionalFeedSectionProps> = ({
  onNavigate
}) => {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [selectedAudience, setSelectedAudience] = useState<string>('all');
  const [activeAnnouncement, setActiveAnnouncement] = useState<AnnouncementItem | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<string>('Just now');
  const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState<boolean>(false);

  // Form states for broadcasting new announcement
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastCategory, setBroadcastCategory] = useState<'Academic' | 'Admission' | 'Clinical' | 'Examination' | 'Bursary' | 'Emergency' | 'General'>('Admission');
  const [broadcastPriority, setBroadcastPriority] = useState<'normal' | 'high' | 'urgent'>('high');
  const [broadcastAudience, setBroadcastAudience] = useState<'all' | 'students' | 'staff' | 'applicants'>('all');
  const [broadcastActionLabel, setBroadcastActionLabel] = useState('View Guidelines');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchFeed = async (isManual = false) => {
    if (isManual) setIsRefreshing(true);
    try {
      const res = await fetch('/api/announcements/live');
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        if (data.announcements && Array.isArray(data.announcements)) {
          setAnnouncements(data.announcements);
          setLastSyncTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        }
      }
    } catch (err) {
      console.error('Error loading announcement feed:', err);
    } finally {
      setLoading(false);
      if (isManual) {
        setTimeout(() => setIsRefreshing(false), 500);
      }
    }
  };

  useEffect(() => {
    fetchFeed();
    const interval = setInterval(() => {
      fetchFeed();
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleBroadcastSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastMessage.trim()) return;

    setIsSubmitting(true);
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
          actionUrl: broadcastCategory === 'Admission' ? 'admission_wizard' : 'student_portal'
        })
      });

      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        if (data.announcements) {
          setAnnouncements(data.announcements);
        }
        setIsBroadcastModalOpen(false);
        setBroadcastTitle('');
        setBroadcastMessage('');
      }
    } catch (err) {
      console.error('Failed to post announcement:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredAnnouncements = announcements.filter(item => {
    const matchesSearch =
      searchQuery === '' ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.referenceNo && item.referenceNo.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.category && item.category.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory =
      selectedCategory === 'all' ||
      (selectedCategory === 'urgent' && item.priority === 'urgent') ||
      (item.category && item.category.toLowerCase() === selectedCategory.toLowerCase());

    const matchesPriority =
      selectedPriority === 'all' || item.priority === selectedPriority;

    const matchesAudience =
      selectedAudience === 'all' || item.targetAudience === selectedAudience || item.targetAudience === 'all';

    return matchesSearch && matchesCategory && matchesPriority && matchesAudience;
  });

  const urgentCount = announcements.filter(a => a.priority === 'urgent').length;
  const admissionCount = announcements.filter(a => a.category === 'Admission').length;
  const studentCount = announcements.filter(a => a.targetAudience === 'students' || a.category === 'Academic' || a.category === 'Clinical').length;

  return (
    <section className="bg-slate-50 py-16 border-t border-slate-200" id="institutional-announcements-feed">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/80 border border-emerald-300 text-emerald-800 text-xs font-bold uppercase tracking-wider">
              <Radio className="w-3.5 h-3.5 text-emerald-700 animate-pulse" />
              <span>Real-Time Institutional Broadcast Stream</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              Official Announcements & Circulars
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Live dispatches, Senate decisions, admission releases, clinical rotation guidelines, and fee payment deadlines verified by the Registrar.
            </p>
          </div>

          {/* Quick Header Actions */}
          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <button
              id="btn-feed-refresh"
              onClick={() => fetchFeed(true)}
              className="bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 shadow-2xs flex items-center gap-1.5 transition-colors"
              title={`Last synchronized at ${lastSyncTime}`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-emerald-600' : 'text-slate-500'}`} />
              <span>{isRefreshing ? 'Syncing...' : `Synced ${lastSyncTime}`}</span>
            </button>

            <button
              id="btn-feed-broadcast"
              onClick={() => setIsBroadcastModalOpen(true)}
              className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Broadcast Bulletin</span>
            </button>
          </div>
        </div>

        {/* Live Metrics Overview Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Active Circulars</span>
              <FileText className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-slate-900 mt-1">{announcements.length}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Live in current session</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Urgent Flashes</span>
              <AlertTriangle className="w-4 h-4 text-rose-500" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-rose-600 mt-1">{urgentCount}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Immediate attention required</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Admission Notices</span>
              <UserCheck className="w-4 h-4 text-sky-600" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-sky-700 mt-1">{admissionCount}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Intake & CBT screening</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Academic & Clinical</span>
              <Building2 className="w-4 h-4 text-teal-600" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-teal-700 mt-1">{studentCount}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Wards, exams & courses</p>
          </div>
        </div>

        {/* Filter and Search Controls */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs mb-6 space-y-3">
          <div className="flex flex-col md:flex-row items-center gap-3">
            {/* Search Input */}
            <div className="relative w-full md:flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 transform -translate-y-1/2" />
              <input
                id="input-feed-search"
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search circulars by keyword, reference number, or topic..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Target Audience Dropdown */}
            <div className="w-full md:w-48">
              <select
                id="select-feed-audience"
                value={selectedAudience}
                onChange={e => setSelectedAudience(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50/50 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
              >
                <option value="all">Audience: All Community</option>
                <option value="students">Audience: Students</option>
                <option value="applicants">Audience: Applicants</option>
                <option value="staff">Audience: Staff & Faculty</option>
              </select>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {[
              { id: 'all', label: 'All Circulars' },
              { id: 'urgent', label: '🚨 Urgent Only' },
              { id: 'admission', label: 'Admissions & Intake' },
              { id: 'clinical', label: 'Clinical & Wards' },
              { id: 'academic', label: 'Academic & Senate' },
              { id: 'examination', label: 'Examinations' },
              { id: 'bursary', label: 'Bursary & Remita' }
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg font-bold whitespace-nowrap transition-all text-xs ${
                  selectedCategory === cat.id
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Announcements List Grid */}
        {loading ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
            <RefreshCw className="w-6 h-6 text-emerald-600 animate-spin mx-auto" />
            <p className="text-xs text-slate-500 font-medium">Fetching real-time institutional broadcasts...</p>
          </div>
        ) : filteredAnnouncements.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-800 text-sm">No circulars match your search</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try adjusting your search terms or resetting the category filters to view other announcements.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedAudience('all');
              }}
              className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold px-4 py-2 rounded-xl text-xs transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAnnouncements.map(item => {
              const isUrgent = item.priority === 'urgent';
              const isHigh = item.priority === 'high';

              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-2xl border transition-all duration-200 flex flex-col justify-between hover:shadow-md ${
                    isUrgent
                      ? 'border-rose-300 ring-1 ring-rose-200 shadow-rose-50'
                      : isHigh
                      ? 'border-amber-200 shadow-amber-50'
                      : 'border-slate-200/90 shadow-2xs'
                  }`}
                >
                  <div className="p-5 space-y-3">
                    {/* Card Top Meta */}
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                        {item.referenceNo || 'CIRCULAR'}
                      </span>

                      <span
                        className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] flex items-center gap-1 ${
                          isUrgent
                            ? 'bg-rose-100 text-rose-800 border border-rose-200 animate-pulse'
                            : isHigh
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {isUrgent && <AlertTriangle className="w-3 h-3" />}
                        {item.priority}
                      </span>
                    </div>

                    {/* Category & Date */}
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-bold text-emerald-700 uppercase tracking-wider text-[10px]">
                        {item.category || 'General'}
                      </span>
                      <span className="flex items-center gap-1 text-[11px]">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {item.date}
                      </span>
                    </div>

                    {/* Title */}
                    <h3
                      onClick={() => setActiveAnnouncement(item)}
                      className="font-extrabold text-slate-900 text-sm leading-snug hover:text-emerald-700 cursor-pointer transition-colors"
                    >
                      {item.title}
                    </h3>

                    {/* Message Snippet */}
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {item.message}
                    </p>

                    {/* Target Audience Tag */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-medium">Target: <strong className="text-slate-700 capitalize">{item.targetAudience}</strong></span>
                      <span className="text-[10px] text-slate-400">{item.issuedBy || 'Registrar'}</span>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="p-4 bg-slate-50/80 border-t border-slate-100 rounded-b-2xl flex items-center justify-between gap-2">
                    <button
                      onClick={() => setActiveAnnouncement(item)}
                      className="text-xs font-bold text-slate-700 hover:text-emerald-800 flex items-center gap-1 transition-colors"
                    >
                      <span>Read Full Memo</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>

                    {item.actionUrl && (
                      <button
                        onClick={() => onNavigate(item.actionUrl!)}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg shadow-2xs transition-colors flex items-center gap-1"
                      >
                        <span>{item.actionLabel || 'Proceed'}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* BULLETIN DETAIL MODAL */}
      {/* ========================================================================= */}
      {activeAnnouncement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white text-slate-900 rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden relative max-h-[90vh] flex flex-col">
            
            {/* Close Button */}
            <button
              onClick={() => setActiveAnnouncement(null)}
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Official Letterhead Banner */}
            <div className="bg-gradient-to-r from-emerald-900 via-slate-900 to-teal-950 text-white p-6 sm:p-7 border-b border-emerald-800">
              <div className="flex items-center gap-4">
                <OfficialSealLogo size="md" />
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-emerald-400 uppercase">
                    Official Institutional Circular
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
                  Ref: {activeAnnouncement.referenceNo || `RGCHST/CIR/${activeAnnouncement.id}`}
                </span>
                <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                  activeAnnouncement.priority === 'urgent'
                    ? 'bg-rose-100 text-rose-800 border border-rose-200'
                    : activeAnnouncement.priority === 'high'
                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}>
                  Priority: {activeAnnouncement.priority}
                </span>
              </div>

              <div className="flex items-center gap-2 text-slate-500 font-medium">
                <Clock className="w-3.5 h-3.5" />
                <span>Date: {activeAnnouncement.date}</span>
              </div>
            </div>

            {/* Bulletin Content Body */}
            <div className="p-6 sm:p-7 overflow-y-auto space-y-4 text-slate-800">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                  Target Audience: {activeAnnouncement.targetAudience.toUpperCase()}
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 leading-snug">
                  {activeAnnouncement.title}
                </h2>
              </div>

              <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                {activeAnnouncement.message}
              </div>

              {/* Issuing Signature Block */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <div>
                    <p className="font-bold text-slate-900">{activeAnnouncement.issuedBy || 'Office of the Registrar'}</p>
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
                {activeAnnouncement.actionUrl && (
                  <button
                    onClick={() => {
                      const url = activeAnnouncement.actionUrl!;
                      setActiveAnnouncement(null);
                      onNavigate(url);
                    }}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2 rounded-xl shadow-sm text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <span>{activeAnnouncement.actionLabel || 'Proceed to Portal'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={() => setActiveAnnouncement(null)}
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
      {/* BROADCAST TEST DISPATCH MODAL */}
      {/* ========================================================================= */}
      {isBroadcastModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white text-slate-900 rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden relative">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Radio className="w-5 h-5 text-emerald-400 animate-pulse" />
                <div>
                  <h3 className="font-bold text-sm">Issue Institutional Announcement</h3>
                  <p className="text-[11px] text-slate-300">Broadcasts immediately to the ticker and public stream</p>
                </div>
              </div>
              <button
                onClick={() => setIsBroadcastModalOpen(false)}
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
                  onClick={() => setIsBroadcastModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold px-4 py-2 rounded-lg shadow-sm flex items-center gap-1.5"
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Broadcasting...' : 'Broadcast Live Now'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
