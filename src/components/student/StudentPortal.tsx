import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Student,
  Course,
  PaymentTransaction,
  ClinicalLogbookEntry,
  CBTExam,
  CBTResult
} from '../../types';
import {
  GraduationCap,
  CreditCard,
  BookOpen,
  Stethoscope,
  Award,
  Calendar,
  FileCheck,
  Printer,
  CheckCircle2,
  AlertCircle,
  Clock,
  Plus,
  QrCode,
  ShieldCheck,
  FileText,
  User,
  ChevronRight,
  Sparkles,
  Download,
  Building2,
  DollarSign,
  UserCheck,
  MessageSquare,
  RotateCw,
  TrendingUp,
  LineChart as LineChartIcon,
  Calculator,
  Scan,
  Bot,
  Users,
  Search,
  Fingerprint,
  ScanFace,
  Bell,
  Star,
  CheckSquare,
  BookMarked,
  LayoutDashboard
} from 'lucide-react';
import { QRCodeDisplay } from '../common/QRCodeDisplay';
import { OfficialSealLogo } from '../common/OfficialSealLogo';
import { CBTExamEngine } from '../cbt/CBTExamEngine';
import { ExamScheduleView } from './ExamScheduleView';
import { CourseProgressDashboard } from './CourseProgressDashboard';
import { GpaAnalyticsVisualizer } from './GpaAnalyticsVisualizer';
import { TranscriptRequestModule } from './TranscriptRequestModule';
import { FeeManagementLedger } from './FeeManagementLedger';
import { OnlineCourseRegistration } from './OnlineCourseRegistration';
import { AttendanceDashboardView } from './AttendanceDashboardView';
import { SuggestionGrievanceBox } from './SuggestionGrievanceBox';
import { FacilityReservationView } from '../facilities/FacilityReservationView';
import { DigitalIDCardModal } from './DigitalIDCardModal';
import { RemitaPaymentModal } from '../remita/RemitaPaymentModal';
import { AiCourseRecommendations } from './AiCourseRecommendations';
import { SemesterGpaCalculator } from './SemesterGpaCalculator';
import { SmartAlertsBar } from './SmartAlertsBar';
import { PeerTutoringPortal } from './PeerTutoringPortal';
import { DocumentScannerUtility } from '../common/DocumentScannerUtility';
import { CampusAiAssistantView } from '../ai/CampusAiAssistantView';
import { BiometricSecurityManager } from '../auth/BiometricSecurityManager';
import { StudyGroupsHub } from './StudyGroupsHub';
import { AnonymousModuleFeedbackSurvey } from './AnonymousModuleFeedbackSurvey';
import { ModuleReadingListView } from './ModuleReadingListView';
import { GradeNotificationSystem } from './GradeNotificationSystem';
import { WeeklySchedulePrintModal } from './WeeklySchedulePrintModal';
import { PracticalPostingView } from './PracticalPostingView';
import { StudentDashboard } from './StudentDashboard';
import { RegistrationAdmissionSlipModal } from './RegistrationAdmissionSlipModal';
import confetti from 'canvas-confetti';

interface StudentPortalProps {
  onNavigate: (view: string) => void;
}

export const StudentPortal: React.FC<StudentPortalProps> = ({ onNavigate }) => {
  const { user, studentProfile, refreshProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'dashboard' | 'slip' | 'practicals' | 'gpa' | 'recs' | 'calculator' | 'tutoring' | 'study_groups' | 'feedback' | 'reading_list' | 'notifications' | 'scanner' | 'ai_assistant' | 'biometrics' | 'progress' | 'attendance' | 'courses' | 'results' | 'finance' | 'clinicals' | 'cbt' | 'exams' | 'facilities' | 'grievance' | 'transcript' | 'idcard' | 'requests'>('overview');
  const [digitalIdModalOpen, setDigitalIdModalOpen] = useState(false);
  const [weeklyScheduleModalOpen, setWeeklyScheduleModalOpen] = useState(false);
  const [statusSlipModalOpen, setStatusSlipModalOpen] = useState(false);
  const [statusSlipType, setStatusSlipType] = useState<'registration' | 'admission'>('registration');
  const [idCardFlipped, setIdCardFlipped] = useState(false);

  const [portalData, setPortalData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // CBT test taking state
  const [activeExam, setActiveExam] = useState<CBTExam | null>(null);

  // Remita Payment Modal state
  const [remitaPaymentFee, setRemitaPaymentFee] = useState<{ item: string; amount: number } | null>(null);

  // New Clinical Entry Modal State
  const [showClinicalModal, setShowClinicalModal] = useState(false);
  const [clinicalForm, setClinicalForm] = useState({
    hospital: 'Aminu Kano Teaching Hospital (AKTH)',
    ward: 'Female Medical / Surgical Ward',
    procedureName: 'Intravenous Cannulation & Fluid Infusion',
    patientAgeCategory: 'Adult',
    reflectionNotes: 'Successfully performed aseptic cannulation on 42-year old post-operative patient under supervision.'
  });

  // Payment modal state
  const [payingFee, setPayingFee] = useState<any | null>(null);
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  // Document request form
  const [requestDocType, setRequestDocType] = useState('Official Academic Transcript');
  const [requestDestination, setRequestDestination] = useState('Nursing & Midwifery Council of Nigeria (NMCN)');
  const [docRequestSuccess, setDocRequestSuccess] = useState(false);

  const fetchStudentData = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/student/${user.id}`);
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        setPortalData(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentData();
  }, [user]);

  const handleCreateClinicalEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentProfile) return;

    try {
      const res = await fetch('/api/clinical/create-entry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: studentProfile.id,
          studentName: studentProfile.fullName,
          matricNumber: studentProfile.matricNumber,
          ...clinicalForm
        })
      });

      if (res.ok) {
        setShowClinicalModal(false);
        fetchStudentData();
        confetti({ particleCount: 60, spread: 60 });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleProcessPayment = async () => {
    if (!payingFee || !studentProfile) return;
    setPaymentProcessing(true);

    try {
      const res = await fetch('/api/finance/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: studentProfile.id,
          studentName: studentProfile.fullName,
          matricNumber: studentProfile.matricNumber,
          feeItem: payingFee.item,
          amount: payingFee.amount,
          academicSession: studentProfile.academicSession
        })
      });

      if (res.ok) {
        setPayingFee(null);
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        fetchStudentData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setPaymentProcessing(false);
    }
  };

  const handleDocumentRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setDocRequestSuccess(true);
    setTimeout(() => setDocRequestSuccess(false), 5000);
  };

  const student = portalData?.student || studentProfile;
  const programme = portalData?.programme;
  const department = portalData?.department;

  if (loading && !student) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-semibold text-slate-600">Loading Student Information System...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-100 min-h-screen pb-16">
      {/* CBT Modal */}
      {activeExam && student && (
        <CBTExamEngine
          exam={activeExam}
          studentId={student.id}
          onFinish={(result) => {
            fetchStudentData();
          }}
          onClose={() => setActiveExam(null)}
        />
      )}

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Student Profile Identity Banner */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 rounded-2xl p-6 sm:p-8 text-white shadow-md border border-slate-800">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
              <img
                src={student?.passportUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80'}
                alt={student?.fullName}
                className="w-24 h-24 rounded-2xl object-cover border-2 border-emerald-400/80 shadow-md"
                referrerPolicy="no-referrer"
              />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase">
                    {student?.level} • Active Student
                  </span>
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700">
                    {student?.matricNumber}
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-white">
                  {student?.fullName}
                </h1>
                <p className="text-xs text-emerald-300 font-medium">
                  {programme?.name || 'ND Nursing Science'} ({department?.name || 'Department of Nursing Sciences'})
                </p>
                <p className="text-[11px] text-slate-400">
                  NMCN Index No: <span className="font-mono text-slate-200 font-semibold">{student?.indexingNumber || 'NMCN/2025/KNO/992'}</span> • Session: {student?.academicSession || '2025/2026'}
                </p>
              </div>
            </div>

            {/* Quick CGPA / Standing Card */}
            <div 
              onClick={() => setActiveTab('gpa')}
              className="flex items-center justify-center gap-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-emerald-400/40 p-4 rounded-xl backdrop-blur-xs cursor-pointer transition-all group"
              title="Click to view full GPA & CGPA progress analytics"
            >
              <div className="text-center px-3 border-r border-white/10">
                <p className="text-[10px] uppercase text-slate-400 font-semibold group-hover:text-emerald-300 transition-colors flex items-center justify-center gap-1">
                  Cumulative GPA <TrendingUp className="w-3 h-3 text-emerald-400" />
                </p>
                <p className="text-2xl font-black text-emerald-400 mt-0.5">{student?.cgpa?.toFixed(2) || '4.85'}</p>
                <span className="text-[10px] text-emerald-300 font-semibold">First Class / Distinction</span>
              </div>
              <div className="text-center px-3">
                <p className="text-[10px] uppercase text-slate-400 font-semibold">Academic Standing</p>
                <p className="text-xs font-bold text-white uppercase mt-1.5">{student?.academicStanding || 'Good Standing'}</p>
                <span className="text-[10px] text-slate-400">Semester {student?.currentSemester || 1} • View Trends →</span>
              </div>
            </div>
          </div>

          {/* Quick Registry Slips & Credentials Toolbar */}
          <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-300 font-medium">
              <Printer className="w-4 h-4 text-emerald-400" />
              <span>Official Student Slips:</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  setStatusSlipType('registration');
                  setStatusSlipModalOpen(true);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                title="Generate & Print Semester Course Registration Form (CRF)"
              >
                <BookOpen className="w-3.5 h-3.5 text-emerald-300" />
                <span>Print Course Registration Slip (CRF)</span>
              </button>

              <button
                onClick={() => {
                  setStatusSlipType('admission');
                  setStatusSlipModalOpen(true);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                title="Generate & Print Provisional Admission Status Slip"
              >
                <Award className="w-3.5 h-3.5 text-emerald-400" />
                <span>Print Admission Status Slip</span>
              </button>

              <button
                onClick={() => setDigitalIdModalOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-slate-300 font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Digital ID</span>
              </button>

              <button
                onClick={() => setWeeklyScheduleModalOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-slate-300 font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Timetable Schedule</span>
              </button>
            </div>
          </div>
        </div>

        {/* Smart Alerts Priority Bar */}
        {student && (
          <SmartAlertsBar
            student={student}
            onNavigateToTab={(tab) => setActiveTab(tab as any)}
          />
        )}

        {/* Portal Navigation Tabs */}
        <div className="bg-white rounded-xl p-1.5 border border-slate-200 shadow-xs flex overflow-x-auto gap-1 text-xs font-bold">
          {[
            { id: 'overview', label: 'Dashboard & Overview', icon: <LayoutDashboard className="w-4 h-4 text-emerald-600" /> },
            { id: 'slip', label: 'Print Status Slips', icon: <Printer className="w-4 h-4 text-emerald-600" /> },
            { id: 'study_groups', label: 'Study Groups Hub', icon: <Users className="w-4 h-4 text-emerald-600" /> },
            { id: 'reading_list', label: 'Reading Lists & Books', icon: <BookMarked className="w-4 h-4 text-sky-600" /> },
            { id: 'notifications', label: 'Grade Alerts & Feed', icon: <Bell className="w-4 h-4 text-amber-600" /> },
            { id: 'feedback', label: 'Course Feedback Survey', icon: <Star className="w-4 h-4 text-violet-600" /> },
            { id: 'progress', label: 'Course Progress', icon: <BookOpen className="w-4 h-4" /> },
            { id: 'gpa', label: 'GPA Analytics', icon: <TrendingUp className="w-4 h-4" /> },
            { id: 'calculator', label: 'GPA Calculator', icon: <Calculator className="w-4 h-4" /> },
            { id: 'recs', label: 'AI Course Advisor', icon: <Sparkles className="w-4 h-4" /> },
            { id: 'ai_assistant', label: 'AI Campus Assistant', icon: <Bot className="w-4 h-4" /> },
            { id: 'tutoring', label: 'Peer Tutoring Hub', icon: <Users className="w-4 h-4" /> },
            { id: 'exams', label: 'Exam Schedule', icon: <Calendar className="w-4 h-4" /> },
            { id: 'attendance', label: 'Attendance Meter', icon: <UserCheck className="w-4 h-4" /> },
            { id: 'courses', label: 'Course Registration', icon: <BookOpen className="w-4 h-4" /> },
            { id: 'results', label: 'Transcripts & Results', icon: <Award className="w-4 h-4" /> },
            { id: 'transcript', label: 'Transcript Request', icon: <FileText className="w-4 h-4" /> },
            { id: 'finance', label: 'Bursary & Payments', icon: <DollarSign className="w-4 h-4" /> },
            { id: 'clinicals', label: 'Hospital Logbook', icon: <Stethoscope className="w-4 h-4" /> },
            { id: 'practicals', label: 'Practical Postings (CHEW)', icon: <Building2 className="w-4 h-4 text-emerald-600" /> },
            { id: 'cbt', label: 'CBT Exam Center', icon: <Clock className="w-4 h-4" /> },
            { id: 'facilities', label: 'Facility Booking', icon: <Building2 className="w-4 h-4" /> },
            { id: 'biometrics', label: 'Biometrics & Passkeys', icon: <Fingerprint className="w-4 h-4 text-emerald-700" /> },
            { id: 'scanner', label: 'Document Scanner', icon: <Scan className="w-4 h-4" /> },
            { id: 'grievance', label: 'Suggestion Box', icon: <MessageSquare className="w-4 h-4" /> },
            { id: 'idcard', label: 'Digital Student ID', icon: <QrCode className="w-4 h-4" /> },
            { id: 'requests', label: 'Document Requests', icon: <FileCheck className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${activeTab === tab.id ? 'bg-emerald-800 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* ================= DEDICATED DASHBOARD TAB ================= */}
        {activeTab === 'dashboard' && student && (
          <StudentDashboard
            student={student}
            portalData={portalData}
            onNavigateTab={(tab) => {
              if (tab === 'eclass' || tab === 'eclass_portal') {
                onNavigate('eclass_portal');
              } else {
                setActiveTab(tab as any);
              }
            }}
            onRefresh={fetchStudentData}
            onOpenSlipModal={(type) => {
              setStatusSlipType(type);
              setStatusSlipModalOpen(true);
            }}
          />
        )}

        {/* ================= DEDICATED SLIP GENERATION & PRINT TAB ================= */}
        {activeTab === 'slip' && student && (
          <div className="space-y-6">
            <div className="bg-emerald-900 text-white p-6 rounded-2xl border border-emerald-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-700 text-[10px] font-mono font-bold uppercase">
                    Direct Browser Printing
                  </span>
                  <span className="text-xs text-emerald-200">A4 Optimized Layout</span>
                </div>
                <h2 className="text-xl font-black">Official Student Registration & Admission Slips</h2>
                <p className="text-xs text-emerald-100 max-w-2xl">
                  Generate print-ready Course Registration Forms (CRF) and verified Provisional Admission Status Slips with official college seals, QR security tokens, and registry endorsements.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    setStatusSlipType('registration');
                    setStatusSlipModalOpen(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white text-emerald-950 hover:bg-emerald-50 text-xs font-black flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-emerald-800" />
                  <span>Open Registration Slip (CRF)</span>
                </button>

                <button
                  onClick={() => {
                    setStatusSlipType('admission');
                    setStatusSlipModalOpen(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-2 border border-emerald-600 transition-colors cursor-pointer"
                >
                  <Award className="w-4 h-4 text-emerald-300" />
                  <span>Open Admission Status Slip</span>
                </button>
              </div>
            </div>

            {/* Quick Helper Guide */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div 
                onClick={() => {
                  setStatusSlipType('registration');
                  setStatusSlipModalOpen(true);
                }}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 hover:border-emerald-500 hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                    Harmattan 2025/2026
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                  Course Registration Form (CRF Slip)
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Contains your registered academic load ({portalData?.courses?.length || 6} courses), credit units, academic advisor signature slot, HOD clearance, and digital registry barcode.
                </p>
                <div className="pt-2 flex items-center justify-between text-xs font-bold text-emerald-800">
                  <span>Generate & Print CRF →</span>
                  <Printer className="w-4 h-4" />
                </div>
              </div>

              <div 
                onClick={() => {
                  setStatusSlipType('admission');
                  setStatusSlipModalOpen(true);
                }}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 hover:border-emerald-500 hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
                    <Award className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                    Admitted & Indexed
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 group-hover:text-teal-800 transition-colors">
                  Provisional Admission Status & Clearance Slip
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Official verification slip displaying candidate admission standing, O'Level clearance status, medical fitness certificate, Remita tuition receipts, and registrar stamp.
                </p>
                <div className="pt-2 flex items-center justify-between text-xs font-bold text-teal-800">
                  <span>Generate & Print Admission Slip →</span>
                  <Printer className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 1: OVERVIEW ================= */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Student Dashboard: At-a-Glance Semester GPA, Upcoming Assignments & Course Announcements */}
            {student && (
              <StudentDashboard
                student={student}
                portalData={portalData}
                onNavigateTab={(tab) => {
                  if (tab === 'eclass' || tab === 'eclass_portal') {
                    onNavigate('eclass_portal');
                  } else {
                    setActiveTab(tab as any);
                  }
                }}
                onRefresh={fetchStudentData}
                onOpenSlipModal={(type) => {
                  setStatusSlipType(type);
                  setStatusSlipModalOpen(true);
                }}
              />
            )}
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-semibold uppercase tracking-wider">Registered Courses</span>
                  <BookOpen className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-2xl font-black text-slate-900">
                  {portalData?.courses?.length || 6} Courses
                </p>
                <p className="text-xs text-emerald-700 font-medium">17 Total Credit Units</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-semibold uppercase tracking-wider">Clinical Postings</span>
                  <Stethoscope className="w-4 h-4 text-teal-600" />
                </div>
                <p className="text-2xl font-black text-slate-900">
                  {portalData?.logbookEntries?.length || 2} Logged
                </p>
                <p className="text-xs text-teal-700 font-medium">Aminu Kano Teaching Hosp.</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-semibold uppercase tracking-wider">Bursary Status</span>
                  <CreditCard className="w-4 h-4 text-indigo-600" />
                </div>
                <p className="text-2xl font-black text-emerald-700">Cleared (Paid)</p>
                <p className="text-xs text-slate-500">Receipt: REC-2025-00812</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-semibold uppercase tracking-wider">Upcoming CBT</span>
                  <Clock className="w-4 h-4 text-amber-600" />
                </div>
                <p className="text-2xl font-black text-slate-900">
                  {portalData?.availableExams?.length || 1} Ready
                </p>
                <p className="text-xs text-amber-700 font-medium">Mid-Semester Test Active</p>
              </div>
            </div>

            {/* Timetable & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Lecture & Clinical Schedule */}
              <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-slate-900 text-base">Weekly Academic & Clinical Timetable</h2>
                    <p className="text-xs text-slate-500">Semester 1 lecture halls and hospital rotation venues</p>
                  </div>
                  <span className="text-xs font-bold bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-full border border-emerald-200">
                    Week 8 Active
                  </span>
                </div>

                <div className="divide-y divide-slate-100 text-xs">
                  {[
                    { day: 'Monday (08:00 - 10:00)', code: 'NUR 101', title: 'Foundations of Nursing Practice I', venue: 'Gerawa Lecture Theatre A', type: 'Lecture' },
                    { day: 'Tuesday (09:00 - 12:00)', code: 'ANA 101', title: 'Gross Anatomy & Histology I', venue: 'Anatomy Dissection Lab', type: 'Practical Lab' },
                    { day: 'Wednesday (08:00 - 14:00)', code: 'CLN 101', title: 'Hospital Ward Preceptorship', venue: 'Aminu Kano Teaching Hospital (AKTH)', type: 'Hospital Rotation' },
                    { day: 'Thursday (10:00 - 12:00)', code: 'PHS 101', title: 'Medical Physiology & Biophysics', venue: 'Health Tech Complex Room 4', type: 'Lecture' },
                    { day: 'Friday (08:00 - 11:00)', code: 'CHM 101', title: 'Medical Biochemistry & Nutrition', venue: 'Biochemistry Lab 2', type: 'Practical Lab' }
                  ].map((sch, i) => (
                    <div key={i} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 text-[10px]">
                            {sch.code}
                          </span>
                          <span className="font-bold text-slate-900">{sch.title}</span>
                        </div>
                        <p className="text-slate-500 text-[11px]">{sch.venue}</p>
                      </div>
                      <div className="text-right sm:shrink-0">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${sch.type.includes('Hospital') ? 'bg-rose-100 text-rose-800' : sch.type.includes('Lab') ? 'bg-sky-100 text-sky-800' : 'bg-slate-100 text-slate-700'}`}>
                          {sch.type}
                        </span>
                        <p className="text-[11px] text-slate-600 font-medium mt-0.5">{sch.day}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Document & Action Card */}
              <div className="lg:col-span-4 space-y-4">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                  <h3 className="font-bold text-slate-900 text-sm">Quick Services & Downloads</h3>
                  <div className="space-y-2 text-xs">
                    <button
                      onClick={() => {
                        setStatusSlipType('registration');
                        setStatusSlipModalOpen(true);
                      }}
                      className="w-full text-left p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 font-bold text-emerald-950 flex items-center justify-between transition-colors shadow-2xs"
                    >
                      <div className="flex items-center gap-2">
                        <Printer className="w-4 h-4 text-emerald-700" />
                        <span>Print Registration Slip (CRF)</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-200/80 text-emerald-900">
                        Print Ready
                      </span>
                    </button>

                    <button
                      onClick={() => {
                        setStatusSlipType('admission');
                        setStatusSlipModalOpen(true);
                      }}
                      className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 font-bold text-slate-900 flex items-center justify-between transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-teal-700" />
                        <span>Print Admission Status Slip</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>

                    <button
                      onClick={() => setActiveTab('results')}
                      className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 font-semibold text-slate-800 flex items-center justify-between transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-emerald-600" />
                        <span>Print Statement of Results</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>

                    <button
                      onClick={() => setActiveTab('courses')}
                      className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 font-semibold text-slate-800 flex items-center justify-between transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-teal-600" />
                        <span>Download Course Form</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>

                    <button
                      onClick={() => setActiveTab('finance')}
                      className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 font-semibold text-slate-800 flex items-center justify-between transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-indigo-600" />
                        <span>Bursary Official Receipts</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>

                    <button
                      onClick={() => setActiveTab('idcard')}
                      className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 font-semibold text-slate-800 flex items-center justify-between transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <QrCode className="w-4 h-4 text-slate-700" />
                        <span>Print Digital Student ID</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>
                  </div>
                </div>

                {/* GPA Progress Quick Access Card in Overview */}
                <div className="bg-gradient-to-br from-emerald-950 to-slate-950 p-5 rounded-2xl border border-emerald-800/80 text-white space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase text-emerald-400 tracking-wider flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5" /> GPA Longitudinal Velocity
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-900/60 px-2 py-0.5 rounded border border-emerald-700/50">
                      4.85 CGPA
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Your semester Grade Point Average (SGPA) trend line demonstrates consistent first-class distinction growth (+0.24 velocity).
                  </p>
                  <button
                    onClick={() => setActiveTab('gpa')}
                    className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    <span>Open Visual GPA Analytics</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* GPA Analytics Visualizer Widget on Overview */}
            <div className="pt-2">
              <GpaAnalyticsVisualizer
                student={student}
                programmeName={programme?.name}
              />
            </div>
          </div>
        )}

        {/* ================= TAB: DEDICATED GPA VISUAL ANALYTICS ================= */}
        {activeTab === 'gpa' && student && (
          <div className="space-y-6">
            <GpaAnalyticsVisualizer
              student={student}
              programmeName={programme?.name}
            />
          </div>
        )}

        {/* ================= TAB: SEMESTER GPA & CGPA CALCULATOR ================= */}
        {activeTab === 'calculator' && student && (
          <div className="space-y-6">
            <SemesterGpaCalculator student={student} />
          </div>
        )}

        {/* ================= TAB: AI COURSE RECOMMENDATIONS ================= */}
        {activeTab === 'recs' && student && (
          <div className="space-y-6">
            <AiCourseRecommendations
              student={student}
              results={portalData?.results || []}
              onSelectCourseForRegistration={() => setActiveTab('courses')}
            />
          </div>
        )}

        {/* ================= TAB: AI CAMPUS ASSISTANT (GEMINI) ================= */}
        {activeTab === 'ai_assistant' && (
          <div className="space-y-6">
            <CampusAiAssistantView
              student={student}
              onNavigateToTab={(tab) => setActiveTab(tab as any)}
            />
          </div>
        )}

        {/* ================= TAB: PEER TUTORING HUB ================= */}
        {activeTab === 'tutoring' && student && (
          <div className="space-y-6">
            <PeerTutoringPortal student={student} />
          </div>
        )}

        {/* ================= TAB: STUDY GROUPS HUB ================= */}
        {activeTab === 'study_groups' && student && (
          <div className="space-y-6">
            <StudyGroupsHub student={student} />
          </div>
        )}

        {/* ================= TAB: MODULE READING LISTS & DIGITAL TEXTBOOKS ================= */}
        {activeTab === 'reading_list' && (
          <div className="space-y-6">
            <ModuleReadingListView onNavigateToLibrary={(query) => onNavigate('library')} />
          </div>
        )}

        {/* ================= TAB: AUTOMATED GRADE NOTIFICATIONS & ALERTS ================= */}
        {activeTab === 'notifications' && student && (
          <div className="space-y-6">
            <GradeNotificationSystem student={student} />
          </div>
        )}

        {/* ================= TAB: ANONYMOUS MODULE FEEDBACK SURVEY ================= */}
        {activeTab === 'feedback' && student && (
          <div className="space-y-6">
            <AnonymousModuleFeedbackSurvey student={student} />
          </div>
        )}

        {/* ================= TAB: DOCUMENT SCANNER & PDF CONVERTER ================= */}
        {activeTab === 'scanner' && (
          <div className="space-y-6">
            <DocumentScannerUtility />
          </div>
        )}

        {/* ================= TAB 2: COURSE REGISTRATION ================= */}
        {activeTab === 'courses' && student && (
          <OnlineCourseRegistration
            student={student}
            programme={programme}
            department={department}
            onRegistrationComplete={() => fetchStudentData()}
          />
        )}

        {/* ================= TAB 3: ACADEMIC TRANSCRIPTS & RESULTS ================= */}
        {activeTab === 'results' && student && (
          <TranscriptRequestModule student={student} programme={programme} />
        )}

        {/* ================= TAB 4: BURSARY & FINANCE ================= */}
        {activeTab === 'finance' && student && (
          <FeeManagementLedger
            student={student}
            programme={programme}
            department={department}
            transactions={portalData?.transactions || []}
            onRefresh={fetchStudentData}
          />
        )}

        {/* ================= TAB 5: CLINICAL NURSING LOGBOOK ================= */}
        {activeTab === 'clinicals' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Hospital Clinical Practice Logbook</h2>
                  <p className="text-xs text-slate-500">NMCN Accredited Bedside Nursing & Midwifery Procedure Tracker</p>
                </div>

                <button
                  onClick={() => setShowClinicalModal(true)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 self-start shadow-xs transition-colors"
                >
                  <Plus className="w-4 h-4" /> Log New Bedside Procedure
                </button>
              </div>

              {/* Logbook entries */}
              <div className="space-y-4">
                {portalData?.logbookEntries?.map((log: ClinicalLogbookEntry) => (
                  <div
                    key={log.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-emerald-300 transition-all space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 uppercase font-mono">
                            {log.hospital}
                          </span>
                          <span className="text-xs font-semibold text-slate-600">
                            {log.ward}
                          </span>
                        </div>
                        <h3 className="font-bold text-slate-900 text-sm">{log.procedureName}</h3>
                      </div>

                      <div className="flex items-center gap-2">
                        {log.verifiedBySupervisor ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verified by {log.supervisorName}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                            <Clock className="w-3.5 h-3.5" /> Pending Preceptor Signature
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 italic bg-white p-3 rounded-lg border border-slate-100">
                      "{log.reflectionNotes}"
                    </p>

                    <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-200/60">
                      <span>Patient Category: <strong>{log.patientAgeCategory}</strong></span>
                      <span>Logged on: {log.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal for adding procedure */}
            {showClinicalModal && (
              <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-4 border border-slate-200">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                    <h3 className="font-bold text-slate-900 text-base">Record Hospital Clinical Procedure</h3>
                    <button onClick={() => setShowClinicalModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                  </div>

                  <form onSubmit={handleCreateClinicalEntry} className="space-y-4 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Hospital / Clinical Center *</label>
                      <select
                        value={clinicalForm.hospital}
                        onChange={e => setClinicalForm({ ...clinicalForm, hospital: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                      >
                        <option>Aminu Kano Teaching Hospital (AKTH)</option>
                        <option>Murtala Muhammad Specialist Hospital (MMSH)</option>
                        <option>Muhammad Abdullahi Wase Teaching Hospital (Nassarawa)</option>
                        <option>Kano State Primary Health Care Clinic</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Ward / Unit *</label>
                        <input
                          type="text"
                          required
                          value={clinicalForm.ward}
                          onChange={e => setClinicalForm({ ...clinicalForm, ward: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Patient Age Category</label>
                        <select
                          value={clinicalForm.patientAgeCategory}
                          onChange={e => setClinicalForm({ ...clinicalForm, patientAgeCategory: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                        >
                          <option>Adult</option>
                          <option>Pediatric / Child</option>
                          <option>Neonatal / Infant</option>
                          <option>Geriatric / Elderly</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Procedure Performed / Observed *</label>
                      <input
                        type="text"
                        required
                        value={clinicalForm.procedureName}
                        onChange={e => setClinicalForm({ ...clinicalForm, procedureName: e.target.value })}
                        placeholder="e.g. Aseptic Surgical Wound Dressing & Suture Removal"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Clinical Reflection & Notes *</label>
                      <textarea
                        rows={3}
                        required
                        value={clinicalForm.reflectionNotes}
                        onChange={e => setClinicalForm({ ...clinicalForm, reflectionNotes: e.target.value })}
                        placeholder="Describe aseptic steps, patient response, and supervisor guidance..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-300"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl"
                    >
                      Save to Logbook for Supervisor Verification
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 5b: PRACTICAL POSTINGS (LEVEL 100 CHEW) ================= */}
        {activeTab === 'practicals' && (
          <PracticalPostingView
            currentStudentRegistrationNo={student?.matricNumber || 'RIGCHEST/25A/CHEW/033'}
            currentStudentName={student?.fullName || 'Aisha Hamza Umar'}
          />
        )}

        {/* ================= TAB 6: CBT EXAM CENTER ================= */}
        {activeTab === 'cbt' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Computer-Based Testing (CBT) Center</h2>
              <p className="text-xs text-slate-500">Live timed continuous assessment & semester examinations</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {portalData?.availableExams?.map((exam: CBTExam) => (
                <div
                  key={exam.id}
                  className="p-6 rounded-2xl border-2 border-emerald-500/30 bg-slate-50 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase bg-emerald-900 text-emerald-300 px-2 py-0.5 rounded font-mono">
                        {exam.courseCode}
                      </span>
                      <span className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-emerald-700" /> {exam.durationMinutes} Minutes
                      </span>
                    </div>

                    <h3 className="font-black text-slate-900 text-base">{exam.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{exam.instructions}</p>

                    <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-600 space-y-1">
                      <p>Total Questions: <strong>{exam.questions.length} Questions</strong></p>
                      <p>Pass Mark: <strong>{exam.passPercentage}%</strong></p>
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveExam(exam)}
                    className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
                  >
                    <span>Start CBT Test Now</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB: ATTENDANCE DASHBOARD ================= */}
        {activeTab === 'attendance' && (
          <AttendanceDashboardView onNavigate={onNavigate} />
        )}

        {/* ================= TAB: COURSE PROGRESS & CGPA ANALYTICS ================= */}
        {activeTab === 'progress' && student && (
          <CourseProgressDashboard student={student} programme={programme} />
        )}

        {/* ================= TAB: TRANSCRIPT REQUEST & TRACKING ================= */}
        {activeTab === 'transcript' && student && (
          <TranscriptRequestModule student={student} programme={programme} />
        )}

        {/* ================= TAB: EXAM SCHEDULE & TIMETABLE ================= */}
        {activeTab === 'exams' && (
          <ExamScheduleView student={student} programme={programme} />
        )}

        {/* ================= TAB: FACILITY RESERVATION ================= */}
        {activeTab === 'facilities' && (
          <FacilityReservationView onNavigate={onNavigate} userRole="student" />
        )}

        {/* ================= TAB: SUGGESTION & GRIEVANCE BOX ================= */}
        {activeTab === 'grievance' && (
          <SuggestionGrievanceBox />
        )}

        {/* ================= TAB 7: DIGITAL STUDENT ID ================= */}
        {activeTab === 'idcard' && student && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-black text-slate-900">Official Digital Student Identification Pass</h2>
                <p className="text-xs text-slate-500">Biometrically indexed for hospital clinical postings, CBT exams, and campus turnstile access</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setDigitalIdModalOpen(true)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <QrCode className="w-4 h-4" /> Fullscreen Pass & Simulator
                </button>
                <button
                  onClick={() => window.print()}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 transition-colors"
                >
                  <Printer className="w-4 h-4" /> Print ID Card
                </button>
              </div>
            </div>

            {/* Interactive 3D Digital Student Card */}
            <div className="flex flex-col items-center justify-center space-y-4">
              <div
                className="w-full max-w-[440px] aspect-[1.58/1] relative select-none cursor-pointer transition-transform hover:scale-[1.02]"
                onClick={() => setIdCardFlipped(!idCardFlipped)}
              >
                {!idCardFlipped ? (
                  /* FRONT */
                  <div className="w-full h-full rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-emerald-950 text-white p-5 shadow-2xl border-2 border-emerald-400/50 relative overflow-hidden flex flex-col justify-between">
                    <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:12px_12px] opacity-10 pointer-events-none" />
                    
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-emerald-500/30 pb-2 relative z-10">
                      <div className="flex items-center gap-2">
                        <OfficialSealLogo size="sm" />
                        <div>
                          <h4 className="font-black text-[11px] text-white uppercase tracking-tight leading-none">
                            Richest Gerawa College
                          </h4>
                          <p className="text-[8.5px] font-bold text-emerald-300 uppercase tracking-wider leading-tight">
                            Of Health Sciences & Technology Kano
                          </p>
                        </div>
                      </div>
                      <span className="text-[8px] font-black uppercase text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-500/50">
                        STUDENT SMART PASS
                      </span>
                    </div>

                    {/* Body */}
                    <div className="grid grid-cols-12 gap-3 items-center relative z-10 my-auto">
                      <div className="col-span-4 flex flex-col items-center">
                        <div className="w-20 h-24 rounded-2xl overflow-hidden border-2 border-emerald-400 shadow-md bg-slate-800">
                          <img
                            src={student.passportUrl}
                            alt={student.fullName}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <span className="text-[8px] font-black text-emerald-300 mt-1 uppercase">
                          LEVEL {student.level}
                        </span>
                      </div>

                      <div className="col-span-5 space-y-1">
                        <div>
                          <span className="text-[7.5px] text-slate-400 uppercase font-semibold">Student Name</span>
                          <p className="font-black text-xs text-white uppercase leading-tight truncate">
                            {student.fullName}
                          </p>
                        </div>
                        <div>
                          <span className="text-[7.5px] text-slate-400 uppercase font-semibold">Matric No</span>
                          <p className="font-mono font-bold text-[11px] text-emerald-300 leading-none">
                            {student.matricNumber}
                          </p>
                        </div>
                        <div>
                          <span className="text-[7.5px] text-slate-400 uppercase font-semibold">Programme</span>
                          <p className="font-bold text-[9px] text-slate-200 leading-tight">
                            {programme?.name || 'ND Nursing Science'}
                          </p>
                        </div>
                        <div className="flex gap-2 text-[8px] text-slate-300 pt-0.5">
                          <span>Blood: <strong className="text-white">{student.bloodGroup || 'O+'}</strong></span>
                          <span>Genotype: <strong className="text-white">{student.genotype || 'AA'}</strong></span>
                        </div>
                      </div>

                      <div className="col-span-3 flex flex-col items-center justify-center">
                        <div className="p-1 bg-white rounded-xl shadow-md">
                          <QRCodeDisplay text={`RGCHST:${student.matricNumber}:${student.fullName}`} size={64} />
                        </div>
                        <span className="text-[7px] text-slate-400 font-mono mt-1">SCAN ACCESS</span>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between text-[8px] text-slate-400 border-t border-emerald-500/20 pt-1.5 relative z-10">
                      <span>Serial: <strong className="font-mono text-slate-300">RIG-ID-2026-98124</strong></span>
                      <span className="text-emerald-400 font-bold">2026/2027 Session</span>
                      <span>Exp: <strong className="text-slate-300">AUG 2027</strong></span>
                    </div>
                  </div>
                ) : (
                  /* BACK */
                  <div className="w-full h-full rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white p-5 shadow-2xl border-2 border-slate-700 relative overflow-hidden flex flex-col justify-between">
                    <div className="h-6 w-full bg-slate-900 rounded -mx-1" />
                    <div className="space-y-1 text-[8.5px] text-slate-300 leading-relaxed">
                      <p className="font-bold text-white uppercase text-[9px]">
                        Terms & Conditions of Identification:
                      </p>
                      <p>
                        1. Property of Richest Gerawa College of Health Sciences and Technology Kano.
                      </p>
                      <p>
                        2. Must be presented upon request during CBT Exams, Clinical Hospital Rotations, and Turnstiles.
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-800 pt-2 text-[8px]">
                      <div>
                        <span className="text-slate-400">Security Hotline:</span>
                        <p className="font-bold text-emerald-400">+234 803 123 4567</p>
                      </div>
                      <div className="text-right">
                        <div className="font-serif italic font-bold text-slate-200 text-[10px]">
                          H. S. Danbaba
                        </div>
                        <span className="text-[7px] text-slate-400 block uppercase">Registrar Signature</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIdCardFlipped(!idCardFlipped)}
                  className="px-4 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Flip Card ({idCardFlipped ? 'Show Front' : 'Show Back'})</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Digital ID Card Fullscreen Modal */}
        <DigitalIDCardModal
          isOpen={digitalIdModalOpen}
          onClose={() => setDigitalIdModalOpen(false)}
          student={student}
        />

        {/* Weekly Timetable Schedule Print Modal */}
        {student && (
          <WeeklySchedulePrintModal
            isOpen={weeklyScheduleModalOpen}
            onClose={() => setWeeklyScheduleModalOpen(false)}
            student={student}
            programmeName={programme?.name}
          />
        )}

        {/* Course Registration & Admission Status Slip Print Modal */}
        {student && (
          <RegistrationAdmissionSlipModal
            isOpen={statusSlipModalOpen}
            onClose={() => setStatusSlipModalOpen(false)}
            student={student}
            portalData={portalData}
            initialSlipType={statusSlipType}
          />
        )}

        {/* ================= TAB: BIOMETRIC SECURITY CENTER ================= */}
        {activeTab === 'biometrics' && (
          <BiometricSecurityManager
            currentUser={user}
            studentProfile={student}
          />
        )}

        {/* ================= TAB 8: DOCUMENT REQUESTS ================= */}
        {activeTab === 'requests' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Official Document Request Center</h2>
              <p className="text-xs text-slate-500">Request electronic transcripts, statement of results, or council recommendation letters</p>
            </div>

            {/* Centralized Download Center Promo Banner */}
            <div className="bg-gradient-to-r from-cyan-950 via-slate-900 to-emerald-950 rounded-xl p-4 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md border border-cyan-800/50">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="bg-cyan-500/20 text-cyan-300 text-[10px] font-bold px-2 py-0.5 rounded border border-cyan-500/40">NEW</span>
                  <p className="text-sm font-black text-white">Centralized Institutional Download Center</p>
                </div>
                <p className="text-xs text-cyan-200">
                  Access 10+ printable PDF administrative forms: Deferment Applications, Transcript Request Sheets, Clinical Clearance, and Exemption Letters.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('download_center')}
                className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold px-4 py-2 rounded-lg text-xs flex items-center gap-2 shadow-xs transition-colors shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Open Download Center</span>
              </button>
            </div>

            {docRequestSuccess && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Your official document request has been submitted to the Academic Affairs Registry. Tracking reference generated.</span>
              </div>
            )}

            <form onSubmit={handleDocumentRequest} className="max-w-xl space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Document Type *</label>
                <select
                  value={requestDocType}
                  onChange={e => setRequestDocType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white"
                >
                  <option>Official Academic Transcript (Local/International)</option>
                  <option>Statement of Results</option>
                  <option>Letter of Introduction / Hospital Verification</option>
                  <option>Student ID Re-issuance</option>
                  <option>NMCN Indexing Clearance Certificate</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Recipient Destination / Board *</label>
                <input
                  type="text"
                  required
                  value={requestDestination}
                  onChange={e => setRequestDestination(e.target.value)}
                  placeholder="e.g. World Education Services (WES) or NMCN Abuja"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300"
                />
              </div>

              <button
                type="submit"
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-2.5 rounded-lg text-xs"
              >
                Submit Electronic Request
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
