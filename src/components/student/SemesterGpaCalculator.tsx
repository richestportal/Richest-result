import React, { useState } from 'react';
import { Calculator, Plus, Trash2, RotateCcw, TrendingUp, Award, HelpCircle, CheckCircle2, AlertTriangle, ArrowUpRight, Sparkles } from 'lucide-react';
import { Student } from '../../types';

interface SemesterGpaCalculatorProps {
  student: Student;
}

interface CourseRow {
  id: string;
  courseCode: string;
  courseTitle: string;
  creditUnits: number;
  grade: string; // 'A' | 'B' | 'C' | 'D' | 'E' | 'F'
}

const GRADE_POINTS: Record<string, number> = {
  'A': 5.0,
  'B': 4.0,
  'C': 3.0,
  'D': 2.0,
  'E': 1.0,
  'F': 0.0
};

export const SemesterGpaCalculator: React.FC<SemesterGpaCalculatorProps> = ({ student }) => {
  // Initial courses pre-populated from current registered modules or typical 200L/300L courses
  const [courses, setCourses] = useState<CourseRow[]>([
    { id: '1', courseCode: 'NUR 201', courseTitle: 'Medical-Surgical Nursing Practicum II', creditUnits: 4, grade: 'A' },
    { id: '2', courseCode: 'PHA 202', courseTitle: 'Clinical Pharmacology & Therapeutics', creditUnits: 3, grade: 'B' },
    { id: '3', courseCode: 'CLI 205', courseTitle: 'Hospital Bedside & Ward Postings', creditUnits: 3, grade: 'A' },
    { id: '4', courseCode: 'ANA 202', courseTitle: 'Applied Anatomy & Embryology', creditUnits: 3, grade: 'A' },
    { id: '5', courseCode: 'MIC 201', courseTitle: 'Diagnostic Medical Microbiology', creditUnits: 3, grade: 'B' },
    { id: '6', courseCode: 'GST 201', courseTitle: 'Health Ethics & Professionalism', creditUnits: 2, grade: 'A' },
  ]);

  // Target GPA simulator state
  const [targetCgpa, setTargetCgpa] = useState<number>(4.80);
  const [previousEarnedCredits, setPreviousEarnedCredits] = useState<number>((student as any).totalCreditsEarned || 42);
  const [previousCgpa, setPreviousCgpa] = useState<number>(student.cgpa || 4.75);

  // Calculations
  const totalSemesterCredits = courses.reduce((acc, c) => acc + (Number(c.creditUnits) || 0), 0);
  const totalSemesterQualityPoints = courses.reduce((acc, c) => {
    const gp = GRADE_POINTS[c.grade] ?? 0;
    return acc + (gp * (Number(c.creditUnits) || 0));
  }, 0);

  const predictedSemesterGpa = totalSemesterCredits > 0
    ? totalSemesterQualityPoints / totalSemesterCredits
    : 0;

  // New Combined CGPA
  const totalCumulativeCredits = previousEarnedCredits + totalSemesterCredits;
  const previousQualityPoints = previousEarnedCredits * previousCgpa;
  const newCumulativeQualityPoints = previousQualityPoints + totalSemesterQualityPoints;
  const predictedCumulativeGpa = totalCumulativeCredits > 0
    ? newCumulativeQualityPoints / totalCumulativeCredits
    : previousCgpa;

  // Required GPA calculation for target
  const requiredQualityPoints = (targetCgpa * totalCumulativeCredits) - previousQualityPoints;
  const requiredSemesterGpa = totalSemesterCredits > 0 ? requiredQualityPoints / totalSemesterCredits : 0;

  const handleAddCourse = () => {
    const newCourse: CourseRow = {
      id: `course-${Date.now()}`,
      courseCode: `COURSE ${courses.length + 1}`,
      courseTitle: 'Elective / Core Course',
      creditUnits: 3,
      grade: 'A'
    };
    setCourses([...courses, newCourse]);
  };

  const handleRemoveCourse = (id: string) => {
    if (courses.length <= 1) return;
    setCourses(courses.filter(c => c.id !== id));
  };

  const handleUpdateCourse = (id: string, field: keyof CourseRow, value: any) => {
    setCourses(courses.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const handleResetToA = () => {
    setCourses(courses.map(c => ({ ...c, grade: 'A' })));
  };

  const getStandingLabel = (gpa: number) => {
    if (gpa >= 4.50) return { label: 'First Class / Distinction', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    if (gpa >= 3.50) return { label: 'Upper Credit / Very Good', color: 'text-blue-700 bg-blue-50 border-blue-200' };
    if (gpa >= 2.50) return { label: 'Lower Credit / Good', color: 'text-amber-700 bg-amber-50 border-amber-200' };
    if (gpa >= 2.00) return { label: 'Pass', color: 'text-orange-700 bg-orange-50 border-orange-200' };
    return { label: 'Academic Warning / Probation', color: 'text-rose-700 bg-rose-50 border-rose-200' };
  };

  const standing = getStandingLabel(predictedCumulativeGpa);

  return (
    <div id="semester-gpa-calculator" className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white border border-slate-800 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-semibold uppercase tracking-wider border border-emerald-400/30">
              <Calculator className="w-3.5 h-3.5" />
              5.00 CGPA Predictive Engine
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Semester GPA & CGPA Target Simulator
            </h2>
            <p className="text-slate-300 text-sm max-w-xl">
              Model your prospective examination grades on the official 5.00 NMCN/NBTE scale to forecast semester standing and target honors graduation.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-all-a-scenario"
              onClick={handleResetToA}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Simulate All Distinction (5.00)
            </button>
          </div>
        </div>
      </div>

      {/* Primary KPI Results Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Forecast Semester GPA
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-800 tracking-tight">
              {predictedSemesterGpa.toFixed(2)}
            </span>
            <span className="text-xs text-slate-400 font-semibold">/ 5.00</span>
          </div>
          <span className="text-[11px] text-slate-500 block">
            {totalSemesterQualityPoints.toFixed(1)} Points across {totalSemesterCredits} Units
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            New Cumulative CGPA
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {predictedCumulativeGpa.toFixed(2)}
            </span>
            <span className="text-xs text-slate-400 font-semibold">/ 5.00</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>
              {predictedCumulativeGpa >= previousCgpa ? '+' : ''}
              {(predictedCumulativeGpa - previousCgpa).toFixed(2)} vs Previous
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Forecast Classification
          </span>
          <div className="pt-1">
            <span className={`inline-block px-3 py-1 rounded-lg text-xs font-bold border ${standing.color}`}>
              {standing.label}
            </span>
          </div>
          <span className="text-[11px] text-slate-500 block pt-1">
            Total {totalCumulativeCredits} Earned Units
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Target CGPA ({targetCgpa.toFixed(2)})
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-xl font-bold ${requiredSemesterGpa <= 5.0 ? 'text-emerald-700' : 'text-rose-600'}`}>
              {requiredSemesterGpa <= 5.0 ? `${requiredSemesterGpa.toFixed(2)} Req.` : 'Exceeds 5.00 Max'}
            </span>
          </div>
          <span className="text-[11px] text-slate-500 block">
            {requiredSemesterGpa <= 5.0 ? 'Achievable this semester' : 'Adjust target across multiple sessions'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Course Rows Table (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <span>Semester Courses & Expected Grades</span>
              <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-xs font-semibold font-mono">
                {courses.length} Courses
              </span>
            </h3>
            <button
              id="btn-add-calc-course"
              onClick={handleAddCourse}
              className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Course
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="pb-3 pr-2">Code</th>
                  <th className="pb-3 px-2">Course Title</th>
                  <th className="pb-3 px-2 w-20 text-center">Units</th>
                  <th className="pb-3 px-2 w-28 text-center">Grade</th>
                  <th className="pb-3 px-2 w-20 text-center">GP</th>
                  <th className="pb-3 pl-2 w-10 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courses.map((course) => {
                  const gp = GRADE_POINTS[course.grade] ?? 0;
                  const qp = gp * course.creditUnits;
                  return (
                    <tr key={course.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 pr-2 font-mono font-bold text-slate-800">
                        <input
                          type="text"
                          value={course.courseCode}
                          onChange={(e) => handleUpdateCourse(course.id, 'courseCode', e.target.value)}
                          className="w-24 px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs font-mono font-semibold text-slate-800 focus:bg-white focus:border-emerald-600 focus:outline-hidden"
                        />
                      </td>
                      <td className="py-2.5 px-2">
                        <input
                          type="text"
                          value={course.courseTitle}
                          onChange={(e) => handleUpdateCourse(course.id, 'courseTitle', e.target.value)}
                          className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs text-slate-800 focus:bg-white focus:border-emerald-600 focus:outline-hidden truncate"
                        />
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        <select
                          value={course.creditUnits}
                          onChange={(e) => handleUpdateCourse(course.id, 'creditUnits', parseInt(e.target.value))}
                          className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs font-semibold text-slate-800 focus:bg-white focus:border-emerald-600 focus:outline-hidden"
                        >
                          <option value="1">1 Unit</option>
                          <option value="2">2 Units</option>
                          <option value="3">3 Units</option>
                          <option value="4">4 Units</option>
                          <option value="5">5 Units</option>
                          <option value="6">6 Units</option>
                        </select>
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        <select
                          value={course.grade}
                          onChange={(e) => handleUpdateCourse(course.id, 'grade', e.target.value)}
                          className={`px-2 py-1 rounded text-xs font-bold border focus:outline-hidden ${
                            course.grade === 'A' ? 'bg-emerald-50 border-emerald-300 text-emerald-800' :
                            course.grade === 'B' ? 'bg-blue-50 border-blue-300 text-blue-800' :
                            course.grade === 'C' ? 'bg-amber-50 border-amber-300 text-amber-800' :
                            course.grade === 'D' ? 'bg-orange-50 border-orange-300 text-orange-800' :
                            'bg-rose-50 border-rose-300 text-rose-800'
                          }`}
                        >
                          <option value="A">A (5.0 - Distinction)</option>
                          <option value="B">B (4.0 - Very Good)</option>
                          <option value="C">C (3.0 - Credit)</option>
                          <option value="D">D (2.0 - Pass)</option>
                          <option value="E">E (1.0 - Fair Pass)</option>
                          <option value="F">F (0.0 - Fail)</option>
                        </select>
                      </td>
                      <td className="py-2.5 px-2 text-center font-bold text-slate-700">
                        {qp.toFixed(1)}
                      </td>
                      <td className="py-2.5 pl-2 text-right">
                        <button
                          onClick={() => handleRemoveCourse(course.id)}
                          disabled={courses.length <= 1}
                          className="p-1 text-slate-400 hover:text-rose-600 transition-colors disabled:opacity-30 cursor-pointer"
                          title="Remove course"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span className="font-semibold">
              Total Units: <strong className="text-slate-900">{totalSemesterCredits}</strong>
            </span>
            <span className="font-semibold">
              Total Quality Points: <strong className="text-slate-900">{totalSemesterQualityPoints.toFixed(1)}</strong>
            </span>
          </div>
        </div>

        {/* Prior Record & Target Goal Setting (1 Col) */}
        <div className="space-y-5">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span>Prior Academic Baseline</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  Previous Cumulative CGPA
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="5.0"
                  value={previousCgpa}
                  onChange={(e) => setPreviousCgpa(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  Total Earned Credit Units Prior
                </label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  max="200"
                  value={previousEarnedCredits}
                  onChange={(e) => setPreviousEarnedCredits(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-hidden"
                />
              </div>

              <div className="pt-2">
                <label className="block text-slate-600 font-semibold mb-1">
                  Goal Graduation Target CGPA
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="3.50"
                    max="5.00"
                    step="0.05"
                    value={targetCgpa}
                    onChange={(e) => setTargetCgpa(parseFloat(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                  <span className="font-bold text-slate-900 font-mono w-12 text-right">
                    {targetCgpa.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1.5">
              <span className="font-bold text-slate-800 block">Grading Scale Reference:</span>
              <ul className="text-slate-600 space-y-1 text-[11px]">
                <li>• 70% – 100% = <strong>A (5.00 GP)</strong></li>
                <li>• 60% – 69% = <strong>B (4.00 GP)</strong></li>
                <li>• 50% – 59% = <strong>C (3.00 GP)</strong></li>
                <li>• 45% – 49% = <strong>D (2.00 GP)</strong></li>
                <li>• 0% – 39% = <strong>F (0.00 GP)</strong></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
