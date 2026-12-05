import React, { useState, useMemo } from 'react';
import {
  Compass,
  GraduationCap,
  Sparkles,
  MoveRight,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Info,
  Layers,
  ArrowRight,
  RotateCcw,
  CheckSquare,
  BookOpen,
  HelpCircle,
  Share2
} from 'lucide-react';
import { Student } from '../../types';

export interface ElectiveCourse {
  id: string;
  code: string;
  title: string;
  creditUnits: number;
  prerequisite?: string;
  category: 'Critical Care' | 'Public Health' | 'Diagnostics' | 'Digital Health' | 'Leadership';
  clinicalHours: number;
  description: string;
}

interface SemesterPlan {
  id: string;
  name: string;
  academicYear: string;
  level: string;
  targetCoreCredits: number;
  maxCredits: number;
  courses: ElectiveCourse[];
}

interface AcademicAdvisorGraduationPlannerProps {
  student: Student;
  portalData?: any;
}

const INITIAL_ELECTIVES_POOL: ElectiveCourse[] = [
  {
    id: 'el-pcc301',
    code: 'PCC 301',
    title: 'Pediatric Critical Care & Neonatal Resuscitation',
    creditUnits: 3,
    prerequisite: 'NUR 213',
    category: 'Critical Care',
    clinicalHours: 60,
    description: 'Advanced neonatal airway management, incubator care, and pediatric trauma protocols.'
  },
  {
    id: 'el-txc303',
    code: 'TXC 303',
    title: 'Clinical Toxicology & Occupational Poisoning',
    creditUnits: 3,
    prerequisite: 'PCO 215',
    category: 'Diagnostics',
    clinicalHours: 45,
    description: 'Heavy metal toxicity, organophosphate poisoning, and emergency venom antivenom administration.'
  },
  {
    id: 'el-dgh305',
    code: 'DGH 305',
    title: 'Digital Health, EHR & Telemedicine Systems',
    creditUnits: 2,
    category: 'Digital Health',
    clinicalHours: 30,
    description: 'Hospital information architectures, DHIS2 reporting, and remote clinical consultation in rural Kano.'
  },
  {
    id: 'el-epi307',
    code: 'EPI 307',
    title: 'Advanced Outbreak Investigation & Molecular Surveillance',
    creditUnits: 3,
    prerequisite: 'CHE 219',
    category: 'Public Health',
    clinicalHours: 50,
    description: 'Contact tracing, genomic sequencing pipelines, and WHO epidemic response frameworks.'
  },
  {
    id: 'el-onc401',
    code: 'ONC 401',
    title: 'Oncology Nursing, Chemotherapy Safety & Palliative Care',
    creditUnits: 3,
    prerequisite: 'PCO 215',
    category: 'Critical Care',
    clinicalHours: 60,
    description: 'Cytotoxic drug reconstitution safety, pain management ladders, and end-of-life counseling.'
  },
  {
    id: 'el-hlm403',
    code: 'HLM 403',
    title: 'Health Systems Leadership & Hospital Operations',
    creditUnits: 2,
    category: 'Leadership',
    clinicalHours: 20,
    description: 'Ward administration, budget formulation, clinical audit, and NMCN quality assurance metrics.'
  },
  {
    id: 'el-rph405',
    code: 'RPH 405',
    title: 'Reproductive Endocrinology & Adolescent Health Care',
    creditUnits: 3,
    category: 'Public Health',
    clinicalHours: 45,
    description: 'Contraceptive technologies, maternal morbidity audit, and youth-friendly primary care centers.'
  }
];

const INITIAL_SEMESTER_PLANS: SemesterPlan[] = [
  {
    id: 'sem-200-rain',
    name: 'Year 2 — Rain Semester',
    academicYear: '2025/2026',
    level: '200 Level',
    targetCoreCredits: 16,
    maxCredits: 24,
    courses: []
  },
  {
    id: 'sem-300-harm',
    name: 'Year 3 — Harmattan Semester',
    academicYear: '2026/2027',
    level: '300 Level',
    targetCoreCredits: 17,
    maxCredits: 24,
    courses: []
  },
  {
    id: 'sem-300-rain',
    name: 'Year 3 — Rain Semester',
    academicYear: '2026/2027',
    level: '300 Level',
    targetCoreCredits: 15,
    maxCredits: 24,
    courses: []
  },
  {
    id: 'sem-400-grad',
    name: 'Year 4 — Professional Residency & Final Project',
    academicYear: '2027/2028',
    level: '400 Level',
    targetCoreCredits: 18,
    maxCredits: 24,
    courses: []
  }
];

export const AcademicAdvisorGraduationPlanner: React.FC<AcademicAdvisorGraduationPlannerProps> = ({
  student,
  portalData
}) => {
  const [availableElectives, setAvailableElectives] = useState<ElectiveCourse[]>(INITIAL_ELECTIVES_POOL);
  const [semesterPlans, setSemesterPlans] = useState<SemesterPlan[]>(INITIAL_SEMESTER_PLANS);
  const [draggedCourse, setDraggedCourse] = useState<ElectiveCourse | null>(null);
  const [dragSourceSemesterId, setDragSourceSemesterId] = useState<string | null>(null); // null = pool
  const [dragOverTarget, setDragOverTarget] = useState<string | null>(null);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  const REQUIRED_ELECTIVE_CREDITS = 9;

  // Compute total planned elective credits across all semesters
  const totalPlannedElectiveCredits = useMemo(() => {
    return semesterPlans.reduce(
      (sum, sem) => sum + sem.courses.reduce((s, c) => s + c.creditUnits, 0),
      0
    );
  }, [semesterPlans]);

  const progressPercent = Math.min(
    100,
    Math.round((totalPlannedElectiveCredits / REQUIRED_ELECTIVE_CREDITS) * 100)
  );

  // Drag & drop handlers
  const handleDragStartCourse = (course: ElectiveCourse, sourceSemesterId: string | null) => {
    setDraggedCourse(course);
    setDragSourceSemesterId(sourceSemesterId);
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    setDragOverTarget(targetId);
  };

  const handleDragLeave = () => {
    setDragOverTarget(null);
  };

  const handleDropOnSemester = (e: React.DragEvent, targetSemesterId: string) => {
    e.preventDefault();
    setDragOverTarget(null);

    if (!draggedCourse) return;

    // Check if target semester would exceed credit limit
    const targetSem = semesterPlans.find(s => s.id === targetSemesterId);
    if (!targetSem) return;

    const currentElectiveCreditsInTarget = targetSem.courses.reduce((s, c) => s + c.creditUnits, 0);
    const projectedTotal = targetSem.targetCoreCredits + currentElectiveCreditsInTarget + (dragSourceSemesterId === targetSemesterId ? 0 : draggedCourse.creditUnits);

    if (projectedTotal > targetSem.maxCredits) {
      alert(`Cannot add course: Total semester load would reach ${projectedTotal} CU, exceeding the college regulatory maximum of ${targetSem.maxCredits} CU.`);
      return;
    }

    // Remove from source
    if (dragSourceSemesterId === null) {
      // From available pool
      setAvailableElectives(prev => prev.filter(c => c.id !== draggedCourse.id));
    } else {
      // From another semester
      setSemesterPlans(prev =>
        prev.map(sem =>
          sem.id === dragSourceSemesterId
            ? { ...sem, courses: sem.courses.filter(c => c.id !== draggedCourse.id) }
            : sem
        )
      );
    }

    // Add to target semester (if not already there)
    setSemesterPlans(prev =>
      prev.map(sem =>
        sem.id === targetSemesterId
          ? {
              ...sem,
              courses: sem.courses.some(c => c.id === draggedCourse.id)
                ? sem.courses
                : [...sem.courses, draggedCourse]
            }
          : sem
      )
    );

    setDraggedCourse(null);
    setDragSourceSemesterId(null);
  };

  const handleDropOnPool = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverTarget(null);

    if (!draggedCourse || dragSourceSemesterId === null) return;

    // Remove from source semester
    setSemesterPlans(prev =>
      prev.map(sem =>
        sem.id === dragSourceSemesterId
          ? { ...sem, courses: sem.courses.filter(c => c.id !== draggedCourse.id) }
          : sem
      )
    );

    // Return to available electives pool
    setAvailableElectives(prev => [...prev, draggedCourse]);
    setDraggedCourse(null);
    setDragSourceSemesterId(null);
  };

  // Quick move via dropdown / button for accessible touch support
  const handleMoveCourse = (course: ElectiveCourse, fromSemesterId: string | null, toSemesterId: string | 'pool') => {
    if (toSemesterId === 'pool') {
      if (fromSemesterId !== null) {
        setSemesterPlans(prev =>
          prev.map(sem =>
            sem.id === fromSemesterId
              ? { ...sem, courses: sem.courses.filter(c => c.id !== course.id) }
              : sem
          )
        );
        setAvailableElectives(prev => [...prev, course]);
      }
      return;
    }

    const targetSem = semesterPlans.find(s => s.id === toSemesterId);
    if (!targetSem) return;

    const currentElectives = targetSem.courses.reduce((s, c) => s + c.creditUnits, 0);
    if (targetSem.targetCoreCredits + currentElectives + course.creditUnits > targetSem.maxCredits) {
      alert(`Semester credit overload: Maximum allowed is ${targetSem.maxCredits} CU.`);
      return;
    }

    // Remove from source
    if (fromSemesterId === null) {
      setAvailableElectives(prev => prev.filter(c => c.id !== course.id));
    } else {
      setSemesterPlans(prev =>
        prev.map(sem =>
          sem.id === fromSemesterId
            ? { ...sem, courses: sem.courses.filter(c => c.id !== course.id) }
            : sem
        )
      );
    }

    // Add to target
    setSemesterPlans(prev =>
      prev.map(sem =>
        sem.id === toSemesterId
          ? { ...sem, courses: [...sem.courses, course] }
          : sem
      )
    );
  };

  const handleResetPlanner = () => {
    setAvailableElectives(INITIAL_ELECTIVES_POOL);
    setSemesterPlans(INITIAL_SEMESTER_PLANS);
    setSaveToast('Planner restored to initial state.');
    setTimeout(() => setSaveToast(null), 3000);
  };

  const handleAutoRecommend = () => {
    // Balanced distribution
    const pool = [...INITIAL_ELECTIVES_POOL];
    const sem1 = pool.slice(0, 1); // PCC 301 (3 CU)
    const sem2 = pool.slice(1, 2); // TXC 303 (3 CU)
    const sem3 = pool.slice(2, 4); // DGH 305 (2 CU) + EPI 307 (3 CU)
    const remaining = pool.slice(4);

    setSemesterPlans([
      { ...INITIAL_SEMESTER_PLANS[0], courses: sem1 },
      { ...INITIAL_SEMESTER_PLANS[1], courses: sem2 },
      { ...INITIAL_SEMESTER_PLANS[2], courses: sem3 },
      { ...INITIAL_SEMESTER_PLANS[3], courses: [] }
    ]);
    setAvailableElectives(remaining);

    setSaveToast('Auto-allocated recommended high-impact clinical track path.');
    setTimeout(() => setSaveToast(null), 4000);
  };

  const handleSavePlan = () => {
    setSaveToast('Graduation roadmap successfully registered with College Academic Advisory Board.');
    setTimeout(() => setSaveToast(null), 4000);
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-800">
              <Compass className="w-4 h-4" />
            </span>
            <h3 className="text-base sm:text-lg font-black text-slate-900">
              Interactive Academic Advisor & Graduation Path Mapper
            </h3>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              Drag & Drop Pathway
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Drag electives into upcoming semesters to simulate total credit loads, satisfy clinical specialization prerequisites, and plan your graduation.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
          <button
            onClick={handleAutoRecommend}
            className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold border border-teal-200 flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Auto-distribute electives across semesters based on curriculum guidelines"
          >
            <Sparkles className="w-3.5 h-3.5 text-teal-600" />
            <span>Auto-Recommend Track</span>
          </button>

          <button
            onClick={handleSavePlan}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Confirm Pathway</span>
          </button>

          <button
            onClick={handleResetPlanner}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Reset graduation path planner"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Save Notification Toast */}
      {saveToast && (
        <div className="bg-emerald-900 text-white px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-lg animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* Progress & Graduation Requirement Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Planned Elective Credits Card */}
        <div className="bg-emerald-50/70 p-4 rounded-xl border border-emerald-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-emerald-700" />
              Graduation Requirement
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              {progressPercent}% Mapped
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-emerald-950">
              {totalPlannedElectiveCredits}
            </span>
            <span className="text-xs text-emerald-800 font-bold">/ {REQUIRED_ELECTIVE_CREDITS} Elective CU</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-emerald-200/60 h-2 rounded-full overflow-hidden">
            <div
              className="bg-emerald-600 h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-[11px] text-emerald-800">
            {totalPlannedElectiveCredits >= REQUIRED_ELECTIVE_CREDITS
              ? '✓ Full elective requirement fulfilled for graduation clearance.'
              : `Map ${REQUIRED_ELECTIVE_CREDITS - totalPlannedElectiveCredits} more credit units to complete your elective quota.`}
          </p>
        </div>

        {/* Advisor Recommendation Status */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            Advisor Track Focus
          </span>
          <h4 className="text-sm font-black text-slate-900">
            {totalPlannedElectiveCredits >= 6 ? 'Clinical Acute Care & Public Health' : 'General Nursing Track'}
          </h4>
          <p className="text-[11px] text-slate-600 leading-relaxed pt-1">
            Recommended Faculty Preceptor: <strong className="text-slate-800">Dr. Kabir Sani</strong> (Director of Academic Advisory & Clinical Rotations).
          </p>
        </div>

        {/* Drag & Drop Instructions */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1 text-xs text-slate-600">
          <span className="font-bold text-slate-800 flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5 text-emerald-600" /> How To Use Planner
          </span>
          <p className="text-[11px] leading-relaxed">
            Drag any elective card from the <strong>Available Electives Pool</strong> and drop it into a target semester box. You can also use the inline action buttons to move or remove courses.
          </p>
        </div>
      </div>

      {/* Main Grid: Available Pool (Left) & Future Semesters (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Available Electives Catalog Pool */}
        <div
          onDragOver={e => handleDragOver(e, 'pool')}
          onDragLeave={handleDragLeave}
          onDrop={handleDropOnPool}
          className={`lg:col-span-4 p-4 rounded-xl border transition-all ${
            dragOverTarget === 'pool'
              ? 'border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-400/20'
              : 'border-slate-200 bg-slate-50/60'
          } space-y-3 flex flex-col`}
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
                Available Electives Pool ({availableElectives.length})
              </h4>
              <span className="text-[10px] text-slate-500">Drag from here into semester slots</span>
            </div>
            <span className="text-[10px] font-mono font-bold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
              Pool
            </span>
          </div>

          {availableElectives.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400 space-y-1">
              <CheckSquare className="w-8 h-8 text-emerald-500 mx-auto" />
              <p className="font-bold text-slate-700">All available electives allocated!</p>
              <p className="text-[10px]">Drag courses back here to return them to the pool.</p>
            </div>
          ) : (
            <div className="space-y-2.5 overflow-y-auto max-h-[520px] pr-1">
              {availableElectives.map(course => (
                <div
                  key={course.id}
                  draggable
                  onDragStart={() => handleDragStartCourse(course, null)}
                  className="bg-white p-3 rounded-xl border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all cursor-grab active:cursor-grabbing space-y-2 group select-none"
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-900 text-white">
                      {course.code}
                    </span>
                    <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {course.creditUnits} CU
                    </span>
                  </div>

                  <div>
                    <h5 className="font-bold text-xs text-slate-800 group-hover:text-emerald-800 leading-snug">
                      {course.title}
                    </h5>
                    <p className="text-[10px] text-slate-500 line-clamp-2 mt-0.5">
                      {course.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[10px] pt-1.5 border-t border-slate-100 text-slate-500">
                    <span>Focus: <strong className="text-slate-700">{course.category}</strong></span>
                    {course.prerequisite && (
                      <span className="text-amber-800 bg-amber-50 px-1 py-0.2 rounded font-mono">
                        Req: {course.prerequisite}
                      </span>
                    )}
                  </div>

                  {/* Accessible Move Select for Non-Drag Users */}
                  <div className="pt-1 flex items-center justify-between gap-1 text-[10px]">
                    <span className="text-slate-400 font-medium">Quick Slot:</span>
                    <div className="flex items-center gap-1">
                      {semesterPlans.map(s => (
                        <button
                          key={s.id}
                          onClick={() => handleMoveCourse(course, null, s.id)}
                          className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-emerald-100 hover:text-emerald-800 text-slate-600 font-bold transition-colors cursor-pointer"
                          title={`Slot into ${s.name}`}
                        >
                          {s.level.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Future Semesters Drop Targets */}
        <div className="lg:col-span-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {semesterPlans.map(sem => {
              const electiveCreditsInSem = sem.courses.reduce((s, c) => s + c.creditUnits, 0);
              const totalSemesterCredits = sem.targetCoreCredits + electiveCreditsInSem;
              const isOverload = totalSemesterCredits > sem.maxCredits;
              const isDropActive = dragOverTarget === sem.id;

              return (
                <div
                  key={sem.id}
                  onDragOver={e => handleDragOver(e, sem.id)}
                  onDragLeave={handleDragLeave}
                  onDrop={e => handleDropOnSemester(e, sem.id)}
                  className={`p-4 rounded-xl border transition-all flex flex-col justify-between min-h-[260px] ${
                    isDropActive
                      ? 'border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/20'
                      : isOverload
                      ? 'border-rose-300 bg-rose-50/30'
                      : 'border-slate-200 bg-slate-50/40 hover:border-slate-300'
                  }`}
                >
                  {/* Semester Slot Header */}
                  <div className="space-y-2 border-b border-slate-200/80 pb-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-800">
                        {sem.name}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {sem.academicYear}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-400 block font-bold uppercase">Total Semester Load</span>
                        <span className={`font-mono font-black ${isOverload ? 'text-rose-600' : 'text-slate-900'}`}>
                          {totalSemesterCredits} / {sem.maxCredits} CU
                        </span>
                      </div>

                      <div className="text-right space-y-0.5">
                        <span className="text-[10px] text-slate-400 block font-bold uppercase">Core vs Elective</span>
                        <span className="font-mono text-[11px] text-slate-600">
                          {sem.targetCoreCredits} Core + <strong className="text-emerald-800">{electiveCreditsInSem} Elec</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Planned Courses List inside this semester */}
                  <div className="py-2 space-y-2 flex-1">
                    {sem.courses.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center py-6 text-center border border-dashed border-slate-200 rounded-lg text-slate-400 text-xs">
                        <Plus className="w-5 h-5 text-slate-300 mb-1" />
                        <span>Drop elective course here</span>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {sem.courses.map(course => (
                          <div
                            key={course.id}
                            draggable
                            onDragStart={() => handleDragStartCourse(course, sem.id)}
                            className="bg-white p-2.5 rounded-lg border border-slate-200 hover:border-emerald-400 shadow-2xs flex items-center justify-between gap-2 cursor-grab select-none"
                          >
                            <div className="space-y-0.5 truncate">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono font-bold text-[10px] px-1.5 py-0.2 rounded bg-slate-900 text-white">
                                  {course.code}
                                </span>
                                <span className="font-mono text-[10px] font-bold text-emerald-800">
                                  {course.creditUnits} CU
                                </span>
                              </div>
                              <p className="font-bold text-[11px] text-slate-800 truncate">
                                {course.title}
                              </p>
                            </div>

                            <button
                              onClick={() => handleMoveCourse(course, sem.id, 'pool')}
                              className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                              title="Remove from semester and return to pool"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Semester Status Indicator */}
                  <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">{sem.courses.length} Planned Elective{sem.courses.length === 1 ? '' : 's'}</span>
                    {isOverload ? (
                      <span className="font-bold text-rose-600 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Overload
                      </span>
                    ) : (
                      <span className="font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Load Valid
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
