import React, { useState, useEffect, useRef } from 'react';
import { NewsArticle, EventItem, AcademicCalendarItem } from '../../types';
import {
  Calendar,
  Clock,
  MapPin,
  Tag,
  ArrowRight,
  Share2,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Bell,
  Download,
  ExternalLink,
  Pause,
  Play,
  ShieldAlert,
  Flame,
  CheckCircle2,
  FileText
} from 'lucide-react';

interface UrgentAnnouncement {
  id: string;
  badge: string;
  badgeColor: string;
  urgency: 'critical' | 'high' | 'normal';
  title: string;
  summary: string;
  fullCircular: string;
  deadlineDate?: string;
  deadlineLabel?: string;
  imageUrl: string;
  actionText: string;
  actionView?: string;
  downloadFilename?: string;
  author: string;
  publishedDate: string;
}

export const NewsEventsView: React.FC<{ onNavigate?: (view: string) => void }> = ({ onNavigate }) => {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [calendar, setCalendar] = useState<AcademicCalendarItem[]>([]);
  const [selectedTab, setSelectedTab] = useState<'news' | 'events' | 'calendar'>('news');
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);

  // Featured Carousel State
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [activeNoticeModal, setActiveNoticeModal] = useState<UrgentAnnouncement | null>(null);

  // Urgent Carousel Slides
  const featuredAnnouncements: UrgentAnnouncement[] = [
    {
      id: 'urgent-adm-2025',
      badge: 'URGENT ADMISSIONS DEADLINE',
      badgeColor: 'bg-red-500 text-white border-red-400',
      urgency: 'critical',
      title: '2025/2026 Admission Application & Computer-Based Aptitude Test Registration Closing Soon',
      summary: 'Prospective candidates for CHEW, JCHEW, Pharmacy Technician, Medical Laboratory Science, and Environmental Health must finalize portal submissions and Remita RRR validation before the statutory deadline.',
      fullCircular: 'This is an official circular from the Office of the Academic Registrar to inform all prospective applicants that the online portal for 2025/2026 Academic Session Admissions will officially close on September 15, 2026 at 11:59 PM. Candidates who have generated their application numbers must complete O-Level verification and print their CBT Entrance Screening Slips immediately. No further extensions will be granted after this statutory cutoff.',
      deadlineDate: '2026-09-15T23:59:59',
      deadlineLabel: 'Admissions Application Closes In',
      imageUrl: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80',
      actionText: 'Complete Application Form',
      actionView: 'admission_wizard',
      downloadFilename: 'RIGCHEST_2025_Admission_Circular.pdf',
      author: 'Office of the Registrar',
      publishedDate: 'August 28, 2026'
    },
    {
      id: 'urgent-cbt-exams',
      badge: 'ACADEMIC TIMETABLE BULLETIN',
      badgeColor: 'bg-amber-500 text-slate-950 border-amber-400 font-black',
      urgency: 'high',
      title: 'First Semester 2025/2026 Mid-Term CBT Examinations Timetable Officially Released',
      summary: 'The College Examination Board has published the verified Computer-Based Testing schedule. All 100L and 200L students are instructed to verify their biometric exam passes and center allocations.',
      fullCircular: 'The Directorate of Academic Affairs and Examination Committee hereby announces the release of the Mid-Semester CBT Timetable for all registered students. Examinations will commence promptly at the College Main Digital CBT Hall. Students are required to arrive 30 minutes prior to scheduled slots with their Biometric Student ID Cards. Cellular devices and unapproved materials remain strictly prohibited.',
      deadlineDate: '2026-09-08T08:00:00',
      deadlineLabel: 'CBT Examinations Begin In',
      imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
      actionText: 'View CBT Examination Timetable',
      actionView: 'academic_calendar',
      downloadFilename: 'RIGCHEST_Midterm_CBT_Schedule.pdf',
      author: 'College Examination Board',
      publishedDate: 'August 29, 2026'
    },
    {
      id: 'urgent-clinicals-akth',
      badge: 'CLINICAL ROTATION NOTICE',
      badgeColor: 'bg-emerald-500 text-white border-emerald-400',
      urgency: 'high',
      title: 'Community Health (CHEW) & Pharmacy Tech Hospital Clinical Postings at AKTH Commencing',
      summary: 'Mandatory orientation and clinical logbook distribution for Level 200 hospital postings at Aminu Kano Teaching Hospital and designated Kano State Primary Health Care Centres.',
      fullCircular: 'All Level 200 students in Community Health Extension Workers (CHEW) and Pharmacy Technician departments are hereby notified that the second phase of hospital clinical rotations will commence on September 20, 2026. The mandatory pre-posting clinical briefing and SIWES orientation will hold at the College Auditorium. Students must possess approved clinical uniforms, stethoscope kits, and certified logbooks.',
      deadlineDate: '2026-09-20T09:00:00',
      deadlineLabel: 'Clinical Posting Orientation In',
      imageUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1200&q=80',
      actionText: 'Download Clinical Logbook Cover',
      actionView: 'download_center',
      downloadFilename: 'RIGCHEST_Clinical_Posting_Guidelines.pdf',
      author: 'Directorate of Clinical Training',
      publishedDate: 'August 26, 2026'
    },
    {
      id: 'urgent-bursary-remita',
      badge: 'BURSARY TUITION CLEARANCE',
      badgeColor: 'bg-cyan-500 text-slate-950 border-cyan-300 font-black',
      urgency: 'high',
      title: 'Remita RRR Tuition Fee Clearance & Examination Permit Verification Deadline',
      summary: 'Students with outstanding second installment school fee balances must reconcile their Remita receipts with the Bursary unit to activate course examination permits.',
      fullCircular: 'The Bursar reminds all returning and newly admitted students that final bursary reconciliation and issuance of stamped examination clearance slips for the 2025/2026 session closes on September 30, 2026. Payment receipts generated via Remita RRR must be authenticated at the Cash Office to prevent portal deactivation.',
      deadlineDate: '2026-09-30T17:00:00',
      deadlineLabel: 'Bursary Clearance Closes In',
      imageUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80',
      actionText: 'Download Bursary Payment Guide',
      actionView: 'download_center',
      downloadFilename: 'RIGCHEST_Bursary_Payment_Guide.pdf',
      author: 'College Bursary Department',
      publishedDate: 'August 24, 2026'
    },
    {
      id: 'urgent-health-screening',
      badge: 'CAMPUS HEALTH & IMMUNIZATION',
      badgeColor: 'bg-rose-500 text-white border-rose-400',
      urgency: 'normal',
      title: 'Free College Health Screening & Mandatory Hepatitis B Vaccination Drive',
      summary: 'College Health Services is conducting complimentary health checks, blood group genotyping, and Hepatitis B / Typhoid booster vaccinations for all matriculated students.',
      fullCircular: 'In compliance with statutory healthcare worker safety regulations, the College Campus Clinic announces a 3-day health screening and immunization drive for all students and staff. Services include Hepatitis B vaccination (Dose 1 & Boosters), full blood count (FBC), and clinical fitness assessments.',
      deadlineDate: '2026-09-05T14:00:00',
      deadlineLabel: 'Vaccination Drive Ends In',
      imageUrl: 'https://images.unsplash.com/photo-1584467735815-f778f274e296?auto=format&fit=crop&w=1200&q=80',
      actionText: 'Download Medical Fitness Form',
      actionView: 'download_center',
      downloadFilename: 'RIGCHEST_Health_Screening_Schedule.pdf',
      author: 'College Health Services Clinic',
      publishedDate: 'August 27, 2026'
    }
  ];

  // Carousel Auto-play effect
  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % featuredAnnouncements.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [isAutoPlaying, featuredAnnouncements.length]);

  // Fetch Public Data
  useEffect(() => {
    fetch('/api/public/data')
      .then(res => (res.ok && res.headers.get('content-type')?.includes('application/json') ? res.json() : null))
      .then(d => {
        if (!d) return;
        setNews(d.news || []);
        setEvents(d.events || []);
        setCalendar(d.academicCalendar || []);
        if (d.news && d.news.length > 0) {
          setActiveArticle(d.news[0]);
        }
      })
      .catch(err => console.error('Failed to load news/events data', err));
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % featuredAnnouncements.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + featuredAnnouncements.length) % featuredAnnouncements.length);
  };

  const activeSlide = featuredAnnouncements[currentSlide];

  // Countdown calculations
  const calculateTimeLeft = (targetDate?: string) => {
    if (!targetDate) return null;
    const difference = +new Date(targetDate) - +new Date();
    if (difference <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60)
    };
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft(activeSlide?.deadlineDate));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(activeSlide?.deadlineDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeSlide]);

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen py-8 text-slate-900 dark:text-slate-100 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* ========================================================================= */}
        {/* 1. FEATURED URGENT NEWS & CAMPUS DEADLINES CAROUSEL */}
        {/* ========================================================================= */}
        <div
          onMouseEnter={() => setIsAutoPlaying(false)}
          onMouseLeave={() => setIsAutoPlaying(true)}
          className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-slate-200 dark:border-slate-800 bg-slate-900 text-white group"
        >
          {/* Background image with dramatic multi-stop gradient */}
          <div className="absolute inset-0">
            <img
              src={activeSlide.imageUrl}
              alt={activeSlide.title}
              className="w-full h-full object-cover object-center opacity-35 scale-105 transition-all duration-700 ease-out filter brightness-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/70 to-transparent" />
          </div>

          {/* Carousel Main Content Container */}
          <div className="relative z-10 p-6 sm:p-10 md:p-12 flex flex-col justify-between min-h-[460px]">
            {/* Top Toolbar: Urgency indicator, slide counter & auto-play pause */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider shadow-md border ${activeSlide.badgeColor}`}>
                  {activeSlide.urgency === 'critical' ? (
                    <Flame className="w-3.5 h-3.5 animate-bounce" />
                  ) : (
                    <Bell className="w-3.5 h-3.5" />
                  )}
                  <span>{activeSlide.badge}</span>
                </span>
                <span className="text-xs text-slate-300 hidden sm:inline-block">
                  • Published by {activeSlide.author}
                </span>
              </div>

              <div className="flex items-center gap-3 bg-black/40 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10 text-xs">
                <span className="font-mono font-bold text-cyan-400">
                  {currentSlide + 1} / {featuredAnnouncements.length}
                </span>
                <button
                  onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                  title={isAutoPlaying ? 'Pause Slideshow' : 'Resume Slideshow'}
                  className="text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Middle: Title, Summary, and Live Countdown */}
            <div className="my-6 space-y-4 max-w-3xl">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white leading-tight tracking-tight uppercase font-serif drop-shadow-md">
                {activeSlide.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-normal">
                {activeSlide.summary}
              </p>

              {/* Live Deadline Countdown Timer Box */}
              {activeSlide.deadlineDate && timeLeft && (
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 animate-spin text-amber-400" />
                    <span>{activeSlide.deadlineLabel}:</span>
                  </span>
                  <div className="flex items-center gap-2 font-mono text-xs sm:text-sm font-black">
                    <div className="bg-red-950/80 border border-red-500/40 text-red-300 px-2.5 py-1 rounded-lg">
                      {timeLeft.days} <span className="text-[10px] font-sans font-normal text-slate-400">Days</span>
                    </div>
                    <span>:</span>
                    <div className="bg-red-950/80 border border-red-500/40 text-red-300 px-2.5 py-1 rounded-lg">
                      {String(timeLeft.hours).padStart(2, '0')} <span className="text-[10px] font-sans font-normal text-slate-400">Hrs</span>
                    </div>
                    <span>:</span>
                    <div className="bg-red-950/80 border border-red-500/40 text-red-300 px-2.5 py-1 rounded-lg">
                      {String(timeLeft.minutes).padStart(2, '0')} <span className="text-[10px] font-sans font-normal text-slate-400">Min</span>
                    </div>
                    <span>:</span>
                    <div className="bg-red-950/80 border border-red-500/40 text-red-300 px-2.5 py-1 rounded-lg">
                      {String(timeLeft.seconds).padStart(2, '0')} <span className="text-[10px] font-sans font-normal text-slate-400">Sec</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Controls: CTA Actions & Carousel Slide Dots */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-white/10">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setActiveNoticeModal(activeSlide)}
                  className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  <FileText className="w-4 h-4" />
                  <span>Read Full Circular</span>
                </button>

                {activeSlide.actionView && onNavigate && (
                  <button
                    onClick={() => onNavigate(activeSlide.actionView!)}
                    className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm rounded-xl border border-white/20 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{activeSlide.actionText}</span>
                    <ArrowRight className="w-4 h-4 text-cyan-400" />
                  </button>
                )}
              </div>

              {/* Slide Navigation Buttons & Dots */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  {featuredAnnouncements.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentSlide(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        currentSlide === idx
                          ? 'w-8 bg-cyan-400'
                          : 'w-2 bg-white/30 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1 ml-2">
                  <button
                    onClick={prevSlide}
                    aria-label="Previous announcement"
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={nextSlide}
                    aria-label="Next announcement"
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. NEWS, EVENTS & CALENDAR TABS HEADER */}
        {/* ========================================================================= */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
                Institutional Media & Information Centre
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-2">
                Press Bulletins, Campus Events & Academic Schedule
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
                Stay updated with verified news circulars, accreditation milestones, clinical matriculations, and 2025/2026 term dates.
              </p>
            </div>

            {onNavigate && (
              <button
                onClick={() => onNavigate('download_center')}
                className="px-4 py-2.5 bg-blue-50 dark:bg-blue-950 hover:bg-blue-100 dark:hover:bg-blue-900 text-blue-900 dark:text-cyan-300 font-bold text-xs rounded-xl border border-blue-200 dark:border-blue-800 flex items-center gap-2 transition-colors cursor-pointer shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Visit Download Center</span>
              </button>
            )}
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setSelectedTab('news')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedTab === 'news'
                  ? 'bg-emerald-800 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Latest News & Bulletins ({news.length})
            </button>
            <button
              onClick={() => setSelectedTab('events')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedTab === 'events'
                  ? 'bg-emerald-800 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              College Events & Ceremonies ({events.length})
            </button>
            <button
              onClick={() => setSelectedTab('calendar')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedTab === 'calendar'
                  ? 'bg-emerald-800 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Academic Calendar Schedule ({calendar.length})
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 3. TAB CONTENTS */}
        {/* ========================================================================= */}
        {selectedTab === 'news' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* News List */}
            <div className="lg:col-span-5 space-y-4">
              {news.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setActiveArticle(item)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    activeArticle?.id === item.id
                      ? 'bg-white dark:bg-slate-900 border-emerald-600 dark:border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                    <span className="font-bold text-emerald-800 dark:text-emerald-400 uppercase">{item.category}</span>
                    <span>{item.publishDate}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-snug">{item.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">{item.summary}</p>
                </div>
              ))}
            </div>

            {/* News Detailed View */}
            <div className="lg:col-span-7">
              {activeArticle && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4">
                  <img
                    src={activeArticle.imageUrl}
                    alt={activeArticle.title}
                    className="w-full h-64 sm:h-80 object-cover rounded-2xl shadow-xs"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-2">
                    <span className="font-bold text-emerald-800 dark:text-emerald-300 uppercase bg-emerald-50 dark:bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
                      {activeArticle.category}
                    </span>
                    <span>Published on {activeArticle.publishDate} by {activeArticle.author}</span>
                  </div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white leading-tight">
                    {activeArticle.title}
                  </h2>
                  <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <p>{activeArticle.content}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {selectedTab === 'events' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {events.map((evt) => (
              <div key={evt.id} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase bg-emerald-50 dark:bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
                    {evt.category}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {evt.time}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">{evt.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{evt.description}</p>
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
                  <p className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> <strong>Date:</strong> {evt.date}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> <strong>Venue:</strong> {evt.venue}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedTab === 'calendar' && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
              <div>
                <h3 className="font-bold text-base">2025/2026 First & Second Semester Calendar</h3>
                <p className="text-xs text-slate-300">Approved by the College Academic Board</p>
              </div>
              <span className="text-xs font-bold bg-emerald-600 text-white px-3 py-1 rounded-full">
                Active Session
              </span>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {calendar.map((cal) => (
                <div key={cal.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-850">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                        {cal.category}
                      </span>
                      <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                        Semester {cal.semester} ({cal.session})
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{cal.title}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{cal.description}</p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center sm:justify-end gap-1.5">
                      <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>{cal.startDate} {cal.endDate !== cal.startDate ? `to ${cal.endDate}` : ''}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Full Circular Modal */}
      {activeNoticeModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className={`inline-block text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${activeNoticeModal.badgeColor}`}>
                  {activeNoticeModal.badge}
                </span>
                <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase leading-snug mt-1">
                  {activeNoticeModal.title}
                </h3>
              </div>
              <button
                onClick={() => setActiveNoticeModal(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center justify-between font-bold">
                <span>Issued by: {activeNoticeModal.author}</span>
                <span>Date: {activeNoticeModal.publishedDate}</span>
              </div>
            </div>

            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed space-y-3">
              <p>{activeNoticeModal.fullCircular}</p>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Official Institutional Publication
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveNoticeModal(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  Close
                </button>
                {activeNoticeModal.actionView && onNavigate && (
                  <button
                    onClick={() => {
                      const view = activeNoticeModal.actionView!;
                      setActiveNoticeModal(null);
                      onNavigate(view);
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5"
                  >
                    <span>{activeNoticeModal.actionText}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
