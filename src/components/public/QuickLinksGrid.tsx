import React from 'react';
import {
  GraduationCap,
  Users,
  BookOpen,
  FileCheck,
  ShieldCheck,
  Download,
  ArrowRight,
  ChevronRight,
  Sparkles,
  Layers,
  MonitorCheck
} from 'lucide-react';

interface QuickLinksGridProps {
  onNavigate: (view: string) => void;
  onOpenLogin: () => void;
  featureFlags?: Record<string, any>;
}

interface QuickLinkItem {
  id: string;
  flagKey?: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  bgLight: string;
  borderLight: string;
  textColor: string;
  badgeBg: string;
  badgeText: string;
  actionText: string;
  href?: string;
  action?: () => void;
  secondaryActionText?: string;
  secondaryAction?: () => void;
}

export const QuickLinksGrid: React.FC<QuickLinksGridProps> = ({
  onNavigate,
  onOpenLogin,
  featureFlags
}) => {
  const isFlagOn = (key?: string) => (!key ? true : featureFlags?.[key] !== false);

  const quickLinks: QuickLinkItem[] = [
    {
      id: 'quick-link-cbt-portal',
      flagKey: 'cbtExaminations',
      title: 'CBT EXAMINATION PORTAL',
      subtitle: 'Computer-Based Testing System',
      description: 'Direct access to the official RICHEST CBT Examination Portal for scheduled semester assessments, quizzes, and entrance exams.',
      icon: MonitorCheck,
      bgLight: 'bg-amber-50 dark:bg-amber-950/60',
      borderLight: 'border-amber-200 dark:border-amber-800/80',
      textColor: 'text-amber-700 dark:text-amber-400',
      badgeBg: 'bg-amber-100 dark:bg-amber-900/80 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700',
      badgeText: 'Official CBT Gateway',
      actionText: 'CBT EXAMINATION PORTAL',
      href: 'https://kasuwarkanawa.github.io/RICHEST-CBT-EXAM-SYSTEM/'
    },
    {
      id: 'quick-link-admission',
      flagKey: 'admissionsPortal',
      title: 'Online Admission & Application',
      subtitle: 'Apply for 2025/2026 Session',
      description: 'Start or continue your online application for ND, HND & Certificate health programmes. Instant admission letter and tracking.',
      icon: GraduationCap,
      bgLight: 'bg-emerald-50 dark:bg-emerald-950/60',
      borderLight: 'border-emerald-200 dark:border-emerald-800/80',
      textColor: 'text-emerald-700 dark:text-emerald-400',
      badgeBg: 'bg-emerald-100 dark:bg-emerald-900/80 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
      badgeText: '2025/2026 Admissions Open',
      actionText: 'Apply Online',
      action: () => onNavigate('admission_wizard'),
      secondaryActionText: 'Guidelines',
      secondaryAction: () => onNavigate('admission_portal')
    },
    {
      id: 'quick-link-digital-library',
      flagKey: 'digitalLibrary',
      title: 'Digital E-Library & Research',
      subtitle: 'Medical & Clinical Database',
      description: 'Access 12,000+ peer-reviewed healthcare journals, PubMed citations, anatomical atlases, pharmacology textbooks & nursing archives.',
      icon: BookOpen,
      bgLight: 'bg-amber-50 dark:bg-amber-950/60',
      borderLight: 'border-amber-200 dark:border-amber-800/80',
      textColor: 'text-amber-700 dark:text-amber-400',
      badgeBg: 'bg-amber-100 dark:bg-amber-900/80 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700',
      badgeText: '12,000+ E-Books & Journals',
      actionText: 'Open Library',
      action: () => onNavigate('digital_library'),
      secondaryActionText: 'Research Hub',
      secondaryAction: () => onNavigate('digital_library')
    },
    {
      id: 'quick-link-level100',
      flagKey: 'level100StudentsList',
      title: '100 Level Students Registry',
      subtitle: 'Matriculation & Posting Roster',
      description: 'Explore the official cohort list of registered 100 level candidates, registration numbers, student slips, and clinical postings.',
      icon: FileCheck,
      bgLight: 'bg-teal-50 dark:bg-teal-950/60',
      borderLight: 'border-teal-200 dark:border-teal-800/80',
      textColor: 'text-teal-700 dark:text-teal-400',
      badgeBg: 'bg-teal-100 dark:bg-teal-900/80 text-teal-800 dark:text-teal-300 border-teal-300 dark:border-teal-700',
      badgeText: 'Official Cohort Roster',
      actionText: 'View 100L List',
      action: () => onNavigate('level100_students'),
      secondaryActionText: 'Print Slips',
      secondaryAction: () => onNavigate('level100_students')
    },
    {
      id: 'quick-link-verify',
      flagKey: 'documentVerification',
      title: 'Result & Credential Verification',
      subtitle: 'Instant Institutional Seal Check',
      description: 'Online verification engine for student transcripts, diplomas, and statements of result for employers and licensing boards.',
      icon: ShieldCheck,
      bgLight: 'bg-indigo-50 dark:bg-indigo-950/60',
      borderLight: 'border-indigo-200 dark:border-indigo-800/80',
      textColor: 'text-indigo-700 dark:text-indigo-400',
      badgeBg: 'bg-indigo-100 dark:bg-indigo-900/80 text-indigo-800 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700',
      badgeText: 'Tamper-Proof Verification',
      actionText: 'Verify Document',
      action: () => onNavigate('verify_portal'),
      secondaryActionText: 'Transcript Check',
      secondaryAction: () => onNavigate('verify_portal')
    },
    {
      id: 'quick-link-download-center',
      flagKey: 'downloadCenter',
      title: 'Download Center & Forms',
      subtitle: 'Official Documents & Syllabus',
      description: 'Download college prospectus, student handbook, clinical rotation logbooks, academic calendar, and statutory clearance forms.',
      icon: Download,
      bgLight: 'bg-rose-50 dark:bg-rose-950/60',
      borderLight: 'border-rose-200 dark:border-rose-800/80',
      textColor: 'text-rose-700 dark:text-rose-400',
      badgeBg: 'bg-rose-100 dark:bg-rose-900/80 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-700',
      badgeText: 'PDF Handbooks & Forms',
      actionText: 'Browse Downloads',
      action: () => onNavigate('download_center'),
      secondaryActionText: 'Academic Forms',
      secondaryAction: () => onNavigate('download_center')
    }
  ];

  const visibleLinks = quickLinks.filter(item => isFlagOn(item.flagKey));
  if (visibleLinks.length === 0) return null;

  return (
    <section id="section-quick-links" className="w-full py-12 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider">
              <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Direct Institutional Services</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Quick Links & Direct Access
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Instant shortcuts to essential campus gateways — CBT Examination Portal, admissions, digital library, official rosters, downloads, and credential verification.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>24/7 Digital Campus Access</span>
            </span>
          </div>
        </div>

        {/* Responsive Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleLinks.map((item) => {
            const Icon = item.icon;
            const cardBody = (
              <>
                <div className="space-y-4">
                  {/* Top Icon & Badge Row */}
                  <div className="flex items-center justify-between">
                    <div className={`p-3.5 rounded-2xl ${item.bgLight} ${item.textColor} border ${item.borderLight} shadow-xs group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${item.badgeBg}`}>
                      {item.badgeText}
                    </span>
                  </div>

                  {/* Title & Subtitle */}
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      {item.subtitle}
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors flex items-center justify-between">
                      <span>{item.title}</span>
                      <ArrowRight className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all shrink-0 ml-2" />
                    </h3>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Bottom Action Footer */}
                <div className="pt-4 mt-4 border-t border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-700 dark:text-emerald-400 group-hover:underline flex items-center gap-1">
                    <span>{item.actionText}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>

                  {item.secondaryAction && item.secondaryActionText && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        item.secondaryAction?.();
                      }}
                      className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white font-medium text-[11px] px-2 py-1 rounded-md hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors"
                    >
                      {item.secondaryActionText}
                    </button>
                  )}
                </div>
              </>
            );

            if (item.href) {
              return (
                <a
                  key={item.id}
                  id={item.id}
                  href={item.href}
                  className="group relative bg-slate-50/70 dark:bg-slate-800/60 hover:bg-white dark:hover:bg-slate-800 rounded-2xl p-6 border border-slate-200/90 dark:border-slate-700/80 shadow-xs hover:shadow-lg hover:border-emerald-400 dark:hover:border-emerald-500 transition-all duration-300 flex flex-col justify-between cursor-pointer"
                >
                  {cardBody}
                </a>
              );
            }

            return (
              <div
                key={item.id}
                id={item.id}
                onClick={item.action}
                className="group relative bg-slate-50/70 dark:bg-slate-800/60 hover:bg-white dark:hover:bg-slate-800 rounded-2xl p-6 border border-slate-200/90 dark:border-slate-700/80 shadow-xs hover:shadow-lg hover:border-emerald-400 dark:hover:border-emerald-500 transition-all duration-300 flex flex-col justify-between cursor-pointer"
              >
                {cardBody}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

