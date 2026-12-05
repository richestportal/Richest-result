import React, { useState, useMemo } from 'react';
import {
  Calculator,
  TrendingUp,
  TrendingDown,
  Award,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  Zap,
  Info
} from 'lucide-react';
import { Student } from '../../types';

interface GpaProjectionCalculatorProps {
  student: Student;
  currentCGPA: number;
  currentGPA: number;
  portalData?: any;
}

interface ModuleGradeProjection {
  code: string;
  title: string;
  creditUnits: number;
  projectedGrade: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  lecturer?: string;
}

const GRADE_POINTS: Record<'A' | 'B' | 'C' | 'D' | 'E' | 'F', number> = {
  A: 5,
  B: 4,
  C: 3,
  D: 2,
  E: 1,
  F: 0
};

const INITIAL_MODULES: ModuleGradeProjection[] = [
  { code: 'NUR 213', title: 'Medical-Surgical Nursing I (Adult Health)', creditUnits: 4, projectedGrade: 'A', lecturer: 'Prof. Ibrahim Bello Danbatta' },
  { code: 'PCO 215', title: 'Clinical Pharmacology for Health Sciences', creditUnits: 3, projectedGrade: 'A', lecturer: 'Pharm. Aisha Kabir' },
  { code: 'MLS 217', title: 'Diagnostic Hematology & Blood Transfusion Practicum', creditUnits: 3, projectedGrade: 'A', lecturer: 'Dr. Usman Farouk' },
  { code: 'CHE 219', title: 'Community Epidemiology & Primary Health Care', creditUnits: 3, projectedGrade: 'B', lecturer: 'Matron Fatima Garba' },
  { code: 'EPI 211', title: 'Biostatistics & Health Research Methods', creditUnits: 3, projectedGrade: 'A', lecturer: 'Dr. Kabir Sani' },
  { code: 'GNS 201', title: 'Peace Studies & Conflict Resolution in Nigeria', creditUnits: 2, projectedGrade: 'A', lecturer: 'Ustaz Mustapha Aliyu' },
  { code: 'CLN 201', title: 'Hospital Clinical Rotation Practicum (AKTH)', creditUnits: 1, projectedGrade: 'A', lecturer: 'Directorate of Clinicals' }
];

export const GpaProjectionCalculator: React.FC<GpaProjectionCalculatorProps> = ({
  student,
  currentCGPA,
  currentGPA,
  portalData
}) => {
  // Baseline historical numbers before this semester
  // Assume completed semesters total 38 credit units with 175 quality points
  const priorCompletedUnits = 38;
  const priorQualityPoints = 175; // 175 / 38 = 4.605 baseline

  const [modules, setModules] = useState<ModuleGradeProjection[]>(INITIAL_MODULES);

  // Calculate current projected semester metrics
  const semesterCalculations = useMemo(() => {
    const totalUnits = modules.reduce((sum, m) => sum + m.creditUnits, 0);
    const totalQualityPoints = modules.reduce(
      (sum, m) => sum + m.creditUnits * GRADE_POINTS[m.projectedGrade],
      0
    );
    const projectedSemesterGPA = totalUnits > 0 ? totalQualityPoints / totalUnits : 0;

    // Combined cumulative calculation
    const combinedUnits = priorCompletedUnits + totalUnits;
    const combinedQualityPoints = priorQualityPoints + totalQualityPoints;
    const projectedCGPA = combinedUnits > 0 ? combinedQualityPoints / combinedUnits : 0;

    const delta = projectedCGPA - currentCGPA;

    return {
      totalUnits,
      totalQualityPoints,
      projectedSemesterGPA,
      projectedCGPA,
      delta
    };
  }, [modules, currentCGPA]);

  const handleGradeChange = (code: string, grade: 'A' | 'B' | 'C' | 'D' | 'E' | 'F') => {
    setModules(prev =>
      prev.map(m => (m.code === code ? { ...m, projectedGrade: grade } : m))
    );
  };

  // Preset Handlers
  const applyPreset = (type: 'straightA' | 'distinction' | 'conservative' | 'reset') => {
    if (type === 'straightA') {
      setModules(prev => prev.map(m => ({ ...m, projectedGrade: 'A' })));
    } else if (type === 'distinction') {
      setModules(prev =>
        prev.map((m, idx) => ({
          ...m,
          projectedGrade: idx % 3 === 0 ? 'B' : 'A'
        }))
      );
    } else if (type === 'conservative') {
      setModules(prev => prev.map(m => ({ ...m, projectedGrade: 'B' })));
    } else {
      setModules(INITIAL_MODULES);
    }
  };

  const getAcademicStanding = (cgpa: number) => {
    if (cgpa >= 4.5) return { label: 'Distinction (First Class Equivalent)', color: 'text-emerald-700 bg-emerald-50 border-emerald-300' };
    if (cgpa >= 3.5) return { label: 'Upper Credit (Second Class Upper)', color: 'text-teal-700 bg-teal-50 border-teal-300' };
    if (cgpa >= 2.5) return { label: 'Lower Credit (Second Class Lower)', color: 'text-blue-700 bg-blue-50 border-blue-300' };
    if (cgpa >= 2.0) return { label: 'Pass Degree', color: 'text-amber-800 bg-amber-50 border-amber-300' };
    return { label: 'Academic Warning / Probation', color: 'text-rose-700 bg-rose-50 border-rose-300' };
  };

  const projectedStanding = getAcademicStanding(semesterCalculations.projectedCGPA);

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-800">
              <Calculator className="w-4 h-4" />
            </span>
            <h3 className="text-base sm:text-lg font-black text-slate-900">
              GPA & End-of-Semester CGPA Projection Calculator
            </h3>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              5.00 Scale Modeling
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Input projected letter grades for your registered modules to simulate semester GPA and forecast your cumulative graduation standing.
          </p>
        </div>

        {/* Quick Presets Bar */}
        <div className="flex flex-wrap items-center gap-1.5 shrink-0 text-xs">
          <button
            onClick={() => applyPreset('straightA')}
            className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold border border-emerald-200 transition-colors cursor-pointer"
            title="Set all grades to A (5.00)"
          >
            Straight As
          </button>
          <button
            onClick={() => applyPreset('distinction')}
            className="px-2.5 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold border border-teal-200 transition-colors cursor-pointer"
            title="Mix of A and B grades"
          >
            Target Distinction
          </button>
          <button
            onClick={() => applyPreset('conservative')}
            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors cursor-pointer"
            title="All B grades"
          >
            All Bs
          </button>
          <button
            onClick={() => applyPreset('reset')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Reset to default projections"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Projection Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Baseline CGPA */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Current Baseline CGPA
            </span>
            <span className="text-[10px] font-mono text-slate-500">Pre-Semester</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-slate-800">
              {currentCGPA.toFixed(2)}
            </span>
            <span className="text-xs text-slate-500 font-bold">/ 5.00</span>
          </div>
          <p className="text-[11px] text-slate-500">
            Based on {priorCompletedUnits} previously earned credit units and {priorQualityPoints} quality points.
          </p>
        </div>

        {/* Projected Semester GPA */}
        <div className="bg-teal-50/60 p-4 rounded-xl border border-teal-200 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-teal-600" />
              Projected Semester GPA
            </span>
            <span className="text-[10px] font-mono font-bold text-teal-700">
              {semesterCalculations.totalUnits} CU Total
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-teal-900">
              {semesterCalculations.projectedSemesterGPA.toFixed(2)}
            </span>
            <span className="text-xs text-teal-700 font-bold">/ 5.00</span>
          </div>
          <p className="text-[11px] text-teal-800">
            Yielding {semesterCalculations.totalQualityPoints} Quality Points across {modules.length} registered modules.
          </p>
        </div>

        {/* Forecasted Cumulative CGPA */}
        <div className="bg-emerald-50/80 p-4 rounded-xl border border-emerald-300 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-emerald-600" />
              Forecasted End CGPA
            </span>
            <span className={`inline-flex items-center gap-0.5 text-xs font-bold px-2 py-0.5 rounded-full ${
              semesterCalculations.delta >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
            }`}>
              {semesterCalculations.delta >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {semesterCalculations.delta >= 0 ? '+' : ''}{semesterCalculations.delta.toFixed(2)}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-emerald-950">
              {semesterCalculations.projectedCGPA.toFixed(2)}
            </span>
            <span className="text-xs text-emerald-800 font-bold">/ 5.00</span>
          </div>
          <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded border mt-1 ${projectedStanding.color}`}>
            {projectedStanding.label}
          </span>
        </div>
      </div>

      {/* Modules Table with Interactive Grade Selectors */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
          <span>Current Registered Modules & Target Grade Input</span>
          <span className="text-[11px] text-slate-500 font-normal">
            A = 5 pts (70%+) • B = 4 pts (60-69%) • C = 3 pts (50-59%) • D = 2 pts (45-49%)
          </span>
        </div>

        <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
          {modules.map(mod => {
            const currentPoints = GRADE_POINTS[mod.projectedGrade];
            const qp = mod.creditUnits * currentPoints;
            const isHighWeight = mod.creditUnits >= 4;

            return (
              <div
                key={mod.code}
                className="p-3.5 bg-white hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
              >
                {/* Module Info */}
                <div className="space-y-0.5 max-w-md">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-900 text-white">
                      {mod.code}
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {mod.creditUnits} CU
                    </span>
                    {isHighWeight && (
                      <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 flex items-center gap-0.5">
                        <Zap className="w-3 h-3 text-amber-600" /> High CGPA Impact
                      </span>
                    )}
                  </div>
                  <h5 className="font-bold text-xs text-slate-800">{mod.title}</h5>
                  {mod.lecturer && (
                    <span className="text-[11px] text-slate-400 block">{mod.lecturer}</span>
                  )}
                </div>

                {/* Grade Selector & Quality Points Output */}
                <div className="flex items-center gap-3 shrink-0">
                  {/* Grade Radio / Buttons */}
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                    {(['A', 'B', 'C', 'D', 'E', 'F'] as const).map(grade => {
                      const isSelected = mod.projectedGrade === grade;
                      return (
                        <button
                          key={grade}
                          type="button"
                          onClick={() => handleGradeChange(mod.code, grade)}
                          className={`w-7 h-7 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                            isSelected
                              ? grade === 'A'
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : grade === 'B'
                                ? 'bg-teal-600 text-white shadow-xs'
                                : grade === 'C'
                                ? 'bg-blue-600 text-white shadow-xs'
                                : 'bg-rose-600 text-white shadow-xs'
                              : 'text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {grade}
                        </button>
                      );
                    })}
                  </div>

                  {/* Quality Points Badge */}
                  <div className="text-right min-w-[70px]">
                    <span className="text-[10px] text-slate-400 block font-bold uppercase">QP Earned</span>
                    <span className="font-mono font-black text-xs text-slate-800">
                      {qp} Pts
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Advisory Note */}
      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Advisor Note:</strong> Courses with 4 Credit Units (such as <span className="font-mono font-bold text-slate-800">NUR 213</span>) exert twice the statistical weight on your semester GPA compared to 2-credit General Studies. Securing an 'A' in high-credit clinical courses guarantees retention of your <strong className="text-emerald-800">Distinction / First Class standing</strong>.
        </p>
      </div>
    </div>
  );
};
