import React, { useState, useMemo } from 'react';
import {
  Calculator,
  CheckCircle2,
  DollarSign,
  Printer,
  Sparkles,
  ShieldCheck,
  Building2,
  BookOpen,
  Stethoscope,
  Info,
  ArrowRight,
  RefreshCw,
  FileText,
  BadgeCheck,
  CreditCard
} from 'lucide-react';

interface FeeCalculatorProps {
  onNavigate?: (view: string) => void;
  compact?: boolean;
}

interface CourseItem {
  id: string;
  code: string;
  title: string;
  units: number;
  labFee: number;
  type: 'core' | 'elective' | 'clinical';
}

const PROGRAMME_DATA = [
  {
    id: 'nursing',
    name: 'ND / HND Nursing Science',
    department: 'Department of Nursing Sciences',
    duration: '4 Years (ND/HND)',
    baseTuitionState: 180000,
    baseTuitionNonState: 220000,
    clinicalLevy: 35000,
    indexingFee: 25000, // NMCN indexing
    courses: [
      { id: 'nur101', code: 'NUR 101', title: 'Foundations of Professional Nursing Practice', units: 3, labFee: 5000, type: 'core' as const },
      { id: 'nur102', code: 'ANA 101', title: 'Human Gross Anatomy & Histology I', units: 3, labFee: 6000, type: 'core' as const },
      { id: 'nur103', code: 'PHS 101', title: 'Human Physiology & Biophysics I', units: 3, labFee: 5000, type: 'core' as const },
      { id: 'nur104', code: 'BCH 101', title: 'Medical Biochemistry & Nutrition', units: 2, labFee: 4000, type: 'core' as const },
      { id: 'nur105', code: 'NUR 103', title: 'First Aid, CPR & Emergency Life Support', units: 2, labFee: 4500, type: 'clinical' as const },
      { id: 'nur106', code: 'GNS 101', title: 'Use of English & Communication Skills', units: 2, labFee: 0, type: 'elective' as const },
      { id: 'nur107', code: 'COM 101', title: 'Introduction to Health Informatics & ICT', units: 2, labFee: 3000, type: 'elective' as const },
      { id: 'nur108', code: 'NUR 105', title: 'Fundamental Clinical Nursing Practicum (AKTH)', units: 4, labFee: 12000, type: 'clinical' as const },
    ]
  },
  {
    id: 'midwifery',
    name: 'Basic Midwifery (RM)',
    department: 'Department of Midwifery & Maternal Health',
    duration: '3 Years (Professional)',
    baseTuitionState: 170000,
    baseTuitionNonState: 210000,
    clinicalLevy: 35000,
    indexingFee: 25000,
    courses: [
      { id: 'mid101', code: 'MID 101', title: 'Foundations of Maternal & Child Midwifery', units: 3, labFee: 5000, type: 'core' as const },
      { id: 'mid102', code: 'ANA 101', title: 'Human Reproductive Anatomy & Embryology', units: 3, labFee: 6000, type: 'core' as const },
      { id: 'mid103', code: 'MID 103', title: 'Antenatal Assessment & Neonatal Care Practicum', units: 4, labFee: 10000, type: 'clinical' as const },
      { id: 'mid104', code: 'PHS 101', title: 'Human Physiology in Pregnancy', units: 3, labFee: 5000, type: 'core' as const },
      { id: 'mid105', code: 'PHA 101', title: 'Obstetric Pharmacology & Drug Administration', units: 2, labFee: 4000, type: 'core' as const },
      { id: 'mid106', code: 'GNS 101', title: 'Communication in Health Settings', units: 2, labFee: 0, type: 'elective' as const },
      { id: 'mid107', code: 'MID 105', title: 'Maternity Ward & Labour Room Rotation (MMSH)', units: 4, labFee: 12000, type: 'clinical' as const },
    ]
  },
  {
    id: 'mls',
    name: 'Medical Laboratory Technician (MLT)',
    department: 'Department of Medical Laboratory Sciences',
    duration: '3 Years (MLSCN Accredited)',
    baseTuitionState: 155000,
    baseTuitionNonState: 190000,
    clinicalLevy: 30000,
    indexingFee: 20000,
    courses: [
      { id: 'mls101', code: 'MLT 101', title: 'Clinical Chemistry & Diagnostic Enzymology', units: 3, labFee: 8000, type: 'core' as const },
      { id: 'mls102', code: 'MLT 102', title: 'Medical Microbiology & Parasitology', units: 3, labFee: 8500, type: 'core' as const },
      { id: 'mls103', code: 'MLT 103', title: 'Haematology & Blood Transfusion Science', units: 3, labFee: 8000, type: 'core' as const },
      { id: 'mls104', code: 'MLT 104', title: 'Histopathology Techniques & Cytology', units: 2, labFee: 6000, type: 'core' as const },
      { id: 'mls105', code: 'GNS 101', title: 'Technical Writing & Communication', units: 2, labFee: 0, type: 'elective' as const },
      { id: 'mls106', code: 'MLT 105', title: 'Hospital Laboratory Internship (Hospital Rotations)', units: 4, labFee: 10000, type: 'clinical' as const },
    ]
  },
  {
    id: 'chew',
    name: 'Community Health Extension Work (CHEW)',
    department: 'Department of Community Health',
    duration: '3 Years (CHPRBN Certified)',
    baseTuitionState: 135000,
    baseTuitionNonState: 165000,
    clinicalLevy: 20000,
    indexingFee: 15000,
    courses: [
      { id: 'chew101', code: 'CHE 101', title: 'Primary Health Care Principles & Epidemiology', units: 3, labFee: 3000, type: 'core' as const },
      { id: 'chew102', code: 'CHE 102', title: 'Maternal & Child Health / Immunization (EPI)', units: 3, labFee: 4000, type: 'core' as const },
      { id: 'chew103', code: 'CHE 103', title: 'Environmental Sanitation & Disease Control', units: 2, labFee: 2500, type: 'core' as const },
      { id: 'chew104', code: 'CHE 104', title: 'Community Diagnosis & Field Survey Practicum', units: 4, labFee: 8000, type: 'clinical' as const },
      { id: 'chew105', code: 'GNS 101', title: 'Use of English & Social Ethics', units: 2, labFee: 0, type: 'elective' as const },
    ]
  },
  {
    id: 'pharmacy_tech',
    name: 'Pharmacy Technician (PHT)',
    department: 'Department of Pharmacy Technology',
    duration: '3 Years (PCN Certified)',
    baseTuitionState: 150000,
    baseTuitionNonState: 185000,
    clinicalLevy: 25000,
    indexingFee: 20000,
    courses: [
      { id: 'pht101', code: 'PHT 101', title: 'Pharmaceutics & Dispensing Practice', units: 3, labFee: 7000, type: 'core' as const },
      { id: 'pht102', code: 'PHT 102', title: 'Pharmacology & Therapeutics I', units: 3, labFee: 5000, type: 'core' as const },
      { id: 'pht103', code: 'PHT 103', title: 'Pharmaceutical Microbiology & Sterilization', units: 2, labFee: 6000, type: 'core' as const },
      { id: 'pht104', code: 'PHT 104', title: 'Hospital Pharmacy Practicum (AKTH)', units: 4, labFee: 9000, type: 'clinical' as const },
      { id: 'pht105', code: 'GNS 101', title: 'Professional Medical Ethics', units: 2, labFee: 0, type: 'elective' as const },
    ]
  },
  {
    id: 'him',
    name: 'Health Information Management (ND/HND)',
    department: 'Department of Health Information Management',
    duration: '2 Years ND / 2 Years HND',
    baseTuitionState: 130000,
    baseTuitionNonState: 160000,
    clinicalLevy: 18000,
    indexingFee: 15000,
    courses: [
      { id: 'him101', code: 'HIM 101', title: 'Medical Terminology & Clinical Coding (ICD-11)', units: 3, labFee: 4000, type: 'core' as const },
      { id: 'him102', code: 'HIM 102', title: 'Electronic Health Record (EHR) Systems', units: 3, labFee: 5000, type: 'core' as const },
      { id: 'him103', code: 'HIM 103', title: 'Biostatistics & Health Data Analytics', units: 3, labFee: 3500, type: 'core' as const },
      { id: 'him104', code: 'HIM 104', title: 'Hospital Records Management Practicum', units: 4, labFee: 7000, type: 'clinical' as const },
      { id: 'him105', code: 'GNS 101', title: 'Communication Skills', units: 2, labFee: 0, type: 'elective' as const },
    ]
  }
];

export const FeeCalculator: React.FC<FeeCalculatorProps> = ({ onNavigate, compact = false }) => {
  const [selectedProgId, setSelectedProgId] = useState<string>('nursing');
  const [residency, setResidency] = useState<'indigene' | 'non_indigene'>('indigene');
  const [level, setLevel] = useState<string>('100');
  const [accommodation, setAccommodation] = useState<'campus_hostel' | 'off_campus'>('campus_hostel');
  const [hostelType, setHostelType] = useState<'standard' | 'premium'>('standard');
  const [includeUniformKit, setIncludeUniformKit] = useState<boolean>(true);
  const [includeMedicalScreening, setIncludeMedicalScreening] = useState<boolean>(true);
  const [includeICTLibraryLevy, setIncludeICTLibraryLevy] = useState<boolean>(true);
  const [includeInsurance, setIncludeInsurance] = useState<boolean>(true);
  
  // Selected individual courses inside the programme (default all)
  const currentProg = useMemo(() => {
    return PROGRAMME_DATA.find(p => p.id === selectedProgId) || PROGRAMME_DATA[0];
  }, [selectedProgId]);

  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>(() => {
    return (PROGRAMME_DATA.find(p => p.id === 'nursing')?.courses || []).map(c => c.id);
  });

  // When programme changes, reset selected courses to all courses of that programme
  const handleProgrammeChange = (progId: string) => {
    setSelectedProgId(progId);
    const prog = PROGRAMME_DATA.find(p => p.id === progId);
    if (prog) {
      setSelectedCourseIds(prog.courses.map(c => c.id));
    }
  };

  const toggleCourse = (courseId: string) => {
    setSelectedCourseIds(prev =>
      prev.includes(courseId)
        ? prev.filter(id => id !== courseId)
        : [...prev, courseId]
    );
  };

  const selectAllCourses = () => {
    setSelectedCourseIds(currentProg.courses.map(c => c.id));
  };

  const clearOptionalCourses = () => {
    const coreOnly = currentProg.courses.filter(c => c.type === 'core' || c.type === 'clinical').map(c => c.id);
    setSelectedCourseIds(coreOnly);
  };

  // Calculations
  const calculation = useMemo(() => {
    const isIndigene = residency === 'indigene';
    const baseTuition = isIndigene ? currentProg.baseTuitionState : currentProg.baseTuitionNonState;
    
    // Total registered course units and lab fees
    const activeCourses = currentProg.courses.filter(c => selectedCourseIds.includes(c.id));
    const totalUnits = activeCourses.reduce((sum, c) => sum + c.units, 0);
    const totalCourseLabFees = activeCourses.reduce((sum, c) => sum + c.labFee, 0);
    
    // Per-credit unit incidental calculation (₦1,500 per credit unit examination & materials)
    const examUnitFee = totalUnits * 1500;
    
    // Institutional mandatory fees
    const clinicalPostingLevy = currentProg.clinicalLevy;
    const professionalIndexing = level === '100' ? currentProg.indexingFee : 0;
    const matriculationIdCard = level === '100' ? 12000 : 3000;
    const libraryIctFee = includeICTLibraryLevy ? 15000 : 0;
    const medicalScreeningFee = includeMedicalScreening ? 10000 : 0;
    const studentUnionInsurance = includeInsurance ? 8000 : 0;
    const uniformPack = includeUniformKit ? 25000 : 0;

    // Accommodation fee
    let accommodationFee = 0;
    if (accommodation === 'campus_hostel') {
      accommodationFee = hostelType === 'premium' ? 70000 : 45000;
    }

    const subtotalTuition = baseTuition;
    const subtotalAcademicIncidentals = totalCourseLabFees + examUnitFee + clinicalPostingLevy + professionalIndexing + matriculationIdCard + libraryIctFee;
    const subtotalLivingAndWelfare = accommodationFee + medicalScreeningFee + studentUnionInsurance + uniformPack;

    const grandTotal = subtotalTuition + subtotalAcademicIncidentals + subtotalLivingAndWelfare;

    // Installment options: 60% 1st semester, 40% 2nd semester
    const firstInstallment = Math.round(grandTotal * 0.6);
    const secondInstallment = grandTotal - firstInstallment;

    return {
      baseTuition,
      activeCourses,
      totalUnits,
      totalCourseLabFees,
      examUnitFee,
      clinicalPostingLevy,
      professionalIndexing,
      matriculationIdCard,
      libraryIctFee,
      medicalScreeningFee,
      studentUnionInsurance,
      uniformPack,
      accommodationFee,
      subtotalTuition,
      subtotalAcademicIncidentals,
      subtotalLivingAndWelfare,
      grandTotal,
      firstInstallment,
      secondInstallment
    };
  }, [
    currentProg,
    selectedCourseIds,
    residency,
    level,
    accommodation,
    hostelType,
    includeUniformKit,
    includeMedicalScreening,
    includeICTLibraryLevy,
    includeInsurance
  ]);

  const handlePrintEstimate = () => {
    window.print();
  };

  return (
    <div id="fee-calculator-container" className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-emerald-950 to-teal-950 p-6 sm:p-8 text-white relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
              <Calculator className="w-3.5 h-3.5" /> Interactive Tuition & Incidental Fee Estimator
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              2025/2026 Academic Fee Calculator
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Customize your study programme, course units, hostel accommodation, and statutory regulatory fees to get an exact itemized fee estimate with installment breakdowns.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrintEstimate}
              className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-4 py-2.5 rounded-xl border border-white/20 flex items-center gap-2 transition-colors shrink-0"
              title="Print Estimate Slip"
            >
              <Printer className="w-4 h-4" />
              <span>Print Quote</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Form & Calculation Grid */}
      <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Form Controls */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Programme & Level */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-700 text-white flex items-center justify-center text-[10px]">1</span>
              <span>Select Academic Programme</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PROGRAMME_DATA.map((prog) => {
                const isSelected = prog.id === selectedProgId;
                return (
                  <button
                    key={prog.id}
                    type="button"
                    onClick={() => handleProgrammeChange(prog.id)}
                    className={`text-left p-3 rounded-xl border transition-all ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <p className={`text-xs font-bold ${isSelected ? 'text-emerald-950' : 'text-slate-900'}`}>
                        {prog.name}
                      </p>
                      {isSelected && <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">{prog.department}</p>
                    <p className="text-[10px] font-semibold text-emerald-700 mt-1.5">
                      {prog.duration}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Student Status & Level */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block mb-2">
                State of Origin / Indigeneship
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setResidency('indigene')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all text-center ${
                    residency === 'indigene'
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Kano Indigene
                </button>
                <button
                  type="button"
                  onClick={() => setResidency('non_indigene')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all text-center ${
                    residency === 'non_indigene'
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Other States / Non-Indigene
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block mb-2">
                Academic Level
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full text-xs font-medium px-3 py-2.5 rounded-xl border border-slate-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
              >
                <option value="100">100 Level (Fresh Student Entry)</option>
                <option value="200">200 Level (Returning / Direct Entry)</option>
                <option value="300">300 Level (Clinical Rotations Year)</option>
                <option value="400">400 Level (Final Year & Professional Indexing)</option>
              </select>
            </div>
          </div>

          {/* Step 3: Interactive Course Selection */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-700 text-white flex items-center justify-center text-[10px]">2</span>
                  <span>Semester Courses & Lab Practicums ({calculation.totalUnits} Units Selected)</span>
                </label>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Select courses to adjust unit fees, specialized laboratory chemicals, and clinical hospital rotations.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={selectAllCourses}
                  className="text-[11px] font-semibold text-emerald-700 hover:underline"
                >
                  Select All
                </button>
                <span className="text-slate-300">•</span>
                <button
                  type="button"
                  onClick={clearOptionalCourses}
                  className="text-[11px] font-semibold text-slate-600 hover:underline"
                >
                  Core Only
                </button>
              </div>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1 border border-slate-200 rounded-xl p-3 bg-slate-50/50">
              {currentProg.courses.map((course) => {
                const isChecked = selectedCourseIds.includes(course.id);
                return (
                  <div
                    key={course.id}
                    onClick={() => toggleCourse(course.id)}
                    className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-all ${
                      isChecked
                        ? 'bg-white border-emerald-300 shadow-2xs'
                        : 'bg-slate-100/60 border-slate-200 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs text-slate-900">{course.code}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                            course.type === 'clinical' ? 'bg-amber-100 text-amber-800' :
                            course.type === 'core' ? 'bg-emerald-100 text-emerald-800' :
                            'bg-slate-200 text-slate-700'
                          }`}>
                            {course.type}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 font-medium">{course.title}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold text-slate-900">{course.units} Units</span>
                      {course.labFee > 0 && (
                        <p className="text-[10px] text-emerald-700 font-semibold">+₦{course.labFee.toLocaleString()} lab</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 4: Accommodation & Optional Welfare Add-ons */}
          <div className="pt-2 border-t border-slate-100 space-y-4">
            <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-700 text-white flex items-center justify-center text-[10px]">3</span>
              <span>Accommodation & Student Welfare Add-ons</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-emerald-700" /> Hostel Accommodation
                  </span>
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setAccommodation('campus_hostel')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border ${
                      accommodation === 'campus_hostel'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Campus Hostel
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccommodation('off_campus')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border ${
                      accommodation === 'off_campus'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Off-Campus (₦0)
                  </button>
                </div>

                {accommodation === 'campus_hostel' && (
                  <div className="pt-2 border-t border-slate-200 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setHostelType('standard')}
                      className={`flex-1 py-1 px-2 rounded text-[11px] font-semibold border ${
                        hostelType === 'standard' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      Standard (₦45,000)
                    </button>
                    <button
                      type="button"
                      onClick={() => setHostelType('premium')}
                      className={`flex-1 py-1 px-2 rounded text-[11px] font-semibold border ${
                        hostelType === 'premium' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      Ensuite (₦70,000)
                    </button>
                  </div>
                )}
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" /> Institutional Bundles
                </span>
                
                <label className="flex items-center gap-2 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={includeUniformKit}
                    onChange={(e) => setIncludeUniformKit(e.target.checked)}
                    className="w-3.5 h-3.5 rounded text-emerald-600"
                  />
                  <span>Clinical Lab Coats & Uniform Pack (₦25,000)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeMedicalScreening}
                    onChange={(e) => setIncludeMedicalScreening(e.target.checked)}
                    className="w-3.5 h-3.5 rounded text-emerald-600"
                  />
                  <span>Pre-Admission Medical Fitness Screening (₦10,000)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeICTLibraryLevy}
                    onChange={(e) => setIncludeICTLibraryLevy(e.target.checked)}
                    className="w-3.5 h-3.5 rounded text-emerald-600"
                  />
                  <span>E-Library, SIMS Portal & ICT Maintenance (₦15,000)</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Fee Invoice & Breakdown Summary */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6 bg-slate-900 text-white p-6 sm:p-7 rounded-2xl border border-slate-800 shadow-xl">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Official Estimate</p>
                <h3 className="text-base font-bold text-white leading-tight">
                  {currentProg.name}
                </h3>
                <p className="text-xs text-slate-400">
                  {residency === 'indigene' ? 'Kano State Indigene' : 'Non-Indigene / National'} • {level} Level
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                <CreditCard className="w-5 h-5" />
              </div>
            </div>

            {/* Itemized Line Breakdown */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Tuition Base Fee:</span>
                <span className="font-semibold text-white">₦{calculation.baseTuition.toLocaleString()}</span>
              </div>

              <div className="flex justify-between text-slate-300">
                <span>Course Unit Exam Levies ({calculation.totalUnits} Units):</span>
                <span className="font-semibold text-white">₦{calculation.examUnitFee.toLocaleString()}</span>
              </div>

              {calculation.totalCourseLabFees > 0 && (
                <div className="flex justify-between text-slate-300">
                  <span>Specialized Science & Lab Consumables:</span>
                  <span className="font-semibold text-white">₦{calculation.totalCourseLabFees.toLocaleString()}</span>
                </div>
              )}

              <div className="flex justify-between text-slate-300">
                <span>Clinical Hospital Rotation Levy (AKTH/MMSH):</span>
                <span className="font-semibold text-white">₦{calculation.clinicalPostingLevy.toLocaleString()}</span>
              </div>

              {calculation.professionalIndexing > 0 && (
                <div className="flex justify-between text-slate-300">
                  <span>Professional Regulatory Board Indexing (NMCN/MLSCN):</span>
                  <span className="font-semibold text-emerald-400">₦{calculation.professionalIndexing.toLocaleString()}</span>
                </div>
              )}

              <div className="flex justify-between text-slate-300">
                <span>Matriculation & Student Smart ID Card:</span>
                <span className="font-semibold text-white">₦{calculation.matriculationIdCard.toLocaleString()}</span>
              </div>

              {calculation.libraryIctFee > 0 && (
                <div className="flex justify-between text-slate-300">
                  <span>Digital Library & CBT SIMS Access:</span>
                  <span className="font-semibold text-white">₦{calculation.libraryIctFee.toLocaleString()}</span>
                </div>
              )}

              {calculation.accommodationFee > 0 && (
                <div className="flex justify-between text-amber-300">
                  <span>Hostel Accommodation ({hostelType === 'premium' ? 'Ensuite' : 'Standard'}):</span>
                  <span className="font-semibold text-amber-300">₦{calculation.accommodationFee.toLocaleString()}</span>
                </div>
              )}

              {calculation.uniformPack > 0 && (
                <div className="flex justify-between text-slate-300">
                  <span>Clinical Uniform & Lab Coat Pack:</span>
                  <span className="font-semibold text-white">₦{calculation.uniformPack.toLocaleString()}</span>
                </div>
              )}

              {calculation.medicalScreeningFee > 0 && (
                <div className="flex justify-between text-slate-300">
                  <span>Pre-Admission Medical Screening:</span>
                  <span className="font-semibold text-white">₦{calculation.medicalScreeningFee.toLocaleString()}</span>
                </div>
              )}

              {calculation.studentUnionInsurance > 0 && (
                <div className="flex justify-between text-slate-300">
                  <span>NHIS Student Healthcare & Insurance:</span>
                  <span className="font-semibold text-white">₦{calculation.studentUnionInsurance.toLocaleString()}</span>
                </div>
              )}
            </div>

            {/* Total Highlight */}
            <div className="pt-4 border-t border-slate-800 space-y-3">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-xs text-slate-400 font-medium">Estimated Total Session Fee</p>
                  <p className="text-2xl sm:text-3xl font-black text-emerald-400 leading-none mt-1">
                    ₦{calculation.grandTotal.toLocaleString()}
                  </p>
                </div>
                <span className="text-[11px] px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-medium">
                  NGN Official
                </span>
              </div>

              {/* Installment Plan Breakdown */}
              <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800 text-xs space-y-1.5">
                <p className="font-bold text-slate-200 text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Flexible 2-Tranche Installment Plan:
                </p>
                <div className="flex justify-between text-slate-300">
                  <span>1st Tranche (60% on Resumption):</span>
                  <span className="font-bold text-emerald-300">₦{calculation.firstInstallment.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>2nd Tranche (40% Before 2nd Semester):</span>
                  <span className="font-bold text-emerald-300">₦{calculation.secondInstallment.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('admission_wizard')}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-3 px-4 rounded-xl shadow-lg flex items-center justify-center gap-2 text-xs sm:text-sm transition-all transform active:scale-98"
              >
                <span>Apply for this Programme Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <div className="flex items-center justify-between text-[11px] text-slate-400 px-1 pt-1">
              <span className="flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-slate-400" />
                Verified for 2025/2026 Academic Session
              </span>
              <span>Kano, Nigeria</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
