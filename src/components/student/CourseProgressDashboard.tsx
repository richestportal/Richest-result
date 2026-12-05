import React, { useState } from 'react';
import {
  TrendingUp,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Award,
  AlertCircle,
  FileCheck,
  Upload,
  BarChart2,
  Sparkles,
  ChevronRight,
  Filter,
  Check,
  Stethoscope,
  GraduationCap
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar
} from 'recharts';
import { Student, CourseModuleProgress, StudentAssignment } from '../../types';
import { ModuleReadingListView } from './ModuleReadingListView';

interface CourseProgressDashboardProps {
  student: Student;
  programme?: any;
  onNavigateToLibrary?: (query?: string) => void;
}

const SAMPLE_MODULE_PROGRESS: CourseModuleProgress[] = [
  {
    courseId: 'c-1',
    courseCode: 'NUR 211',
    courseTitle: 'Foundations of Nursing Practice II',
    creditUnits: 3,
    syllabusCoveredPercent: 88,
    ca1Score: 19,
    ca2Score: 18,
    practicalSessionsAttended: 12,
    practicalSessionsTotal: 12,
    clinicalHoursLogged: 160,
    clinicalHoursRequired: 160,
    attendancePercent: 96,
    currentEstimatedGrade: 'A',
    lecturerName: 'Dr. Halima S. Aliyu'
  },
  {
    courseId: 'c-2',
    courseCode: 'NUR 213',
    courseTitle: 'Medical-Surgical Nursing I (Pathology & Care)',
    creditUnits: 4,
    syllabusCoveredPercent: 78,
    ca1Score: 17,
    ca2Score: 16,
    practicalSessionsAttended: 10,
    practicalSessionsTotal: 12,
    clinicalHoursLogged: 140,
    clinicalHoursRequired: 180,
    attendancePercent: 92,
    currentEstimatedGrade: 'B',
    lecturerName: 'Prof. Ibrahim Bello Danbatta'
  },
  {
    courseId: 'c-3',
    courseCode: 'PCO 215',
    courseTitle: 'Clinical Pharmacology for Health Sciences',
    creditUnits: 3,
    syllabusCoveredPercent: 92,
    ca1Score: 20,
    ca2Score: 19,
    practicalSessionsAttended: 8,
    practicalSessionsTotal: 8,
    clinicalHoursLogged: 80,
    clinicalHoursRequired: 80,
    attendancePercent: 98,
    currentEstimatedGrade: 'A',
    lecturerName: 'Pharm. Aisha Kabir'
  },
  {
    courseId: 'c-4',
    courseCode: 'MLS 217',
    courseTitle: 'Diagnostic Hematology & Blood Transfusion',
    creditUnits: 3,
    syllabusCoveredPercent: 72,
    ca1Score: 16,
    ca2Score: 15,
    practicalSessionsAttended: 9,
    practicalSessionsTotal: 10,
    clinicalHoursLogged: 95,
    clinicalHoursRequired: 120,
    attendancePercent: 88,
    currentEstimatedGrade: 'B',
    lecturerName: 'Dr. Usman Farouk'
  },
  {
    courseId: 'c-5',
    courseCode: 'CHE 219',
    courseTitle: 'Primary Health Care & Community Epidemiology',
    creditUnits: 2,
    syllabusCoveredPercent: 95,
    ca1Score: 18,
    ca2Score: 19,
    practicalSessionsAttended: 6,
    practicalSessionsTotal: 6,
    clinicalHoursLogged: 60,
    clinicalHoursRequired: 60,
    attendancePercent: 95,
    currentEstimatedGrade: 'A',
    lecturerName: 'Matron Fatima Garba'
  }
];

const CGPA_TREND_DATA = [
  { semester: 'Year 1 Sem 1', gpa: 4.25, cgpa: 4.25, distinctionLine: 4.50, credits: 18 },
  { semester: 'Year 1 Sem 2', gpa: 4.45, cgpa: 4.35, distinctionLine: 4.50, credits: 21 },
  { semester: 'Year 2 Sem 1', gpa: 4.68, cgpa: 4.46, distinctionLine: 4.50, credits: 20 },
  { semester: 'Year 2 Sem 2 (Current)', gpa: 4.75, cgpa: 4.53, distinctionLine: 4.50, credits: 19 }
];

const INITIAL_ASSIGNMENTS: StudentAssignment[] = [
  {
    id: 'asg-1',
    courseCode: 'NUR 213',
    courseTitle: 'Medical-Surgical Nursing I',
    title: 'Clinical Case Study: Management of Acute Diabetic Ketoacidosis (DKA)',
    description: 'Provide nursing care plan (NANDA-I compliant), fluid resuscitation calculations, and potassium monitoring protocol.',
    dueDate: '2026-09-05',
    points: 20,
    status: 'pending'
  },
  {
    id: 'asg-2',
    courseCode: 'PCO 215',
    courseTitle: 'Clinical Pharmacology',
    title: 'Therapeutic Drug Monitoring (TDM) Case Review for Aminoglycosides',
    description: 'Calculate creatinine clearance and peak/trough dose adjustment for an adult in-patient with renal impairment.',
    dueDate: '2026-09-08',
    points: 15,
    status: 'pending'
  },
  {
    id: 'asg-3',
    courseCode: 'MLS 217',
    courseTitle: 'Diagnostic Hematology',
    title: 'Laboratory Report: Leishman Staining & Differential Leukocyte Count',
    description: 'Attach photomicrograph interpretations of peripheral blood smear demonstrating sickle cell variants.',
    dueDate: '2026-08-25',
    points: 20,
    status: 'graded',
    gradeScore: 19,
    lecturerRemarks: 'Exceptional morphological identification of target cells and Howell-Jolly bodies.',
    submissionDate: '2026-08-24'
  },
  {
    id: 'asg-4',
    courseCode: 'CHE 219',
    courseTitle: 'Community Epidemiology',
    title: 'Danbatta LGA Primary Health Center Child Immunization Audit Report',
    description: 'Field survey on pentavalent vaccine coverage across 5 ward settlements.',
    dueDate: '2026-08-22',
    points: 15,
    status: 'submitted',
    submissionDate: '2026-08-21'
  }
];

export const CourseProgressDashboard: React.FC<CourseProgressDashboardProps> = ({
  student,
  programme,
  onNavigateToLibrary
}) => {
  const [dashboardTab, setDashboardTab] = useState<'overview' | 'reading_list' | 'assignments'>('overview');
  const [selectedReadingCourse, setSelectedReadingCourse] = useState<string>('NUR 213');
  const [modules] = useState<CourseModuleProgress[]>(SAMPLE_MODULE_PROGRESS);
  const [assignments, setAssignments] = useState<StudentAssignment[]>(INITIAL_ASSIGNMENTS);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'pending' | 'submitted' | 'graded'>('all');
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  // Submit simulation
  const handleSimulateSubmit = (id: string) => {
    setUploadingId(id);
    setTimeout(() => {
      setAssignments(prev =>
        prev.map(a =>
          a.id === id
            ? { ...a, status: 'submitted', submissionDate: new Date().toISOString().split('T')[0] }
            : a
        )
      );
      setUploadingId(null);
    }, 1200);
  };

  const filteredAssignments = assignments.filter(a => {
    if (selectedFilter === 'all') return true;
    return a.status === selectedFilter;
  });

  const totalCredits = modules.reduce((acc, m) => acc + m.creditUnits, 0);
  const avgSyllabus = Math.round(
    modules.reduce((acc, m) => acc + m.syllabusCoveredPercent, 0) / modules.length
  );
  const avgAttendance = Math.round(
    modules.reduce((acc, m) => acc + m.attendancePercent, 0) / modules.length
  );

  return (
    <div id="course-progress-dashboard" className="space-y-6">
      {/* Header Banner with Academic Standing */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 p-6 sm:p-8 rounded-3xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
            <GraduationCap className="w-3.5 h-3.5" /> Academic Performance & Progress Analytics
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Semester Course Progress & Trajectory
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Monitor real-time syllabus coverage, continuous assessment grades, hospital clinical hours, and CGPA trends across registered modules.
          </p>
        </div>

        {/* Current CGPA Badge */}
        <div className="bg-white/10 backdrop-blur-xs p-4 rounded-2xl border border-white/20 text-center min-w-[160px] self-start md:self-auto">
          <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-300 block">
            Current CGPA
          </span>
          <span className="text-3xl sm:text-4xl font-black text-white font-mono tracking-tight">
            {student.cgpa.toFixed(2)}
          </span>
          <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 bg-amber-950/50 px-2 py-0.5 rounded-full border border-amber-400/30">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>First Class / Distinction Track</span>
          </div>
        </div>
      </div>

      {/* Top Quick Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">Enrolled Courses</span>
            <span className="text-xl font-black text-slate-900">{modules.length} Modules ({totalCredits} Credits)</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 rounded-xl bg-sky-50 text-sky-800">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">Avg. Syllabus Coverage</span>
            <span className="text-xl font-black text-slate-900">{avgSyllabus}% Complete</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-800">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">Lecture Attendance</span>
            <span className="text-xl font-black text-slate-900">{avgAttendance}% (Good Standing)</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-800">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">Hospital Clinical Hours</span>
            <span className="text-xl font-black text-slate-900">535 / 600 Hours</span>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="bg-white rounded-2xl p-1.5 border border-slate-200 shadow-xs flex gap-1 text-xs font-bold">
        <button
          onClick={() => setDashboardTab('overview')}
          className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
            dashboardTab === 'overview'
              ? 'bg-emerald-800 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Syllabus & Continuous Assessment Breakdown</span>
        </button>

        <button
          onClick={() => setDashboardTab('reading_list')}
          className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
            dashboardTab === 'reading_list'
              ? 'bg-emerald-800 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Prescribed Reading Lists & Textbooks</span>
        </button>

        <button
          onClick={() => setDashboardTab('assignments')}
          className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
            dashboardTab === 'assignments'
              ? 'bg-emerald-800 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Coursework & Case Submissions ({assignments.length})</span>
        </button>
      </div>

      {/* ================= VIEW 1: OVERVIEW & MODULE PROGRESS ================= */}
      {dashboardTab === 'overview' && (
        <div className="space-y-6">
          {/* SECTION 1: CGPA TRAJECTORY CHART (RECHARTS) */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-700" />
                  <h3 className="text-base font-extrabold text-slate-900">
                    CGPA Progression & Academic Standing Trajectory
                  </h3>
                </div>
                <p className="text-xs text-slate-500">
                  Semester-by-semester Grade Point Average (GPA) vs Cumulative (CGPA) performance curve.
                </p>
              </div>

              <div className="flex items-center gap-4 text-xs font-bold">
                <div className="flex items-center gap-1.5 text-emerald-800">
                  <span className="w-3 h-3 rounded-full bg-emerald-600 inline-block" />
                  <span>Semester GPA</span>
                </div>
                <div className="flex items-center gap-1.5 text-teal-800">
                  <span className="w-3 h-3 rounded-full bg-teal-800 inline-block" />
                  <span>Cumulative CGPA</span>
                </div>
                <div className="flex items-center gap-1.5 text-amber-800">
                  <span className="w-3 h-0.5 bg-amber-500 inline-block" />
                  <span>Distinction Cutoff (4.50)</span>
                </div>
              </div>
            </div>

            {/* Recharts Area/Line Chart */}
            <div className="h-64 sm:h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={CGPA_TREND_DATA} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gpaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="cgpaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0f766e" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#0f766e" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="semester" stroke="#64748b" fontSize={11} />
                  <YAxis domain={[3.5, 5.0]} stroke="#64748b" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px', border: 'none' }}
                    formatter={(value: any) => [`${value} / 5.00`, '']}
                  />
                  <Area type="monotone" dataKey="gpa" name="Semester GPA" stroke="#059669" strokeWidth={3} fillOpacity={1} fill="url(#gpaGradient)" />
                  <Area type="monotone" dataKey="cgpa" name="Cumulative CGPA" stroke="#0f766e" strokeWidth={2.5} strokeDasharray="4 4" fillOpacity={1} fill="url(#cgpaGradient)" />
                  <Line type="monotone" dataKey="distinctionLine" name="Distinction Threshold (4.50)" stroke="#f59e0b" strokeWidth={2} strokeDasharray="3 3" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* SECTION 2: MODULE-BY-MODULE PROGRESS CARDS */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-5">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-emerald-700" />
                  <span>Enrolled Course Modules & Continuous Assessment Breakdown</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Detailed tracking of syllabus progression, continuous assessment scores (CA1 + CA2), and clinical sessions.
                </p>
              </div>
              <span className="text-xs font-bold text-slate-500">Current Semester: 2025/2026 Second Semester</span>
            </div>

            <div className="space-y-4">
              {modules.map((m) => (
                <div
                  key={m.courseId}
                  className="p-5 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-emerald-300 hover:shadow-md transition-all space-y-4"
                >
                  {/* Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-black font-mono bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded-md">
                          {m.courseCode}
                        </span>
                        <span className="text-xs font-bold text-slate-500">({m.creditUnits} Credit Units)</span>
                        <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded font-bold">
                          Lecturer: {m.lecturerName}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-slate-900 text-sm">
                        {m.courseTitle}
                      </h4>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center">
                      <button
                        onClick={() => {
                          setSelectedReadingCourse(m.courseCode);
                          setDashboardTab('reading_list');
                        }}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Reading List</span>
                      </button>

                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block font-semibold">Projected Grade</span>
                        <span className="text-base font-black text-emerald-800 font-mono">
                          {m.currentEstimatedGrade} ({(m.ca1Score + m.ca2Score)}/40 CA)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Progress Meters */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1 text-xs">
                    {/* Syllabus Covered */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                        <span>Syllabus Covered</span>
                        <span className="font-bold text-slate-900">{m.syllabusCoveredPercent}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-emerald-600 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${m.syllabusCoveredPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* CA1 & CA2 Breakdown */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                        <span>Continuous Assessment (CA1 + CA2)</span>
                        <span className="font-bold text-emerald-800">{m.ca1Score + m.ca2Score} / 40 pts</span>
                      </div>
                      <div className="flex gap-1.5">
                        <div className="grow bg-slate-200 rounded-full h-2 overflow-hidden" title={`CA 1: ${m.ca1Score}/20`}>
                          <div className="bg-teal-600 h-2 rounded-full" style={{ width: `${(m.ca1Score / 20) * 100}%` }} />
                        </div>
                        <div className="grow bg-slate-200 rounded-full h-2 overflow-hidden" title={`CA 2: ${m.ca2Score}/20`}>
                          <div className="bg-sky-600 h-2 rounded-full" style={{ width: `${(m.ca2Score / 20) * 100}%` }} />
                        </div>
                      </div>
                    </div>

                    {/* Practical / Clinical Sessions */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                        <span>Practical & Clinical Hours</span>
                        <span className="font-bold text-slate-900">
                          {m.clinicalHoursLogged} / {m.clinicalHoursRequired} hrs
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, (m.clinicalHoursLogged / m.clinicalHoursRequired) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= VIEW 2: MODULE READING LISTS ================= */}
      {dashboardTab === 'reading_list' && (
        <ModuleReadingListView
          courseCode={selectedReadingCourse}
          onNavigateToLibrary={onNavigateToLibrary}
        />
      )}

      {/* ================= VIEW 3: ASSIGNMENTS & CLINICAL TASKS ================= */}
      {dashboardTab === 'assignments' && (
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-600" />
              <span>Upcoming Coursework, Case Studies & Assignment Submissions</span>
            </h3>
            <p className="text-xs text-slate-500">
              Submit assignments, case studies, and lab reports before institutional deadlines.
            </p>
          </div>

          {/* Filter Chips */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold self-start sm:self-auto">
            {(['all', 'pending', 'submitted', 'graded'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setSelectedFilter(f)}
                className={`px-3 py-1 rounded-lg capitalize transition-all ${
                  selectedFilter === f
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredAssignments.map((a) => {
            const isUploading = uploadingId === a.id;

            return (
              <div
                key={a.id}
                className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-emerald-300 hover:shadow-md transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-800">
                      {a.courseCode} • {a.points} Points
                    </span>

                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                      a.status === 'graded' ? 'bg-emerald-100 text-emerald-800' :
                      a.status === 'submitted' ? 'bg-sky-100 text-sky-800' :
                      a.status === 'overdue' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {a.status}
                    </span>
                  </div>

                  <h4 className="font-extrabold text-slate-900 text-xs sm:text-sm leading-snug">
                    {a.title}
                  </h4>

                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {a.description}
                  </p>
                </div>

                {/* Feedback / Grade Box */}
                {a.status === 'graded' && (
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-950 space-y-0.5">
                    <div className="flex justify-between font-bold">
                      <span>Grade Awarded:</span>
                      <span className="text-emerald-700 font-mono text-sm">{a.gradeScore} / {a.points} pts</span>
                    </div>
                    {a.lecturerRemarks && (
                      <p className="text-[11px] text-emerald-800 italic">
                        "{a.lecturerRemarks}"
                      </p>
                    )}
                  </div>
                )}

                {/* Submission CTA / Due date */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1 text-slate-500 text-[11px]">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Due: <strong>{a.dueDate}</strong></span>
                  </div>

                  {a.status === 'pending' && (
                    <button
                      onClick={() => handleSimulateSubmit(a.id)}
                      disabled={isUploading}
                      className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {isUploading ? (
                        <>
                          <div className="w-3 h-3 border-2 border-white border-t-transparent animate-spin rounded-full" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload & Submit</span>
                        </>
                      )}
                    </button>
                  )}

                  {a.status === 'submitted' && (
                    <span className="text-[11px] font-bold text-sky-700 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      Submitted on {a.submissionDate}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      )}
    </div>
  );
};
