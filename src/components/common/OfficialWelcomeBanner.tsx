import React from 'react';
import { OfficialSealLogo } from './OfficialSealLogo';
import { ShieldCheck, Sparkles, CheckCircle2, ArrowRight, BookOpen } from 'lucide-react';

interface OfficialWelcomeBannerProps {
  onNavigate?: (view: string) => void;
  className?: string;
}

export const OfficialWelcomeBanner: React.FC<OfficialWelcomeBannerProps> = ({
  onNavigate,
  className = ''
}) => {
  const accreditedCourses = [
    { title: 'COMMUNITY HEALTH', code: 'CHEW & JCHEW', icon: '🩺' },
    { title: 'MEDICAL LABORATORY', code: 'MLT / ND', icon: '🔬' },
    { title: 'PHARMACY TECHNICIAN', code: 'PHT / ND', icon: '💊' },
    { title: 'ENVIRONMENTAL HEALTH', code: 'EVT / ND', icon: '🌿' },
    { title: 'PUBLIC HEALTH', code: 'PHT / DIPLOMA', icon: '🏥' }
  ];

  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-sky-900 to-blue-900 text-white shadow-2xl border-4 border-blue-400/40 ${className}`}
    >
      {/* Background Cyan Watermark / Subtle Medical Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:20px_20px] opacity-15 pointer-events-none" />
      <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />
      <div className="absolute -left-20 -top-20 w-80 h-80 rounded-full bg-blue-600/30 blur-3xl pointer-events-none" />

      <div className="relative z-10 p-6 sm:p-8 md:p-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 border-b border-blue-400/30 pb-6 mb-6">
          {/* Official Seal Left */}
          <div className="flex items-center gap-4 text-center lg:text-left flex-col sm:flex-row">
            <OfficialSealLogo size="lg" className="drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]" />
            <div>
              <div className="inline-flex items-center gap-1.5 bg-blue-500/30 border border-blue-300/40 text-cyan-200 text-xs font-black uppercase px-3 py-1 rounded-full mb-1 tracking-wider shadow-inner">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>OFFICIAL COLLEGE IDENTITY & ACCREDITATION</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white uppercase drop-shadow-md">
                WELCOME TO <span className="text-cyan-300">RICHEST GERAWA</span>
              </h1>
              <p className="text-sm sm:text-base md:text-lg font-extrabold text-blue-100 uppercase tracking-wide">
                COLLEGE OF HEALTH SCIENCE AND TECHNOLOGY KANO (RIGCHEST)
              </p>
            </div>
          </div>

          {/* Motto Banner */}
          <div className="shrink-0">
            <div className="bg-gradient-to-r from-red-700 via-rose-600 to-red-700 text-white font-black text-sm sm:text-base px-6 py-2.5 rounded-xl shadow-lg border-2 border-amber-300/60 uppercase tracking-wider text-center flex items-center gap-2">
              <span className="text-amber-300">MOTTO:</span>
              <span>KNOWLEDGE FOR SERVING HUMANITY</span>
            </div>
          </div>
        </div>

        {/* Accredited Courses Row */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs sm:text-sm font-black text-amber-300 uppercase tracking-widest flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>OFFICIALLY APPROVED COURSES & SPECIALIZATIONS</span>
            </h2>
            {onNavigate && (
              <button
                onClick={() => onNavigate('programmes')}
                className="text-xs text-cyan-300 hover:text-white font-bold inline-flex items-center gap-1 transition-colors"
              >
                <span>View Full Curriculum</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {accreditedCourses.map((course, idx) => (
              <div
                key={idx}
                className="bg-blue-900/60 hover:bg-blue-800/80 border border-blue-400/30 hover:border-cyan-300 rounded-xl p-3.5 transition-all text-center flex flex-col justify-between group cursor-default"
              >
                <div>
                  <span className="text-2xl mb-1 block group-hover:scale-110 transition-transform">
                    {course.icon}
                  </span>
                  <div className="font-extrabold text-white text-xs sm:text-sm uppercase tracking-tight">
                    {course.title}
                  </div>
                </div>
                <div className="mt-2 text-[11px] font-bold text-cyan-300 bg-blue-950/70 py-1 px-2 rounded border border-blue-700/50">
                  {course.code}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Call to action bar */}
        {onNavigate && (
          <div className="mt-6 pt-5 border-t border-blue-400/20 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-blue-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Full compliance with Community Health Practitioners (CHPRBN), MLSCN, and PCN national regulatory frameworks.</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => onNavigate('alumni_connection')}
                className="px-4 py-2 rounded-xl bg-blue-800/80 hover:bg-blue-700 text-white font-bold text-xs border border-blue-400/40 transition-colors flex items-center gap-1.5"
              >
                <span>Alumni Hub</span>
              </button>
              <button
                onClick={() => onNavigate('admission_wizard')}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black text-xs shadow-lg shadow-emerald-900/30 transition-transform active:scale-95 flex items-center gap-1.5"
              >
                <span>Apply for 2026/2027 Admission</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
