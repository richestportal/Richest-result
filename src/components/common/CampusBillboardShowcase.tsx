import React, { useState } from 'react';
import { OfficialSealLogo } from './OfficialSealLogo';
import {
  GraduationCap,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Award,
  BookOpen,
  Stethoscope,
  Microscope,
  Pill,
  Trees,
  HeartPulse,
  ChevronRight,
  ExternalLink,
  Building,
  Info
} from 'lucide-react';

interface CampusBillboardShowcaseProps {
  onNavigate?: (view: string) => void;
  className?: string;
}

export const CampusBillboardShowcase: React.FC<CampusBillboardShowcaseProps> = ({
  onNavigate,
  className = ''
}) => {
  const [activeCourseModal, setActiveCourseModal] = useState<any | null>(null);

  const billboardProgrammes = [
    {
      id: 'chew_jchew',
      title: 'COMMUNITY HEALTH',
      subTitle: '(CHEW & JCHEW)',
      shortCode: 'CHEW / JCHEW',
      icon: <Stethoscope className="w-6 h-6 text-emerald-400" />,
      tagColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      badge: 'High Demand',
      duration: 'CHEW: 3 Years (Diploma) | JCHEW: 2 Years (Certificate)',
      board: 'Community Health Practitioners Registration Board of Nigeria (CHPRBN)',
      overview: 'Specialized clinical, maternal-child healthcare, epidemiology, disease surveillance, immunization, and primary health centre management.',
      requirements: [
        'CHEW: 5 O-Level Credit passes in English, Mathematics, Biology, Chemistry, and Physics (WAEC/NECO/NABTEB).',
        'JCHEW: 4 O-Level passes/credits in English, Mathematics, Biology, and science subjects in not more than 2 sittings.'
      ],
      careerProspects: 'Primary Health Care Centres (PHCs), LGA Health Departments, Maternal & Child Health Clinics, WHO/UNICEF Public Health Projects.'
    },
    {
      id: 'pharmacy_tech',
      title: 'PHARMACY TECHNICIAN',
      subTitle: '(PHT / ND)',
      shortCode: 'PHT',
      icon: <Pill className="w-6 h-6 text-amber-400" />,
      tagColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      badge: 'PCN Regulated',
      duration: '3 Years (Professional Diploma / ND)',
      board: 'Pharmacists Council of Nigeria (PCN)',
      overview: 'Comprehensive training in pharmacognosy, pharmaceutical chemistry, pharmacology, compounding, drug inventory control, and dispensing technology.',
      requirements: [
        '5 O-Level Credits in English Language, Mathematics, Chemistry, Biology, and Physics in WAEC/NECO/NABTEB at not more than 2 sittings.'
      ],
      careerProspects: 'Hospital Pharmacy Units, Community Pharmacies, Pharmaceutical Manufacturing Plants, Regulatory Quality Assurance, Primary Care Dispensaries.'
    },
    {
      id: 'med_lab',
      title: 'MEDICAL LABORATORY',
      subTitle: '(MLT / SCIENCE)',
      shortCode: 'MLT',
      icon: <Microscope className="w-6 h-6 text-sky-400" />,
      tagColor: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
      badge: 'MLSCN Certified',
      duration: '3 Years (National Diploma / Council License)',
      board: 'Medical Laboratory Science Council of Nigeria (MLSCN)',
      overview: 'Diagnostic clinical pathology, medical microbiology, clinical hematology, blood group serology, parasitology, chemical pathology, and histopathology.',
      requirements: [
        '5 O-Level Science Credits: English Language, Mathematics, Chemistry, Biology, and Physics (WAEC/NECO) in maximum 2 sittings.'
      ],
      careerProspects: 'Teaching Hospitals, Specialist Diagnostic Centers, Blood Transfusion Banks, Research Laboratories, Public Health Diagnostic Units.'
    },
    {
      id: 'environmental_health',
      title: 'ENVIRONMENTAL HEALTH',
      subTitle: '(EVT / OFFICER)',
      shortCode: 'EVT / EHO',
      icon: <Trees className="w-6 h-6 text-teal-400" />,
      tagColor: 'bg-teal-500/20 text-teal-300 border-teal-500/40',
      badge: 'EHORECON Approved',
      duration: '3 Years (National Diploma ND/HND)',
      board: 'Environmental Health Officers Registration Council of Nigeria (EHORECON)',
      overview: 'Epidemiological sanitation, environmental pollution control, occupational health & safety, waste management engineering, and food hygiene enforcement.',
      requirements: [
        '5 O-Level Credits in English Language, Mathematics, Biology, Chemistry, and Physics or Geography.'
      ],
      careerProspects: 'Ministry of Environment, Port Health Authorities, Municipal Sanitation Agencies, Industrial Safety Departments, Oil & Gas Environmental Audits.'
    },
    {
      id: 'public_health',
      title: 'PUBLIC HEALTH',
      subTitle: '(PHT / SCIENCE)',
      shortCode: 'PUBLIC HEALTH',
      icon: <HeartPulse className="w-6 h-6 text-rose-400" />,
      tagColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      badge: 'National Standard',
      duration: '3 Years (National Diploma / Higher Diploma)',
      board: 'Federal Ministry of Health & Allied Health Regulatory Standards',
      overview: 'Health promotion, biostatistics, global biosecurity, disease outbreak response, reproductive health policy, and community health research.',
      requirements: [
        '5 O-Level Credits in English, Mathematics, Biology, Chemistry, and Physics in WAEC, NECO, or NABTEB.'
      ],
      careerProspects: 'International NGOs (UNICEF, WHO, MSF), State Primary Healthcare Boards, Epidemiological Centers, Health Education Agencies.'
    }
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Visual Representation of the Official Main Block Entrance Billboard */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#1a4a9c] via-[#215bbb] to-[#0f2d6b] text-white shadow-2xl border-4 border-cyan-400/50 p-6 sm:p-8 md:p-10">
        {/* Subtle radial sheen */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,0.25),transparent_60%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(#67e8f9_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />

        {/* Top Header Banner Arc */}
        <div className="relative z-10 text-center space-y-2 mb-6">
          <div className="inline-block">
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-wider text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)] uppercase font-serif">
              WELCOME TO
            </h1>
            <div className="text-2xl sm:text-4xl md:text-5xl font-black text-cyan-200 tracking-wide uppercase drop-shadow-md">
              PROPOSED
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-center gap-4 pt-2">
            <OfficialSealLogo size="lg" className="drop-shadow-2xl hover:scale-105 transition-transform" />
            <div className="text-center md:text-left max-w-2xl">
              <h2 className="text-lg sm:text-2xl md:text-3xl font-black text-white uppercase tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] leading-tight">
                RICHEST GERAWA COLLEGE OF HEALTH SCIENCE AND TECHNOLOGY KANO (RIGCHEST)
              </h2>
            </div>
          </div>
        </div>

        {/* Motto Red Ribbon */}
        <div className="relative z-10 my-4 max-w-xl mx-auto">
          <div className="bg-gradient-to-r from-[#b91c1c] via-[#dc2626] to-[#b91c1c] text-white font-black text-base sm:text-lg md:text-xl py-2 px-6 rounded-xl shadow-xl border-2 border-amber-300/80 text-center uppercase tracking-wider drop-shadow-md">
            Motto: Knowledge For Serving Humanity
          </div>
        </div>

        {/* Yellow "COURSES:" Section Heading */}
        <div className="relative z-10 text-center my-5">
          <h3 className="text-2xl sm:text-3xl font-black text-[#fde047] uppercase tracking-widest drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            COURSES:
          </h3>
        </div>

        {/* The 5 Billboard Courses (Interactive Cards) */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {billboardProgrammes.map((prog, idx) => (
            <div
              key={prog.id}
              onClick={() => setActiveCourseModal(prog)}
              className="bg-blue-950/80 hover:bg-blue-900/90 border-2 border-cyan-400/40 hover:border-amber-300 rounded-2xl p-4 transition-all duration-200 transform hover:-translate-y-1 hover:shadow-xl cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 rounded-xl bg-blue-900/80 border border-blue-400/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                    {prog.icon}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-800/80 text-cyan-300 border border-cyan-400/30">
                    #{idx + 1}
                  </span>
                </div>

                <div className="text-white font-black text-sm sm:text-base uppercase tracking-tight leading-tight group-hover:text-amber-300 transition-colors">
                  * {prog.title}
                </div>
                <div className="text-cyan-200 text-xs font-bold mt-0.5">
                  {prog.subTitle}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-blue-800/60 flex items-center justify-between text-xs">
                <span className="text-[11px] font-semibold text-blue-200">
                  {prog.badge}
                </span>
                <span className="text-amber-300 font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform text-[11px]">
                  View Details →
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Sub-caption matching the original photo ("School Main Block. 1 of 5") */}
        <div className="relative z-10 mt-6 pt-4 border-t border-cyan-400/30 flex flex-wrap items-center justify-between gap-3 text-xs text-cyan-100">
          <div className="flex items-center gap-2">
            <Building className="w-4 h-4 text-amber-300" />
            <span className="font-bold">Official Campus Billboard • School Main Block</span>
          </div>

          <div className="flex items-center gap-3">
            {onNavigate && (
              <>
                <button
                  onClick={() => onNavigate('programmes')}
                  className="text-cyan-200 hover:text-white font-bold underline transition-colors"
                >
                  All Academic Catalogues
                </button>
                <button
                  onClick={() => onNavigate('admission_wizard')}
                  className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black rounded-xl shadow-lg transition-transform active:scale-95 flex items-center gap-1"
                >
                  <span>Apply Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Course Detail Modal */}
      {activeCourseModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 border border-slate-200 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
                  {activeCourseModal.icon}
                </div>
                <div>
                  <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Official Accredited Programme</span>
                  </div>
                  <h3 className="text-xl font-black text-slate-900 mt-1 uppercase">
                    {activeCourseModal.title} {activeCourseModal.subTitle}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setActiveCourseModal(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-slate-700">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-slate-900">
                  <Award className="w-4 h-4 text-emerald-600" />
                  <span>Regulating Council / Board:</span>
                </div>
                <p className="text-slate-600 pl-5">{activeCourseModal.board}</p>
                <div className="flex items-center gap-1.5 font-bold text-slate-900 pt-1">
                  <BookOpen className="w-4 h-4 text-blue-600" />
                  <span>Programme Duration:</span>
                </div>
                <p className="text-slate-600 pl-5">{activeCourseModal.duration}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-1">Programme Overview</h4>
                <p className="text-slate-600 leading-relaxed">{activeCourseModal.overview}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-1">Entry / Admission Requirements</h4>
                <ul className="space-y-1 text-slate-600">
                  {activeCourseModal.requirements.map((req: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-1">Career & Employment Opportunities</h4>
                <p className="text-slate-600">{activeCourseModal.careerProspects}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveCourseModal(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                Close
              </button>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveCourseModal(null);
                    onNavigate('admission_wizard');
                  }}
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>Start Admission Application</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
