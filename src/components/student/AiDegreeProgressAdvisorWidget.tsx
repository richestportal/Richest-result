import React, { useState, useEffect } from 'react';
import {
  Compass,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  Clock,
  AlertTriangle,
  BookOpen,
  Stethoscope,
  ArrowRight,
  RefreshCw,
  Award,
  Layers,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Info,
  Sliders
} from 'lucide-react';
import { Student } from '../../types';

interface RemainingCourse {
  code: string;
  title: string;
  credits: number;
  prerequisites?: string[];
  clinicalHours?: number;
}

interface RemainingCategory {
  category: string;
  credits: number;
  courses: RemainingCourse[];
}

interface SequencingSemester {
  semesterName: string;
  targetCredits: number;
  clinicalFocus: string;
  recommendedCourses: Array<{
    code: string;
    title: string;
    credits: number;
    type: 'Core' | 'Clinical' | 'Elective';
    reason: string;
  }>;
  studyLoadAdvice: string;
}

interface DegreeAuditData {
  programme: string;
  currentLevel: number;
  totalRequiredCredits: number;
  completedCredits: number;
  remainingCredits: number;
  completionPercentage: number;
  estimatedGraduationSession: string;
  cgpaStanding: string;
  remainingRequirements: RemainingCategory[];
  suggestedSequencing: SequencingSemester[];
  aiAdvisorNotes: string[];
  licensingExamReadiness: {
    status: 'On Track' | 'Accelerated' | 'Attention Needed';
    score: number;
    keyPrerequisitesMet: string[];
    criticalUpcomingMilestone: string;
  };
}

interface AiDegreeProgressAdvisorWidgetProps {
  student: Student;
  portalData?: any;
  onNavigateTab?: (tab: string) => void;
}

const DEFAULT_AUDIT_DATA: DegreeAuditData = {
  programme: 'National Diploma in Nursing Sciences (NDNS)',
  currentLevel: 300,
  totalRequiredCredits: 120,
  completedCredits: 84,
  remainingCredits: 36,
  completionPercentage: 70,
  estimatedGraduationSession: '2026/2027 Academic Session (July 2027)',
  cgpaStanding: 'First Class / Distinction Standing (4.85 / 5.00)',
  remainingRequirements: [
    {
      category: 'Core Didactic Theory Courses',
      credits: 14,
      courses: [
        { code: 'NUR 302', title: 'Advanced Medical-Surgical Nursing II', credits: 4, prerequisites: ['NUR 301'] },
        { code: 'PHA 304', title: 'Clinical Therapeutics & Chemotherapy', credits: 3, prerequisites: ['PHA 303'] },
        { code: 'MLS 308', title: 'Diagnostic Clinical Pathology & Lab Triage', credits: 3, prerequisites: ['MLS 305'] },
        { code: 'COM 302', title: 'Epidemiological Field Methods & Biostatistics', credits: 4 }
      ]
    },
    {
      category: 'Hospital Clinical Rotations & Logbook',
      credits: 12,
      courses: [
        { code: 'CLI 304', title: 'Surgical Theatre & Perioperative Nursing Practicum', credits: 6, clinicalHours: 180 },
        { code: 'CLI 401', title: 'Emergency, Trauma & Resuscitation Hospital Rotation', credits: 6, clinicalHours: 240 }
      ]
    },
    {
      category: 'Capstone & Professional Council Licensure',
      credits: 10,
      courses: [
        { code: 'RSM 401', title: 'Epidemiological Research Project & Thesis', credits: 6 },
        { code: 'LIC 402', title: 'National Professional Board Examination Seminar', credits: 4 }
      ]
    }
  ],
  suggestedSequencing: [
    {
      semesterName: 'Upcoming Semester (Year 3, Semester 2)',
      targetCredits: 18,
      clinicalFocus: 'Murtala Muhammad Specialist Hospital (Surgery & Pediatrics)',
      recommendedCourses: [
        { code: 'NUR 302', title: 'Advanced Medical-Surgical Nursing II', credits: 4, type: 'Core', reason: 'Prerequisite for 400-level clinical modules' },
        { code: 'PHA 304', title: 'Clinical Therapeutics & Chemotherapy', credits: 3, type: 'Core', reason: 'Sequenced immediately after PHA 303 pharmacology mastery' },
        { code: 'CLI 304', title: 'Surgical Theatre Practicum', credits: 5, type: 'Clinical', reason: 'Mandatory 180 hospital rotation hours' },
        { code: 'MLS 308', title: 'Diagnostic Clinical Pathology', credits: 3, type: 'Core', reason: 'Direct clinical case presentation support' },
        { code: 'HIM 301', title: 'Health Informatics & Telemedicine', credits: 3, type: 'Elective', reason: 'Satisfies IT elective requirement' }
      ],
      studyLoadAdvice: 'Allocate 3 days didactic theory and 2 days hospital clinical wards. Balanced 18 CU load prevents burnout.'
    },
    {
      semesterName: 'Final Year (Year 4, Semester 1 & 2)',
      targetCredits: 18,
      clinicalFocus: 'Teaching Hospital Residency & Community Rural Outreach',
      recommendedCourses: [
        { code: 'CLI 401', title: 'Emergency & Trauma Ward Posting', credits: 6, type: 'Clinical', reason: 'Pre-requisite for Board Qualifying Exam' },
        { code: 'RSM 401', title: 'Final Research Project & Dissertation', credits: 6, type: 'Core', reason: 'Supervised independent research' },
        { code: 'LIC 402', title: 'National Licensure Qualifying Seminar', credits: 6, type: 'Core', reason: 'Intensive prep for Regulatory Council Exams' }
      ],
      studyLoadAdvice: 'Prioritize thesis data collection in first term; shift full focus to past council mock exams in second term.'
    }
  ],
  aiAdvisorNotes: [
    'Your current 4.85 CGPA places you firmly in the Distinction Honours graduation bracket.',
    'You have cleared all 200-level foundational prerequisites with zero carryovers.',
    'Ensure your clinical logbook has at least 180 documented procedure hours before enrolling in CLI 304.'
  ],
  licensingExamReadiness: {
    status: 'On Track',
    score: 94,
    keyPrerequisitesMet: ['Basic Anatomy & Physiology', 'Clinical Nursing Fundamentals', 'Pharmacology Foundation'],
    criticalUpcomingMilestone: 'Institutional Qualifying Mock Exam (Year 3 Sem 2)'
  }
};

export const AiDegreeProgressAdvisorWidget: React.FC<AiDegreeProgressAdvisorWidgetProps> = ({
  student,
  portalData,
  onNavigateTab
}) => {
  const [auditData, setAuditData] = useState<DegreeAuditData>(DEFAULT_AUDIT_DATA);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'sequencing' | 'requirements' | 'licensing'>('sequencing');
  const [expandedSeqIndex, setExpandedSeqIndex] = useState<number>(0);

  // Auto-fetch degree audit simulation
  const fetchAuditData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/student/ai-degree-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: student.fullName,
          programmeName: student.programmeId || 'Nursing Sciences',
          currentLevel: student.level || 300,
          cgpa: student.cgpa || 4.85,
          completedCredits: 84
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.audit) {
          setAuditData(data.audit);
        }
      }
    } catch (e) {
      console.warn('Fallback audit used:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditData();
  }, [student.id]);

  return (
    <div
      id="ai-degree-progress-advisor-widget"
      className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
    >
      {/* Header */}
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-indigo-50/40 via-teal-50/20 to-white">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-100 text-indigo-800 shadow-2xs">
            <Compass className="w-5 h-5 text-indigo-700" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">AI Degree Progress Advisor</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                Automated Audit & Sequencing
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Calculates remaining graduation course requirements and generates an optimized semester sequence
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchAuditData}
          disabled={isLoading}
          className="px-3 py-1.5 rounded-xl bg-white border border-indigo-200 hover:bg-indigo-50 text-indigo-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs disabled:opacity-50 shrink-0"
          title="Re-run AI Curriculum Audit Simulation"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>{isLoading ? 'Auditing Curriculum...' : 'Re-Run AI Audit'}</span>
        </button>
      </div>

      <div className="p-5 space-y-6">
        {/* Top KPI Banner: Credit Progress & Graduation Forecast */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Progress Card with Radial Bar */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 text-white flex items-center justify-between gap-4 md:col-span-2">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                Degree Completion Status
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black font-mono">{auditData.completionPercentage}%</span>
                <span className="text-xs text-slate-400">Complete</span>
              </div>
              <p className="text-xs text-slate-300">
                Cleared <strong className="text-white font-mono">{auditData.completedCredits}</strong> of{' '}
                <strong className="text-white font-mono">{auditData.totalRequiredCredits}</strong> total credits needed for graduation.
              </p>
              <div className="flex items-center gap-1.5 text-[11px] text-emerald-300 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>On Track for {auditData.estimatedGraduationSession}</span>
              </div>
            </div>

            <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-800"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-emerald-500"
                  strokeDasharray={`${auditData.completionPercentage}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className="absolute font-mono font-bold text-xs text-white">
                {auditData.completionPercentage}%
              </span>
            </div>
          </div>

          {/* Remaining Credits Card */}
          <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-1.5">
            <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">
              Remaining Units
            </span>
            <div className="text-2xl font-black font-mono text-slate-900">
              {auditData.remainingCredits} <span className="text-sm font-normal text-slate-500">Credit Units</span>
            </div>
            <p className="text-xs text-slate-600">
              Across 3 semesters: 14 Didactic, 12 Clinical Ward, 10 Capstone.
            </p>
          </div>

          {/* Academic Honors Standing Card */}
          <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-1.5">
            <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
              Projected Classification
            </span>
            <div className="text-base font-black text-slate-900 line-clamp-1">
              Distinction Honours
            </div>
            <p className="text-xs text-emerald-800 font-medium">
              Target CGPA &gt; 4.50. Current CGPA: <strong>{(student.cgpa || 4.85).toFixed(2)}</strong>
            </p>
          </div>
        </div>

        {/* Advisor Dean's Council Notes */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              AI Academic Advisor Guidance
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600">
            {auditData.aiAdvisorNotes.map((note, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                <span>{note}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('sequencing')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer ${
              activeTab === 'sequencing'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Optimized Course Sequencing
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('requirements')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer ${
              activeTab === 'requirements'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Remaining Requirements Breakdown ({auditData.remainingCredits} CU)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('licensing')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer ${
              activeTab === 'licensing'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            National Council Licensure Readiness ({auditData.licensingExamReadiness.score}%)
          </button>
        </div>

        {/* Tab 1: Optimized Course Sequencing */}
        {activeTab === 'sequencing' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-500">
              The AI Advisor calculated the ideal distribution of didactic theory, hospital ward rotations, and research thesis to ensure you graduate on schedule without clinical burnout:
            </p>

            <div className="space-y-3">
              {auditData.suggestedSequencing.map((seq, idx) => {
                const isExpanded = expandedSeqIndex === idx;
                return (
                  <div
                    key={idx}
                    className="border border-slate-200 rounded-2xl bg-white overflow-hidden shadow-2xs"
                  >
                    <div
                      onClick={() => setExpandedSeqIndex(isExpanded ? -1 : idx)}
                      className="p-4 bg-slate-50 hover:bg-slate-100/80 transition-colors flex items-center justify-between cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center font-mono">
                          0{idx + 1}
                        </span>
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">{seq.semesterName}</h4>
                          <p className="text-[11px] text-slate-500">
                            Target: <strong className="text-slate-800 font-mono">{seq.targetCredits} Credit Units</strong> • Focus: {seq.clinicalFocus}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                          {seq.recommendedCourses.length} Courses
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="p-4 space-y-3 border-t border-slate-100 animate-in fade-in">
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <span><strong>Pacing Advice:</strong> {seq.studyLoadAdvice}</span>
                        </div>

                        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                          {seq.recommendedCourses.map(rc => (
                            <div
                              key={rc.code}
                              className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50 text-xs"
                            >
                              <div className="flex items-start gap-2.5">
                                <span
                                  className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] uppercase ${
                                    rc.type === 'Clinical'
                                      ? 'bg-teal-100 text-teal-800'
                                      : rc.type === 'Core'
                                      ? 'bg-slate-900 text-white'
                                      : 'bg-emerald-100 text-emerald-800'
                                  }`}
                                >
                                  {rc.type}
                                </span>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono font-bold text-slate-900">{rc.code}:</span>
                                    <span className="font-medium text-slate-800">{rc.title}</span>
                                  </div>
                                  <p className="text-[11px] text-slate-500 mt-0.5">{rc.reason}</p>
                                </div>
                              </div>

                              <span className="font-mono font-bold text-slate-700 shrink-0 px-2 py-0.5 bg-slate-100 rounded text-[11px]">
                                {rc.credits} CU
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Remaining Requirements Breakdown */}
        {activeTab === 'requirements' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {auditData.remainingRequirements.map((cat, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3 shadow-2xs"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <h4 className="text-xs font-bold text-slate-900">{cat.category}</h4>
                    <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {cat.credits} CU
                    </span>
                  </div>

                  <div className="space-y-2">
                    {cat.courses.map(course => (
                      <div
                        key={course.code}
                        className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-indigo-700">{course.code}</span>
                          <span className="font-mono font-bold text-slate-600 text-[11px]">{course.credits} CU</span>
                        </div>
                        <p className="text-[11px] font-medium text-slate-800">{course.title}</p>
                        {course.prerequisites && (
                          <p className="text-[10px] text-amber-700 font-medium">
                            Prereq: {course.prerequisites.join(', ')}
                          </p>
                        )}
                        {course.clinicalHours && (
                          <p className="text-[10px] text-teal-700 font-medium">
                            Requires {course.clinicalHours} Hospital Logged Hours
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: National Licensing Readiness */}
        {activeTab === 'licensing' && (
          <div className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-200 space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-emerald-950 uppercase tracking-wider">
                  NMCN / NBTE Professional Council Board Readiness
                </span>
                <h4 className="text-sm font-black text-slate-900">
                  Status: {auditData.licensingExamReadiness.status} ({auditData.licensingExamReadiness.score}%)
                </h4>
              </div>

              <div className="text-right">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  Top Quintile Preparedness
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-white border border-emerald-100 space-y-2">
                <span className="font-bold text-slate-900 block">Key Prerequisites Fulfilled:</span>
                <ul className="space-y-1 text-slate-600">
                  {auditData.licensingExamReadiness.keyPrerequisitesMet.map((item, idx) => (
                    <li key={idx} className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-emerald-100 space-y-2">
                <span className="font-bold text-slate-900 block">Critical Next Milestone:</span>
                <p className="text-xs text-slate-700 font-medium">
                  {auditData.licensingExamReadiness.criticalUpcomingMilestone}
                </p>
                <p className="text-[11px] text-slate-500">
                  Ensure all clinical logbook procedures are digitally signed off by your preceptors at AKTH.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
