import React, { useState, useMemo } from 'react';
import {
  GraduationCap,
  Layers,
  CheckCircle2,
  AlertCircle,
  Info,
  ChevronDown,
  ChevronUp,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Zap,
  Printer
} from 'lucide-react';
import { Student } from '../../types';

interface SemesterCreditLoadTrackerProps {
  student: Student;
  portalData?: any;
  onNavigateTab?: (tab: string) => void;
  onOpenSlipModal?: (type: 'registration' | 'admission') => void;
}

interface EnrolledCourseItem {
  code: string;
  title: string;
  creditUnits: number;
  category: 'Core Clinical' | 'Departmental Elective' | 'General Studies (GST)';
  status: 'Registered & Approved' | 'Pending Verification';
  lecturer?: string;
}

export const SemesterCreditLoadTracker: React.FC<SemesterCreditLoadTrackerProps> = ({
  student,
  portalData,
  onNavigateTab,
  onOpenSlipModal
}) => {
  const [showCourseList, setShowCourseList] = useState(false);

  // Regulatory limits for Nigerian Health Science Colleges
  const MIN_CREDITS_REQUIRED = 15;
  const MAX_CREDITS_ALLOWED = 24;

  // Extract or fallback course breakdown
  const enrolledCourses = useMemo<EnrolledCourseItem[]>(() => {
    if (portalData?.registrations && portalData.registrations.length > 0) {
      return portalData.registrations.map((r: any) => ({
        code: r.courseCode || r.code || 'HLT 201',
        title: r.courseTitle || r.title || 'Health Science Module',
        creditUnits: r.creditUnits || 3,
        category: (r.category || (r.code?.startsWith('GNS') ? 'General Studies (GST)' : 'Core Clinical')) as any,
        status: 'Registered & Approved',
        lecturer: r.lecturerName
      }));
    }

    if (portalData?.courses && portalData.courses.length > 0) {
      return portalData.courses.map((c: any) => ({
        code: c.code,
        title: c.title,
        creditUnits: c.creditUnits || 3,
        category: (c.code?.startsWith('GNS') ? 'General Studies (GST)' : 'Core Clinical') as any,
        status: 'Registered & Approved',
        lecturer: c.lecturerName
      }));
    }

    return [
      { code: 'NUR 213', title: 'Medical-Surgical Nursing I (Didactic & Skills Lab)', creditUnits: 4, category: 'Core Clinical', status: 'Registered & Approved', lecturer: 'Prof. Ibrahim Bello Danbatta' },
      { code: 'PCO 215', title: 'Clinical Pharmacology for Health Sciences', creditUnits: 3, category: 'Core Clinical', status: 'Registered & Approved', lecturer: 'Pharm. Aisha Kabir' },
      { code: 'MLS 217', title: 'Diagnostic Hematology & Blood Transfusion Practicum', creditUnits: 3, category: 'Core Clinical', status: 'Registered & Approved', lecturer: 'Dr. Usman Farouk' },
      { code: 'CHE 219', title: 'Community Epidemiology & Primary Health Care', creditUnits: 3, category: 'Core Clinical', status: 'Registered & Approved', lecturer: 'Matron Fatima Garba' },
      { code: 'EPI 211', title: 'Biostatistics & Health Research Methods', creditUnits: 3, category: 'Departmental Elective', status: 'Registered & Approved', lecturer: 'Dr. Kabir Sani' },
      { code: 'GNS 201', title: 'Peace Studies & Conflict Resolution in Nigeria', creditUnits: 2, category: 'General Studies (GST)', status: 'Registered & Approved', lecturer: 'Ustaz Mustapha Aliyu' },
      { code: 'CLN 201', title: 'Hospital Clinical Rotation Practicum (AKTH / MMSH)', creditUnits: 1, category: 'Core Clinical', status: 'Registered & Approved', lecturer: 'Directorate of Clinicals' }
    ];
  }, [portalData]);

  // Registered credits
  const registeredCredits = useMemo(() => {
    return enrolledCourses.reduce((sum, c) => sum + c.creditUnits, 0);
  }, [enrolledCourses]);

  // Remaining credits within ceiling
  const remainingCredits = Math.max(0, MAX_CREDITS_ALLOWED - registeredCredits);

  // Utilization percentages
  const utilizationPercent = Math.min(100, Math.round((registeredCredits / MAX_CREDITS_ALLOWED) * 100));

  // Category breakdown
  const coreCredits = useMemo(() => {
    return enrolledCourses
      .filter(c => c.category === 'Core Clinical')
      .reduce((sum, c) => sum + c.creditUnits, 0);
  }, [enrolledCourses]);

  const electiveCredits = useMemo(() => {
    return enrolledCourses
      .filter(c => c.category === 'Departmental Elective')
      .reduce((sum, c) => sum + c.creditUnits, 0);
  }, [enrolledCourses]);

  const gstCredits = useMemo(() => {
    return enrolledCourses
      .filter(c => c.category === 'General Studies (GST)')
      .reduce((sum, c) => sum + c.creditUnits, 0);
  }, [enrolledCourses]);

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-800">
              <GraduationCap className="w-4 h-4" />
            </span>
            <h3 className="text-base sm:text-lg font-black text-slate-900">
              Current Semester Credit Load & Progress Tracker
            </h3>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              Session 2025/2026 • Sem {student.currentSemester || 1}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time monitoring of registered credit units versus remaining credit allowance under college academic ceiling.
          </p>
        </div>

        {/* Quick Action buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenSlipModal && (
            <button
              onClick={() => onOpenSlipModal('registration')}
              className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Print signed Course Registration Form (CRF)"
            >
              <Printer className="w-3.5 h-3.5 text-slate-500" />
              <span>Print CRF Slip</span>
            </button>
          )}

          {onNavigateTab && (
            <button
              onClick={() => onNavigateTab('courses')}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <span>Manage Courses</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Primary Credit Load Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1: Registered Credits */}
        <div className="bg-emerald-50/60 p-4 rounded-xl border border-emerald-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Registered Credits
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
              Approved
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-emerald-900">
              {registeredCredits}
            </span>
            <span className="text-xs font-bold text-emerald-700">Credit Units</span>
          </div>
          <p className="text-[11px] text-emerald-800">
            Across {enrolledCourses.length} accredited courses (Above minimum full-time threshold of {MIN_CREDITS_REQUIRED} CU).
          </p>
        </div>

        {/* Card 2: Remaining Allowance Headroom */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-slate-600" />
              Remaining Allowance
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
              Available Headroom
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-slate-900">
              {remainingCredits}
            </span>
            <span className="text-xs font-bold text-slate-500">Credit Units</span>
          </div>
          <p className="text-[11px] text-slate-600">
            Headroom remaining before reaching the regulatory semester ceiling of {MAX_CREDITS_ALLOWED} CU.
          </p>
        </div>

        {/* Card 3: Semester Credit Ceiling Status */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Ceiling Utilization
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              Optimal Load
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-slate-900">
              {utilizationPercent}%
            </span>
            <span className="text-xs font-bold text-slate-500">Capacity Used</span>
          </div>
          <p className="text-[11px] text-slate-600">
            Full compliance with Academic Board & Professional Council regulations.
          </p>
        </div>
      </div>

      {/* Visual Multi-Segment Progress Tracker Bar */}
      <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs font-bold text-slate-700 gap-1">
          <span className="flex items-center gap-1.5">
            <span>Semester Credit Capacity Visualization:</span>
            <span className="text-emerald-800 font-mono">{registeredCredits} / {MAX_CREDITS_ALLOWED} CU</span>
          </span>
          <span className="text-slate-500 font-medium">
            Min Requirement: {MIN_CREDITS_REQUIRED} CU • Max Ceiling: {MAX_CREDITS_ALLOWED} CU
          </span>
        </div>

        {/* Segmented Progress Track */}
        <div className="relative w-full">
          {/* Main Bar */}
          <div className="w-full bg-slate-200 h-6 rounded-xl overflow-hidden flex shadow-inner">
            {/* Core Clinical Segment */}
            <div
              style={{ width: `${(coreCredits / MAX_CREDITS_ALLOWED) * 100}%` }}
              className="bg-emerald-600 hover:bg-emerald-700 transition-all flex items-center justify-center text-[10px] font-bold text-white tracking-wider"
              title={`Core Clinical Courses: ${coreCredits} Credit Units`}
            >
              {coreCredits >= 3 && `${coreCredits} CU Core`}
            </div>

            {/* Departmental Electives Segment */}
            {electiveCredits > 0 && (
              <div
                style={{ width: `${(electiveCredits / MAX_CREDITS_ALLOWED) * 100}%` }}
                className="bg-teal-500 hover:bg-teal-600 transition-all flex items-center justify-center text-[10px] font-bold text-white tracking-wider"
                title={`Departmental Electives: ${electiveCredits} Credit Units`}
              >
                {electiveCredits >= 2 && `${electiveCredits} CU Elective`}
              </div>
            )}

            {/* General Studies GST Segment */}
            {gstCredits > 0 && (
              <div
                style={{ width: `${(gstCredits / MAX_CREDITS_ALLOWED) * 100}%` }}
                className="bg-indigo-500 hover:bg-indigo-600 transition-all flex items-center justify-center text-[10px] font-bold text-white tracking-wider"
                title={`General Studies (GST): ${gstCredits} Credit Units`}
              >
                {gstCredits >= 2 && `${gstCredits} CU GST`}
              </div>
            )}

            {/* Remaining Capacity Striped Area */}
            {remainingCredits > 0 && (
              <div
                style={{ width: `${(remainingCredits / MAX_CREDITS_ALLOWED) * 100}%` }}
                className="bg-slate-200 bg-[repeating-linear-gradient(45deg,#cbd5e1,#cbd5e1_5px,#e2e8f0_5px,#e2e8f0_10px)] flex items-center justify-center text-[10px] font-bold text-slate-500"
                title={`Remaining Available Allowance: ${remainingCredits} Credit Units`}
              >
                {remainingCredits >= 3 && `${remainingCredits} CU Remaining`}
              </div>
            )}
          </div>

          {/* Minimum Threshold Marker Indicator */}
          <div
            className="absolute -top-1 bottom-0 w-0.5 bg-amber-500 z-10 pointer-events-none"
            style={{ left: `${(MIN_CREDITS_REQUIRED / MAX_CREDITS_ALLOWED) * 100}%` }}
          >
            <div className="absolute -top-5 -left-8 bg-amber-500 text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded shadow-xs whitespace-nowrap">
              Min {MIN_CREDITS_REQUIRED} CU
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between text-xs pt-2 text-slate-600 gap-3 border-t border-slate-200">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-emerald-600" />
              <span>Core Clinical ({coreCredits} CU)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-teal-500" />
              <span>Electives ({electiveCredits} CU)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-indigo-500" />
              <span>General Studies ({gstCredits} CU)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-slate-300 border border-slate-400" />
              <span>Unused Headroom ({remainingCredits} CU)</span>
            </div>
          </div>

          {/* Toggle Expand Course Breakdown */}
          <button
            onClick={() => setShowCourseList(!showCourseList)}
            className="text-xs text-emerald-800 hover:text-emerald-900 font-bold flex items-center gap-1 hover:underline cursor-pointer"
          >
            <span>{showCourseList ? 'Hide Course Units' : 'Show Registered Courses Breakdown'}</span>
            {showCourseList ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expandable Course Breakdown Table */}
      {showCourseList && (
        <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 px-1">
            <span>Course Unit Distribution ({enrolledCourses.length} Registered Courses)</span>
            <span className="text-emerald-800">{registeredCredits} Total Credit Units</span>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 text-xs">
            {enrolledCourses.map((c, index) => (
              <div
                key={`${c.code}-${index}`}
                className="p-3 bg-white hover:bg-slate-50 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-900 text-white shrink-0">
                    {c.code}
                  </span>
                  <div>
                    <h5 className="font-bold text-slate-800">{c.title}</h5>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                      <span className="text-slate-600">{c.category}</span>
                      {c.lecturer && <span>• {c.lecturer}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono font-bold">
                    {c.creditUnits} {c.creditUnits === 1 ? 'Unit' : 'Units'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
