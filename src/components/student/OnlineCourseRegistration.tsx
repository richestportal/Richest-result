import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  AlertCircle,
  Clock,
  Printer,
  ShieldCheck,
  Send,
  Sparkles,
  Info,
  Calendar,
  Layers,
  UserCheck,
  Award,
  AlertTriangle,
  RotateCcw,
  Check,
  QrCode,
  FileCheck,
  ChevronRight
} from 'lucide-react';
import { Student, Course, RegisteredCourseItem, CourseRegistrationRecord } from '../../types';
import { OfficialSealLogo } from '../common/OfficialSealLogo';
import { QRCodeDisplay } from '../common/QRCodeDisplay';
import confetti from 'canvas-confetti';

interface OnlineCourseRegistrationProps {
  student: Student;
  programme?: any;
  department?: any;
  onRegistrationComplete?: () => void | Promise<void>;
}

const AVAILABLE_COURSES: RegisteredCourseItem[] = [
  {
    id: 'crs-1',
    code: 'NUR 101',
    title: 'Foundation of Nursing Practice & Bedside Care',
    creditUnits: 3,
    courseType: 'Core',
    semester: 1,
    level: 100,
    lecturerName: 'Dr. Fatima Ibrahim',
    schedule: 'Mon & Wed • 08:00 AM - 10:00 AM',
    venue: 'Lecture Hall 1 (Main Campus)',
    prerequisiteCode: undefined,
    prerequisiteMet: true,
    description: 'Introduction to fundamental nursing principles, vital signs, aseptic technique, and human needs.'
  },
  {
    id: 'crs-2',
    code: 'ANA 101',
    title: 'Human Anatomy & Histology I (Musculoskeletal & Thorax)',
    creditUnits: 3,
    courseType: 'Core',
    semester: 1,
    level: 100,
    lecturerName: 'Dr. Kabir Sani',
    schedule: 'Tue & Thu • 10:00 AM - 12:00 PM',
    venue: 'Anatomy Lab & Cadaver Suite',
    prerequisiteCode: undefined,
    prerequisiteMet: true,
    description: 'Gross anatomical structures of the human body, osteology, arthrology, and tissue histology.'
  },
  {
    id: 'crs-3',
    code: 'PHS 101',
    title: 'Human Physiology I (Cardiovascular & Respiration)',
    creditUnits: 3,
    courseType: 'Core',
    semester: 1,
    level: 100,
    lecturerName: 'Dr. Amina Bello',
    schedule: 'Mon & Fri • 11:00 AM - 01:00 PM',
    venue: 'Lecture Theatre 2',
    prerequisiteCode: undefined,
    prerequisiteMet: true,
    description: 'Physiological mechanisms of blood, circulation, autonomic nervous system, and respiratory cycles.'
  },
  {
    id: 'crs-4',
    code: 'BCH 101',
    title: 'Medical Biochemistry & Clinical Chemistry I',
    creditUnits: 2,
    courseType: 'Core',
    semester: 1,
    level: 100,
    lecturerName: 'Prof. Usman Haruna',
    schedule: 'Wed • 02:00 PM - 04:00 PM',
    venue: 'Biochemistry Wet Lab',
    prerequisiteCode: undefined,
    prerequisiteMet: true,
    description: 'Chemistry of biomolecules, cellular metabolism, carbohydrate oxidation, and enzyme kinetics.'
  },
  {
    id: 'crs-5',
    code: 'MLS 101',
    title: 'Medical Microbiology, Parasitology & Infection Control',
    creditUnits: 2,
    courseType: 'Core',
    semester: 1,
    level: 100,
    lecturerName: 'Mallam Sani Abubakar',
    schedule: 'Thu • 02:00 PM - 04:00 PM',
    venue: 'Microbiology Lab B',
    prerequisiteCode: undefined,
    prerequisiteMet: true,
    description: 'Classification of microorganisms, sterilization methods, hospital-acquired infections, and immunity.'
  },
  {
    id: 'crs-6',
    code: 'COM 101',
    title: 'Introduction to Health Informatics & ICT Applications',
    creditUnits: 2,
    courseType: 'General',
    semester: 1,
    level: 100,
    lecturerName: 'Engr. Mustapha Aliyu',
    schedule: 'Fri • 08:00 AM - 10:00 AM',
    venue: 'Main CBT & ICT Lab (150 Terminals)',
    prerequisiteCode: undefined,
    prerequisiteMet: true,
    description: 'Electronic health records, biometric indexing, tele-health portals, and biostatistical software.'
  },
  {
    id: 'crs-7',
    code: 'GNS 101',
    title: 'Use of English & Scientific Communication Skills',
    creditUnits: 2,
    courseType: 'General',
    semester: 1,
    level: 100,
    lecturerName: 'Dr. Aisha Garba',
    schedule: 'Tue • 08:00 AM - 10:00 AM',
    venue: 'Main Auditorium',
    prerequisiteCode: undefined,
    prerequisiteMet: true,
    description: 'Grammar, medical vocabulary, scientific report drafting, and clinical presentation skills.'
  },
  {
    id: 'crs-8',
    code: 'CLI 101',
    title: 'Clinical Ward Simulation & Bedside Skills Practicum I',
    creditUnits: 3,
    courseType: 'Clinical',
    semester: 1,
    level: 100,
    lecturerName: 'Nurse Hauwa Abubakar (RN/RM)',
    schedule: 'Sat • 08:00 AM - 01:00 PM',
    venue: 'Clinical Skills & Simulation Ward',
    prerequisiteCode: undefined,
    prerequisiteMet: true,
    description: 'Hands-on patient positioning, sterile dressing, vital sign charting, and catheterization mannequins.'
  },
  // Electives
  {
    id: 'crs-9',
    code: 'NUT 101',
    title: 'Clinical Human Nutrition & Therapeutic Dietetics',
    creditUnits: 2,
    courseType: 'Elective',
    semester: 1,
    level: 100,
    lecturerName: 'Hajiya Maryam Umar',
    schedule: 'Thu • 04:00 PM - 06:00 PM',
    venue: 'Seminar Room 3',
    prerequisiteCode: undefined,
    prerequisiteMet: true,
    description: 'Nutritional requirements across life stages, maternal nutrition, and therapeutic dietary plans.'
  },
  {
    id: 'crs-10',
    code: 'PSY 101',
    title: 'Introduction to Health & Developmental Psychology',
    creditUnits: 2,
    courseType: 'Elective',
    semester: 1,
    level: 100,
    lecturerName: 'Dr. Mansur Bello',
    schedule: 'Wed • 04:00 PM - 06:00 PM',
    venue: 'Lecture Hall 2',
    prerequisiteCode: undefined,
    prerequisiteMet: true,
    description: 'Human psychological growth, coping mechanisms, cognitive development, and therapeutic rapport.'
  },
  {
    id: 'crs-11',
    code: 'BIO 101',
    title: 'Medical Ethics, Health Jurisprudence & Deontology',
    creditUnits: 2,
    courseType: 'Elective',
    semester: 1,
    level: 100,
    lecturerName: 'Barr. Ahmad Faruk',
    schedule: 'Fri • 02:00 PM - 04:00 PM',
    venue: 'Law & Ethics Theatre',
    prerequisiteCode: undefined,
    prerequisiteMet: true,
    description: 'Patient autonomy, consent laws, professional confidentiality, and NMCN Code of Ethics.'
  }
];

export const OnlineCourseRegistration: React.FC<OnlineCourseRegistrationProps> = ({
  student,
  programme,
  department
}) => {
  // Default selected course IDs: Core courses
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([
    'crs-1',
    'crs-2',
    'crs-3',
    'crs-4',
    'crs-5',
    'crs-6',
    'crs-7'
  ]);

  const [activeSemester, setActiveSemester] = useState<1 | 2>(1);
  const [activeTab, setActiveTab] = useState<'selection' | 'approval_status' | 'crf_preview'>('selection');
  const [advisorStatus, setAdvisorStatus] = useState<'approved' | 'pending_advisor_review' | 'changes_requested' | 'draft'>('approved');
  const [advisorNotes, setAdvisorNotes] = useState(
    'All registered core and elective units strictly satisfy the curriculum requirements for ND Nursing Sciences (First Semester). Approved for continuous assessments and semester examinations.'
  );
  const [submittedAt, setSubmittedAt] = useState<string>('2026-01-20 10:15 AM');
  const [approvedAt, setApprovedAt] = useState<string>('2026-01-21 02:40 PM');
  const [showSuccessBanner, setShowSuccessBanner] = useState(false);

  const MIN_CREDITS = 15;
  const MAX_CREDITS = 24;

  const currentCourses = AVAILABLE_COURSES.filter(c => c.semester === activeSemester);
  const selectedCourses = AVAILABLE_COURSES.filter(c => selectedCourseIds.includes(c.id));
  const totalCreditUnits = selectedCourses.reduce((acc, c) => acc + c.creditUnits, 0);

  const isCreditSafe = totalCreditUnits >= MIN_CREDITS && totalCreditUnits <= MAX_CREDITS;
  const isOverloaded = totalCreditUnits > MAX_CREDITS;
  const isUnderloaded = totalCreditUnits < MIN_CREDITS;

  const toggleCourse = (id: string, isCompulsory: boolean) => {
    if (isCompulsory) return; // cannot deselect compulsory core
    setSelectedCourseIds(prev =>
      prev.includes(id) ? prev.filter(cId => cId !== id) : [...prev, id]
    );
  };

  const handleSubmitForApproval = () => {
    if (!isCreditSafe) return;
    setAdvisorStatus('pending_advisor_review');
    setSubmittedAt(new Date().toLocaleString());
    setShowSuccessBanner(true);
    confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    setTimeout(() => setShowSuccessBanner(false), 5000);
  };

  const handleSimulateAdvisorApproval = () => {
    setAdvisorStatus('approved');
    setApprovedAt(new Date().toLocaleString());
    confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } });
  };

  return (
    <div className="space-y-6" id="online-course-registration-system">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 rounded-2xl p-6 sm:p-8 text-white border border-slate-800 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Course Registration & Advising Portal
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                Academic Session: 2025/2026
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Online Semester Course Registration
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Student: <span className="text-white font-bold">{student.fullName}</span> ({student.matricNumber}) • {programme?.name || 'ND Nursing Sciences'} • Level {student.level || 100}
            </p>
          </div>

          {/* Real-time Credit Load Meter */}
          <div className="bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-xs min-w-[220px]">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-400 font-bold uppercase text-[10px]">Selected Credit Units</span>
              <span className={`font-black text-sm ${isCreditSafe ? 'text-emerald-400' : 'text-rose-400'}`}>
                {totalCreditUnits} / {MAX_CREDITS} Max
              </span>
            </div>
            {/* Progress bar */}
            <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden border border-slate-700">
              <div
                className={`h-full transition-all duration-300 ${
                  isOverloaded
                    ? 'bg-rose-500'
                    : isUnderloaded
                    ? 'bg-amber-400'
                    : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, (totalCreditUnits / MAX_CREDITS) * 100)}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-2 text-center">
              Min Required: {MIN_CREDITS} Units • Allowable Max: {MAX_CREDITS} Units
            </p>
          </div>
        </div>

        {/* Advisor Review Status Badge Bar */}
        <div className="mt-6 pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Advisor Status:</span>
            {advisorStatus === 'approved' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-extrabold border border-emerald-500/40">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Approved by Academic Advisor & HOD
              </span>
            )}
            {advisorStatus === 'pending_advisor_review' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 font-extrabold border border-amber-500/40 animate-pulse">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                Pending Advisor Endorsement (Submitted {submittedAt})
              </span>
            )}
            {advisorStatus === 'draft' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-700 text-slate-200 font-bold border border-slate-600">
                <Info className="w-3.5 h-3.5 text-slate-400" />
                Draft Selection (Not Yet Submitted)
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400 text-[11px]">Assigned Level Advisor:</span>
            <span className="text-white font-bold">Dr. Fatima Ibrahim (RN, PhD)</span>
          </div>
        </div>
      </div>

      {showSuccessBanner && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="font-extrabold">Course Registration Submitted Successfully!</p>
              <p className="text-[11px] text-emerald-800">
                Your selection of {selectedCourses.length} courses ({totalCreditUnits} units) has been queued for Academic Advisor review.
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowSuccessBanner(false)}
            className="text-emerald-700 hover:text-emerald-900 font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="bg-white rounded-xl p-1.5 border border-slate-200 shadow-xs flex items-center justify-between gap-2 overflow-x-auto text-xs font-bold">
        <div className="flex gap-1">
          {[
            { id: 'selection', label: 'Select & Register Courses', icon: <BookOpen className="w-4 h-4" /> },
            { id: 'approval_status', label: 'Advisor Endorsement & Notes', icon: <UserCheck className="w-4 h-4" /> },
            { id: 'crf_preview', label: 'Printable Course Form (CRF)', icon: <Printer className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Semester Filter Toggle */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg shrink-0">
          <button
            onClick={() => setActiveSemester(1)}
            className={`px-3 py-1 rounded-md text-xs font-extrabold transition-colors ${
              activeSemester === 1 ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            First Semester
          </button>
          <button
            onClick={() => setActiveSemester(2)}
            className={`px-3 py-1 rounded-md text-xs font-extrabold transition-colors ${
              activeSemester === 2 ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Second Semester
          </button>
        </div>
      </div>

      {/* ================= TAB 1: COURSE SELECTION CATALOG ================= */}
      {activeTab === 'selection' && (
        <div className="space-y-6">
          {/* Validation Banner if underloaded / overloaded */}
          {isOverloaded && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <div>
                <p className="font-extrabold">Credit Overload Warning</p>
                <p className="text-[11px] text-rose-800">
                  You have selected {totalCreditUnits} credit units. The maximum allowable credit load is {MAX_CREDITS} units. Please deselect some elective courses.
                </p>
              </div>
            </div>
          )}

          {isUnderloaded && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <p className="font-extrabold">Minimum Credit Requirement Not Met</p>
                <p className="text-[11px] text-amber-800">
                  You have selected {totalCreditUnits} credit units. Full-time registration requires a minimum of {MIN_CREDITS} units.
                </p>
              </div>
            </div>
          )}

          {/* Courses Table / Cards */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  {activeSemester === 1 ? 'First' : 'Second'} Semester Course Catalog ({currentCourses.length} Available)
                </h3>
                <p className="text-xs text-slate-500">
                  Select your core compulsory courses and chosen electives for the academic term
                </p>
              </div>
              <div className="text-xs text-slate-600 font-bold">
                Selected: <span className="text-emerald-800 font-extrabold">{selectedCourses.length}</span> Courses ({totalCreditUnits} Units)
              </div>
            </div>

            <div className="space-y-3">
              {currentCourses.map((course) => {
                const isSelected = selectedCourseIds.includes(course.id);
                const isCore = course.courseType === 'Core';

                return (
                  <div
                    key={course.id}
                    onClick={() => toggleCourse(course.id, isCore)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50/40 border-emerald-300 shadow-2xs ring-1 ring-emerald-500/10'
                        : 'bg-slate-50/70 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          disabled={isCore}
                          onChange={() => {}}
                          className="mt-1 w-4 h-4 rounded text-emerald-700 focus:ring-emerald-600 border-slate-300 cursor-pointer disabled:opacity-80"
                        />
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                              {course.code}
                            </span>
                            <h4 className="text-sm font-bold text-slate-900">{course.title}</h4>
                            <span
                              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                                course.courseType === 'Core'
                                  ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                  : course.courseType === 'Clinical'
                                  ? 'bg-teal-100 text-teal-800 border border-teal-200'
                                  : 'bg-slate-200 text-slate-800'
                              }`}
                            >
                              {course.courseType}
                            </span>
                          </div>

                          <p className="text-xs text-slate-600 leading-relaxed">{course.description}</p>

                          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 pt-1">
                            <span>Lecturer: <strong className="text-slate-700">{course.lecturerName}</strong></span>
                            <span>Schedule: <strong className="text-slate-700">{course.schedule}</strong></span>
                            <span>Venue: <strong className="text-slate-700">{course.venue}</strong></span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-sm font-black text-emerald-800 font-mono">
                          {course.creditUnits} Units
                        </span>
                        <p className="text-[10px] text-slate-400 uppercase mt-0.5">
                          {isCore ? 'Compulsory' : 'Optional'}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Submission Actions */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-600">
                Total Credit Load: <strong className="text-emerald-800 text-sm">{totalCreditUnits} Units</strong> (Min: {MIN_CREDITS}, Max: {MAX_CREDITS})
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleSubmitForApproval}
                  disabled={!isCreditSafe}
                  className={`px-5 py-2.5 rounded-xl font-extrabold text-xs flex items-center gap-2 transition-all cursor-pointer ${
                    isCreditSafe
                      ? 'bg-emerald-800 hover:bg-emerald-700 text-white shadow-md active:scale-98'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Courses for Academic Advisor Approval</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: ADVISOR APPROVAL & NOTES ================= */}
      {activeTab === 'approval_status' && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Academic Advising & Departmental Endorsement</h3>
              <p className="text-xs text-slate-500">Official course advising audit and curriculum sign-off</p>
            </div>

            {advisorStatus === 'pending_advisor_review' && (
              <button
                onClick={handleSimulateAdvisorApproval}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors self-start"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Simulate Advisor Endorsement
              </button>
            )}
          </div>

          {/* Workflow Stage Steps */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                  Step 1: Student Submission
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-xs font-bold text-slate-900">Courses Selected & Registered</p>
              <p className="text-[11px] text-slate-600">
                Submitted on <span className="font-mono font-semibold">{submittedAt}</span>
              </p>
            </div>

            <div className={`p-4 rounded-xl border space-y-2 ${
              advisorStatus === 'approved'
                ? 'border-emerald-200 bg-emerald-50/50'
                : 'border-amber-200 bg-amber-50/50'
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                  Step 2: Academic Advisor
                </span>
                {advisorStatus === 'approved' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Clock className="w-4 h-4 text-amber-600 animate-spin" />
                )}
              </div>
              <p className="text-xs font-bold text-slate-900">
                {advisorStatus === 'approved' ? 'Curriculum Vetted & Approved' : 'Reviewing Credit Load'}
              </p>
              <p className="text-[11px] text-slate-600">
                Advisor: <strong className="text-slate-800">Dr. Fatima Ibrahim</strong>
              </p>
            </div>

            <div className={`p-4 rounded-xl border space-y-2 ${
              advisorStatus === 'approved'
                ? 'border-emerald-200 bg-emerald-50/50'
                : 'border-slate-200 bg-slate-50'
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                  Step 3: HOD Endorsement
                </span>
                {advisorStatus === 'approved' ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Clock className="w-4 h-4 text-slate-400" />
                )}
              </div>
              <p className="text-xs font-bold text-slate-900">
                {advisorStatus === 'approved' ? 'Official Registry Seal Applied' : 'Awaiting Advisor Sign-off'}
              </p>
              <p className="text-[11px] text-slate-600">
                HOD: <strong className="text-slate-800">Hajiya Maryam Umar (FWACN)</strong>
              </p>
            </div>
          </div>

          {/* Advisor Remarks Box */}
          <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Academic Advisor Endorsement Remarks
              </span>
              {advisorStatus === 'approved' && (
                <span className="text-[10px] text-emerald-300 font-mono">Endorsed on {approvedAt}</span>
              )}
            </div>
            <p className="text-xs text-slate-200 leading-relaxed italic bg-slate-800/80 p-4 rounded-xl border border-slate-700">
              "{advisorNotes}"
            </p>
            <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
              <span>Doctorate in Nursing Education • College Senior Academic Advisor</span>
              <span className="text-emerald-400 font-bold">Digital Signature Token # ADV-2026-FIB-892</span>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: PRINTABLE COURSE FORM (CRF) ================= */}
      {activeTab === 'crf_preview' && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-md space-y-6 max-w-4xl mx-auto">
          <div className="border-2 border-slate-800 p-6 sm:p-8 rounded-xl bg-white space-y-6 relative">
            {/* College Header */}
            <div className="text-center space-y-1 pb-4 border-b-2 border-emerald-900">
              <div className="flex justify-center mb-2">
                <OfficialSealLogo size="md" />
              </div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 uppercase tracking-tight">
                Richest Gerawa College of Health Sciences and Technology, Kano
              </h2>
              <p className="text-xs font-bold text-emerald-800 uppercase tracking-widest">
                Academic Planning & Student Records Directorate
              </p>
              <h3 className="text-sm font-black text-slate-900 mt-2 bg-slate-100 py-1 rounded">
                OFFICIAL SEMESTER COURSE REGISTRATION FORM (CRF)
              </h3>
              <p className="text-xs text-slate-600">
                Academic Session: <span className="font-bold text-slate-900">2025/2026</span> • Semester: <span className="font-bold text-slate-900">First Semester</span>
              </p>
            </div>

            {/* Student Particulars */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Full Name</p>
                <p className="font-bold text-slate-900 mt-0.5">{student.fullName}</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Matric Number</p>
                <p className="font-mono font-extrabold text-emerald-800 mt-0.5">{student.matricNumber}</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Programme</p>
                <p className="font-bold text-slate-900 mt-0.5">{programme?.name || 'ND Nursing Sciences'}</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Level / Semester</p>
                <p className="font-bold text-slate-900 mt-0.5">100 Level • First Semester</p>
              </div>
            </div>

            {/* Registered Courses Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
                <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-2.5">S/N</th>
                    <th className="p-2.5">Course Code</th>
                    <th className="p-2.5">Course Title</th>
                    <th className="p-2.5">Units</th>
                    <th className="p-2.5">Status</th>
                    <th className="p-2.5">Lecturer in Charge</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  {selectedCourses.map((c, idx) => (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="p-2.5 font-mono text-slate-500">{idx + 1}</td>
                      <td className="p-2.5 font-mono font-bold text-emerald-800">{c.code}</td>
                      <td className="p-2.5 font-semibold text-slate-900">{c.title}</td>
                      <td className="p-2.5 font-mono font-bold">{c.creditUnits}</td>
                      <td className="p-2.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800">
                          {c.courseType}
                        </span>
                      </td>
                      <td className="p-2.5 text-slate-600">{c.lecturerName}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-slate-100 font-bold text-slate-900">
                  <tr>
                    <td className="p-3" colSpan={3}>
                      Total Registered Credit Load:
                    </td>
                    <td className="p-3 font-black text-emerald-800 text-sm">
                      {totalCreditUnits} Units
                    </td>
                    <td className="p-3" colSpan={2}>
                      Status: Fully Approved & Cleared
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Signature & Endorsement Blocks */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t-2 border-slate-800 text-xs">
              <div className="text-center space-y-1">
                <div className="h-10 flex items-end justify-center font-serif italic text-sm text-slate-800 border-b border-slate-400 pb-1">
                  {student.fullName}
                </div>
                <p className="font-bold text-slate-900 uppercase text-[10px]">Student Signature & Date</p>
              </div>

              <div className="text-center space-y-1">
                <div className="h-10 flex items-end justify-center font-serif italic text-sm text-emerald-800 font-bold border-b border-slate-400 pb-1">
                  Dr. Fatima Ibrahim (RN)
                </div>
                <p className="font-bold text-slate-900 uppercase text-[10px]">Academic Level Advisor</p>
                <p className="text-[9px] text-emerald-700 font-semibold">Digitally Signed on {approvedAt}</p>
              </div>

              <div className="text-center space-y-1">
                <div className="h-10 flex items-end justify-center font-serif italic text-sm text-slate-900 font-bold border-b border-slate-400 pb-1">
                  Hajiya Maryam Umar (FWACN)
                </div>
                <p className="font-bold text-slate-900 uppercase text-[10px]">Head of Department (HOD)</p>
                <p className="text-[9px] text-slate-500">Official Departmental Seal</p>
              </div>
            </div>

            {/* Verification Barcode */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200 text-[10px] text-slate-500">
              <div className="flex items-center gap-2">
                <QRCodeDisplay
                  data={`CRF:MATRIC=${student.matricNumber}:SESSION=2025/2026:SEM=1:UNITS=${totalCreditUnits}:STATUS=APPROVED`}
                  size={50}
                />
                <div>
                  <p className="font-bold text-slate-700">Digital CRF Verification Token</p>
                  <p className="font-mono">CRF-2026-NUR-{student.matricNumber.slice(-3)}</p>
                </div>
              </div>
              <div className="text-right">
                <p>Printed from Student Information System</p>
                <p className="font-mono text-emerald-700 font-bold">SECURED REGISTRY DOCUMENT</p>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={() => window.print()}
              className="bg-emerald-800 hover:bg-emerald-700 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Print Course Registration Form (CRF)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
