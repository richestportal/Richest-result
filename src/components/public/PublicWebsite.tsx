import React, { useState, useEffect } from 'react';
import {
  Stethoscope,
  GraduationCap,
  Award,
  ShieldCheck,
  Building2,
  Users,
  ChevronRight,
  Calendar,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  Activity,
  HeartPulse,
  Microscope,
  FileCheck,
  MapPin,
  Clock,
  Sparkles,
  MonitorCheck
} from 'lucide-react';
import { Programme, NewsArticle, EventItem, AnnouncementItem } from '../../types';
import { InteractiveFAQ } from './InteractiveFAQ';
import { OfficialWelcomeBanner } from '../common/OfficialWelcomeBanner';
import { OfficialSealLogo } from '../common/OfficialSealLogo';
import { CampusBillboardShowcase } from '../common/CampusBillboardShowcase';
import { LiveInstitutionalNewsTicker } from './LiveInstitutionalNewsTicker';
import { DynamicInstitutionalFeedSection } from './DynamicInstitutionalFeedSection';
import { QuickLinksGrid } from './QuickLinksGrid';
import { DynamicStatsCounter } from './DynamicStatsCounter';
import provostPortraitImg from '../../assets/images/provost_ceo_portrait_1789390295262.jpg';
import directorPortraitImg from '../../assets/images/director_nuhu_bala_portrait_1796408695749.jpg';

interface PublicWebsiteProps {
  onNavigate: (view: string) => void;
  onOpenLogin: () => void;
}

export const PublicWebsite: React.FC<PublicWebsiteProps> = ({ onNavigate, onOpenLogin }) => {
  const [data, setData] = useState<{
    programmes: Programme[];
    news: NewsArticle[];
    events: EventItem[];
    announcements: AnnouncementItem[];
    homepageConfig?: any;
    websiteButtons?: any[];
    faqs?: any[];
    featureFlags?: Record<string, any>;
    settings?: Record<string, any>;
    stats: any;
  } | null>(null);

  const loadPublicData = () => {
    fetch('/api/public/data')
      .then(res => (res.ok && res.headers.get('content-type')?.includes('application/json') ? res.json() : null))
      .then(d => {
        if (d) setData(d);
      })
      .catch(err => console.error('Error loading public data:', err));
  };

  useEffect(() => {
    loadPublicData();
    const onUpdated = () => loadPublicData();
    window.addEventListener('rigchest:cpanel-updated', onUpdated);
    return () => window.removeEventListener('rigchest:cpanel-updated', onUpdated);
  }, []);

  const flags = data?.featureFlags || {};
  const vis = data?.homepageConfig?.sectionVisibility || {};
  const heroCfg = data?.homepageConfig?.hero || {};
  const welcomeCfg = data?.homepageConfig?.welcome || {};
  const settings = data?.settings || {};

  const isFlagOn = (k: string) => flags[k] !== false;
  const isSectionOn = (k: string) => vis[k] !== false;

  return (
    <div className="w-full bg-slate-50 min-h-screen">
      {/* Real-time Live Institutional Announcements Ticker Bar */}
      {isSectionOn('ticker') && isFlagOn('newsAndEvents') && heroCfg.announcementTickerActive !== false && (
        <LiveInstitutionalNewsTicker
          initialAnnouncements={data?.announcements}
          onNavigate={onNavigate}
        />
      )}

      {/* Hero Section */}
      {isSectionOn('hero') && (
      <section className="relative bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white overflow-hidden py-16 lg:py-24 border-b border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px] opacity-10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Hero Content */}
            <div className="lg:col-span-7 space-y-6">
              {(heroCfg.badgeActive !== false) && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-900/60 border border-emerald-500/40 text-emerald-300 text-xs font-semibold uppercase tracking-wider backdrop-blur-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  {heroCfg.badgeText || data?.homepageConfig?.badgeText || 'NMCN & Government Accredited Higher Institution'}
                </div>
              )}

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
                {data?.homepageConfig?.heroTitle ? (
                  data.homepageConfig.heroTitle
                ) : heroCfg.titlePrefix ? (
                  <>
                    {heroCfg.titlePrefix}{' '}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">
                      {heroCfg.titleHighlight || 'Health Science & Technology'}
                    </span>
                    {heroCfg.titleSuffix ? `, ${heroCfg.titleSuffix}` : ''}
                  </>
                ) : (
                  <>
                    Richest Gerawa College of <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">Health Science & Technology</span>, Kano (RIGCHEST)
                  </>
                )}
              </h1>

              <p className="text-base sm:text-lg text-slate-300 font-normal leading-relaxed max-w-2xl">
                {heroCfg.description || data?.homepageConfig?.heroSubtitle || 'Knowledge For Serving Humanity. Nurturing certified healthcare champions in Community Health (CHEW/JCHEW), Pharmacy Technology, Medical Laboratory, Environmental Health, Public Health, Nursing, and Midwifery.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {heroCfg.cta1Active !== false && isFlagOn('admissionsPortal') && (
                  <button
                    id="btn-hero-apply"
                    onClick={() => onNavigate(heroCfg.cta1TargetView || data?.homepageConfig?.primaryCtaLink || 'admission_wizard')}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3.5 rounded-xl shadow-lg shadow-emerald-900/40 flex items-center gap-2 text-sm transition-all transform hover:-translate-y-0.5"
                  >
                    <GraduationCap className="w-5 h-5" />
                    <span>{heroCfg.cta1Label || data?.homepageConfig?.primaryCtaText || `Apply for ${settings.currentSession || '2025/2026'} Admission`}</span>
                  </button>
                )}

                {heroCfg.cta2Active !== false && (
                  <button
                    id="btn-hero-portal"
                    onClick={onOpenLogin}
                    className="bg-slate-800/90 hover:bg-slate-700/90 text-white font-semibold px-5 py-3.5 rounded-xl border border-slate-700 backdrop-blur-xs flex items-center gap-2 text-sm transition-all cursor-pointer"
                  >
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    <span>Super Admin CPanel</span>
                  </button>
                )}

                {isFlagOn('cbtExaminations') && (
                  <a
                    id="btn-hero-cbt-portal"
                    href="https://kasuwarkanawa.github.io/RICHEST-CBT-EXAM-SYSTEM/"
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold px-5 py-3.5 rounded-xl shadow-lg shadow-amber-950/30 border border-amber-300 flex items-center gap-2 text-sm transition-all transform hover:-translate-y-0.5 whitespace-nowrap"
                  >
                    <MonitorCheck className="w-5 h-5 text-slate-950 shrink-0" />
                    <span>CBT EXAMINATION PORTAL</span>
                  </a>
                )}

                {isFlagOn('level100StudentsList') && (
                  <button
                    id="btn-hero-100l"
                    onClick={() => onNavigate('level100_students')}
                    className="bg-emerald-800/90 hover:bg-emerald-700/90 text-emerald-100 font-bold px-4 py-3.5 rounded-xl border border-emerald-500/40 backdrop-blur-xs flex items-center gap-2 text-sm transition-all"
                  >
                    <Users className="w-5 h-5 text-emerald-300" />
                    <span>100L Students List</span>
                  </button>
                )}

                {isFlagOn('programmesDirectory') && (
                  <button
                    onClick={() => onNavigate('programmes')}
                    className="text-slate-300 hover:text-white font-medium px-4 py-3.5 flex items-center gap-1.5 text-sm transition-colors"
                  >
                    <span>Explore Programmes</span>
                    <ChevronRight className="w-4 h-4 text-emerald-400" />
                  </button>
                )}
              </div>

              {/* Accreditation Seals Row */}
              <div className="pt-6 border-t border-slate-800/80 flex flex-wrap items-center gap-6 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-400" />
                  <span>NMCN Accredited Nursing</span>
                </div>
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <span>Clinical Rotations at AKTH</span>
                </div>
                <div className="flex items-center gap-2">
                  <Microscope className="w-4 h-4 text-sky-400" />
                  <span>MLSCN Certified Labs</span>
                </div>
              </div>
            </div>

            {/* Right Hero Visual Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-slate-700/70 bg-slate-900">
                <img
                  src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format&fit=crop&q=80"
                  alt="Nursing Students in Clinical Lab"
                  className="w-full h-80 sm:h-96 object-cover opacity-90 hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>

                <div className="absolute bottom-0 left-0 right-0 p-6 space-y-3">
                  <div className="flex items-center justify-between text-xs text-emerald-300 font-semibold uppercase tracking-wider">
                    <span>Clinical Skills Complex</span>
                    <span className="bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800 text-emerald-300">
                      Active Training
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white leading-snug">
                    Hospital Preceptorship & High-Fidelity Simulation Theatres
                  </h3>
                  <p className="text-xs text-slate-300 line-clamp-2">
                    Experience direct bed-side rotations across Aminu Kano Teaching Hospital and Murtala Muhammad Specialist Hospital under certified preceptors.
                  </p>
                </div>
              </div>

              {/* Floating Quick Stat Badge */}
              <div className="absolute -bottom-5 -left-4 bg-white text-slate-900 p-4 rounded-xl shadow-xl border border-slate-200 hidden sm:flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700">
                  <HeartPulse className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-lg font-extrabold text-slate-900 leading-none">100%</p>
                  <p className="text-[11px] text-slate-600 font-medium leading-tight">Board Exam Pass Rate</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Key Institutional Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200/80 flex items-start gap-4 hover:border-emerald-300 transition-colors">
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Certified Clinical Excellence</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Hands-on practical training in state-of-the-art anatomy, physiology, and clinical simulation laboratories.
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200/80 flex items-start gap-4 hover:border-emerald-300 transition-colors">
            <div className="p-3 rounded-xl bg-teal-50 text-teal-700">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Top Teaching Hospitals</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Direct clinical postings to AKTH, MMSH Kano, and Nassarawa Hospital with verified logbook supervision.
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200/80 flex items-start gap-4 hover:border-emerald-300 transition-colors">
            <div className="p-3 rounded-xl bg-indigo-50 text-indigo-700">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Modern Digital SIMS</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Integrated online student information system for CBT examinations, live course registration, results & transcripts.
              </p>
            </div>
          </div>
        </div>

        {/* Dedicated RICHEST CBT Examination Portal Gateway */}
        {isFlagOn('cbtExaminations') && (
          <div
            id="home-cbt-gateway-banner"
            className="mt-6 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 border border-emerald-700/50 p-5 sm:p-6 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
          >
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-amber-400 shrink-0">
                <MonitorCheck className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-emerald-300 bg-emerald-900/60 border border-emerald-600/40 px-2.5 py-0.5 rounded-full">
                  Official Computer-Based Assessment Gateway
                </span>
                <h3 className="text-base sm:text-lg font-black text-white leading-snug">
                  Richest Gerawa College Computer-Based Test (CBT) System
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                  Launch the official RICHEST CBT Examination Portal for scheduled semester tests, continuous assessments, and entrance examinations.
                </p>
              </div>
            </div>
            <a
              id="btn-home-cbt-portal"
              href="https://kasuwarkanawa.github.io/RICHEST-CBT-EXAM-SYSTEM/"
              className="w-full md:w-auto px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm border border-emerald-400/60 shadow-md flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0"
            >
              <MonitorCheck className="w-4 h-4 text-amber-300 shrink-0" />
              <span>CBT EXAMINATION PORTAL</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </a>
          </div>
        )}
      </section>

      {/* Quick Links Grid Section for Direct Access */}
      {isSectionOn('quickLinks') && (
        <QuickLinksGrid onNavigate={onNavigate} onOpenLogin={onOpenLogin} featureFlags={flags} />
      )}

      {/* Dynamic Real-Time Statistics Counter & Data Visualization */}
      {isSectionOn('stats') && (
        <DynamicStatsCounter initialStats={data?.stats} onNavigate={onNavigate} />
      )}

      {/* Official Campus Billboard & Programmes Showcase (Replicating School Main Block Signboards) */}
      {isSectionOn('billboard') && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
          <CampusBillboardShowcase onNavigate={onNavigate} />
        </section>
      )}

      {/* Provost Welcome Section */}
      {isSectionOn('welcome') && (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-8 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 text-center lg:text-left">
              <div className="relative inline-block group">
                <img
                  src={provostPortraitImg}
                  alt="Mal. Ismail Abdulrasheed - School Provost & Chief Executive Officer"
                  className="w-52 h-64 sm:w-56 sm:h-72 rounded-2xl object-cover object-top shadow-xl mx-auto border-4 border-amber-200"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute -bottom-3.5 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 text-white text-[11px] font-black px-4 py-1.5 rounded-full shadow-md whitespace-nowrap border border-amber-300 uppercase tracking-wider flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-amber-200" />
                  <span>School Provost & CEO</span>
                </div>
              </div>
              <div className="mt-6 text-center">
                <h3 className="font-black text-slate-900 text-xl">
                  {settings.provostName || welcomeCfg.officerName || 'Mal. Ismail Abdulrasheed'}
                </h3>
                <p className="text-xs font-bold text-emerald-800 uppercase tracking-wide">
                  {settings.provostTitle || welcomeCfg.officerTitle || 'School Provost & Chief Executive Officer'}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">Richest Gerawa College of Health Science & Technology Kano</p>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 bg-amber-50 px-3.5 py-1 rounded-full uppercase tracking-wider border border-amber-200">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Executive Provost & CEO Address</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                {welcomeCfg.quote ? `"${welcomeCfg.quote}"` : '"Knowledge For Saving Humanity: Nurturing Certified Healthcare Champions"'}
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                {welcomeCfg.officerBio || 'Welcome to Richest Gerawa College of Health Science and Technology Kano (RIGCHEST). Our institution was established on the steadfast pillar of providing uncompromised clinical excellence, academic rigor, and compassionate health education.'}
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">
                In an era demanding advanced clinical proficiency and ethical healthcare leadership, RIGCHEST Kano stands at the forefront. We offer fully accredited programmes in Community Health (CHEW & JCHEW), Pharmacy Technician, Medical Laboratory Science, Environmental Health, Public Health, and Nursing Sciences with intensive hospital rotations at Aminu Kano Teaching Hospital and Murtala Muhammad Specialist Hospital.
              </p>

              <div className="pt-3 flex flex-wrap items-center gap-3">
                {isFlagOn('provostOffice') && (
                  <button
                    onClick={() => onNavigate('provost_office')}
                    className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold flex items-center gap-2 shadow-md cursor-pointer transition-colors"
                  >
                    <span>Enter Office of the Provost & CEO</span>
                    <ArrowRight className="w-4 h-4 text-amber-400" />
                  </button>
                )}

                <button
                  onClick={() => onNavigate('about_us')}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>College Leadership & Profile</span>
                </button>
              </div>
            </div>
          </div>

          {/* School Director Executive Spotlight */}
          {isFlagOn('directorOffice') && (
          <div className="mt-8 pt-8 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 text-center lg:text-left">
              <div className="relative inline-block">
                <img
                  src={directorPortraitImg}
                  alt={`${settings.directorName || 'Eng. Nuhu Bala'} - School Director`}
                  className="w-48 h-60 sm:w-52 sm:h-64 rounded-2xl object-cover object-top shadow-lg mx-auto border-2 border-emerald-500/40"
                  referrerPolicy="no-referrer"
                />
                <div className="mt-4 text-center">
                  <h3 className="font-black text-slate-900 text-xl">{settings.directorName || 'Eng. Nuhu Bala'}</h3>
                  <p className="text-xs font-bold text-emerald-800 uppercase tracking-wide">{settings.directorTitle || 'School Director'}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">B.Eng · M.Eng · COREN Registered · MNSE</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 px-3.5 py-1 rounded-full uppercase tracking-wider border border-emerald-200">
                <Building2 className="w-3.5 h-3.5 text-emerald-700" />
                <span>Office of the School Director</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                Engineering Resilient Health Infrastructure & Accredited Clinical Laboratories
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                Leading physical masterplanning, laboratory engineering, hybrid solar microgrid power, and statutory NBTE, NMCN, and MLSCN facility compliance across the Zaria Road campus in Kano State.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => onNavigate('director_office')}
                  className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-extrabold flex items-center gap-2 shadow-sm cursor-pointer transition-colors whitespace-nowrap"
                >
                  <span>Enter Office of the School Director</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {isFlagOn('staffDirectory') && (
                  <button
                    onClick={() => onNavigate('staff_directory')}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Principal Officers Directory</span>
                  </button>
                )}
              </div>
            </div>
          </div>
          )}
        </div>
      </section>
      )}

      {/* Featured Accredited Programmes */}
      {isSectionOn('programmes') && isFlagOn('programmesDirectory') && (
      <section className="bg-slate-100 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Academic Offerings
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                Accredited Health Science Programmes
              </h2>
              <p className="text-sm text-slate-600 mt-1 max-w-2xl">
                Explore our full-time National Diploma, Higher National Diploma, and Certificate courses accredited by statutory professional regulatory boards.
              </p>
            </div>
            <button
              onClick={() => onNavigate('programmes')}
              className="mt-4 md:mt-0 text-xs font-bold text-emerald-800 hover:text-emerald-900 bg-white px-4 py-2.5 rounded-lg border border-slate-200 shadow-xs flex items-center gap-1.5 self-start"
            >
              <span>View All 7 Programmes</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data?.programmes?.slice(0, 6).map((prog) => (
              <div
                key={prog.id}
                className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 flex flex-col justify-between hover:shadow-md hover:border-emerald-400 transition-all group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                      {prog.degreeType} • {prog.durationYears} Years
                    </span>
                    <span className="text-xs font-mono font-semibold text-slate-500">
                      {prog.code}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-lg leading-snug group-hover:text-emerald-700 transition-colors">
                    {prog.name}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {prog.description}
                  </p>

                  <div className="pt-2 border-t border-slate-100 text-xs space-y-1 text-slate-600">
                    <p className="font-semibold text-slate-800">Admission Criteria:</p>
                    <p className="text-[11px] text-slate-500 line-clamp-2">
                      {prog.admissionRequirements[0] || '5 O-Level Credits in Science subjects'}
                    </p>
                  </div>
                </div>

                <div className="pt-5 mt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Annual Session Fee</p>
                    <p className="text-sm font-bold text-slate-900">
                      NGN {prog.annualFee.toLocaleString()}
                    </p>
                  </div>

                  <button
                    onClick={() => onNavigate('admission_wizard')}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-xs transition-colors flex items-center gap-1"
                  >
                    <span>Apply</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Admission Procedure & How to Apply */}
      {isFlagOn('admissionsPortal') && (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-br from-slate-900 to-emerald-950 rounded-3xl text-white p-8 sm:p-12 shadow-xl relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold uppercase tracking-wider border border-emerald-500/30">
                {settings.currentSession || '2025/2026'} Academic Session
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-white leading-tight">
                Begin Your Journey as a Registered Healthcare Professional
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
                Online applications are open for candidates seeking admission into our Nursing, Midwifery, Community Health, and Allied Health Sciences programmes. Easy 4-step digital application with instant tracking.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="flex items-start gap-3 bg-white/5 p-3.5 rounded-xl border border-white/10">
                  <div className="w-7 h-7 rounded-full bg-emerald-500 text-white font-bold flex items-center justify-center shrink-0 text-xs">
                    1
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-xs">Enter Personal & Bio Data</h3>
                    <p className="text-[11px] text-slate-300">Provide personal details and valid contact email.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/5 p-3.5 rounded-xl border border-white/10">
                  <div className="w-7 h-7 rounded-full bg-emerald-500 text-white font-bold flex items-center justify-center shrink-0 text-xs">
                    2
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-xs">Upload O-Level & Documents</h3>
                    <p className="text-[11px] text-slate-300">WAEC/NECO results, Birth & Indigene certificates.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/5 p-3.5 rounded-xl border border-white/10">
                  <div className="w-7 h-7 rounded-full bg-emerald-500 text-white font-bold flex items-center justify-center shrink-0 text-xs">
                    3
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-xs">Pay Application Fee</h3>
                    <p className="text-[11px] text-slate-300">Instant secure online payment with reference.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/5 p-3.5 rounded-xl border border-white/10">
                  <div className="w-7 h-7 rounded-full bg-emerald-500 text-white font-bold flex items-center justify-center shrink-0 text-xs">
                    4
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-xs">Track & Print Admission Slip</h3>
                    <p className="text-[11px] text-slate-300">Check admission status and print acknowledgement slip.</p>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => onNavigate('admission_wizard')}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-6 py-3 rounded-xl shadow-lg text-sm flex items-center gap-2 transition-all"
                >
                  <span>Start Online Application</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onNavigate('admission_portal')}
                  className="bg-white/10 hover:bg-white/20 text-white font-semibold px-5 py-3 rounded-xl border border-white/20 text-sm transition-colors"
                >
                  View Admission Guidelines
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white/10 p-6 rounded-2xl border border-white/15 backdrop-blur-xs space-y-4">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-400" />
                <span>Important Admission Dates</span>
              </h3>
              <div className="space-y-3 text-xs">
                <div className="pb-2 border-b border-white/10 flex justify-between">
                  <span className="text-slate-300">Application Opens:</span>
                  <span className="font-bold text-white">Open Now</span>
                </div>
                <div className="pb-2 border-b border-white/10 flex justify-between">
                  <span className="text-slate-300">Entrance CBT Exam:</span>
                  <span className="font-bold text-emerald-300">Continuous Bi-Weekly</span>
                </div>
                <div className="pb-2 border-b border-white/10 flex justify-between">
                  <span className="text-slate-300">Admission Batches:</span>
                  <span className="font-bold text-white">Batch 1 & 2 Released</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300">Clearance & Resumption:</span>
                  <span className="font-bold text-amber-300">Ongoing</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Latest Institutional News & Campus Events */}
      {isSectionOn('feeds') && isFlagOn('newsAndEvents') && (
      <section className="bg-white py-16 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Campus Highlights
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                Latest News & Announcements
              </h2>
            </div>
            <button
              onClick={() => onNavigate('news_events')}
              className="mt-3 md:mt-0 text-xs font-bold text-emerald-800 hover:text-emerald-900 flex items-center gap-1"
            >
              <span>View All News & Events</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data?.news?.map((item) => (
              <div
                key={item.id}
                className="bg-slate-50 rounded-xl overflow-hidden border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-48 object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-bold text-emerald-700 uppercase">{item.category}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {item.publishDate}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm leading-snug hover:text-emerald-700 cursor-pointer">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <button
                    onClick={() => onNavigate('news_events')}
                    className="text-xs font-bold text-emerald-800 hover:text-emerald-900 flex items-center gap-1 pt-2 border-t border-slate-200 w-full"
                  >
                    <span>Read Full Story</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Real-time Dynamic Institutional Feed & Circulars Stream */}
      {isSectionOn('feeds') && isFlagOn('newsAndEvents') && (
        <DynamicInstitutionalFeedSection onNavigate={onNavigate} />
      )}

      {/* Quick Services & Discovery Grid */}
      <section className="bg-slate-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-800">
              Campus Ecosystem & Services
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-3">
              Explore Our Digital Campus & Community
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {isFlagOn('academicCalendar') && (
            <div
              onClick={() => onNavigate('academic_calendar')}
              className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-emerald-400 hover:bg-slate-800 transition-all cursor-pointer space-y-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-base text-white group-hover:text-emerald-300 transition-colors">
                Academic Calendar
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Filter semester dates, lecture start schedules, and examination timetables.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 pt-1">
                <span>View Timetable</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
            )}

            {isFlagOn('alumniPortal') && (
            <div
              onClick={() => onNavigate('alumni_connection')}
              className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-amber-400 hover:bg-slate-800 transition-all cursor-pointer space-y-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-base text-white group-hover:text-amber-300 transition-colors">
                Alumni Connection Hub
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Showcasing graduate success stories, career milestones, and direct healthcare job placement boards.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 pt-1">
                <span>Explore Alumni Network</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
            )}

            {isFlagOn('facilityReservation') && (
            <div
              onClick={() => onNavigate('facility_reservation')}
              className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-teal-400 hover:bg-slate-800 transition-all cursor-pointer space-y-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-base text-white group-hover:text-teal-300 transition-colors">
                Facility & Lab Reservation
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Book anatomy simulation rooms, clinical wet labs, e-library cubicles, and campus sports courts.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-teal-300 pt-1">
                <span>Reserve Facility</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
            )}

            {isFlagOn('digitalLibrary') && (
            <div
              onClick={() => onNavigate('digital_library')}
              className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-sky-400 hover:bg-slate-800 transition-all cursor-pointer space-y-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-300 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-base text-white group-hover:text-sky-300 transition-colors">
                Digital E-Library
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Access over 12,000+ indexed clinical journals, PubMed papers, and nursing procedure repositories.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-300 pt-1">
                <span>Open Library</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
            )}
          </div>
        </div>
      </section>

      {/* Interactive FAQ Section with Search and Accordion */}
      {isSectionOn('faq') && <InteractiveFAQ onNavigate={onNavigate} />}
    </div>
  );
};
