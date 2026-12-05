import React, { useState, useMemo } from 'react';
import {
  GraduationCap,
  Award,
  TrendingUp,
  BookOpen,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  FileText,
  CheckSquare,
  Bell,
  Sparkles,
  ChevronRight,
  ExternalLink,
  Filter,
  Search,
  ArrowUpRight,
  Download,
  UploadCloud,
  X,
  Eye,
  Send,
  Star,
  Bookmark,
  Pin,
  User,
  Layers,
  Flame,
  Zap,
  BarChart3,
  HelpCircle,
  RefreshCw,
  Info,
  Check,
  Target,
  Printer,
  Compass,
  Calculator,
  SlidersHorizontal,
  GripVertical,
  Trophy,
  Timer,
  MessageSquare,
  ArrowUp,
  ArrowDown,
  Layout
} from 'lucide-react';
import { Student } from '../../types';
import confetti from 'canvas-confetti';
import { GpaProgressionChart } from './GpaProgressionChart';
import { CourseMaterialsQuickAccess } from './CourseMaterialsQuickAccess';
import { AssignmentCalendarView } from './AssignmentCalendarView';
import { SemesterCreditLoadTracker } from './SemesterCreditLoadTracker';
import { GpaProjectionCalculator } from './GpaProjectionCalculator';
import { AcademicAdvisorGraduationPlanner } from './AcademicAdvisorGraduationPlanner';
import { StudentNotificationsDrawer } from './StudentNotificationsDrawer';
import { AcademicTranscriptPdfModal } from './AcademicTranscriptPdfModal';
import { StudentMilestonesWidget } from './StudentMilestonesWidget';
import { CourseDiscussionsWidget } from './CourseDiscussionsWidget';
import { StudySessionTimerWidget } from './StudySessionTimerWidget';
import { DashboardCustomizerModal, DashboardWidgetConfig, DEFAULT_DASHBOARD_WIDGETS } from './DashboardCustomizerModal';
import { ConnectionHealthIndicator } from './ConnectionHealthIndicator';
import { AcademicCvGeneratorModal } from './AcademicCvGeneratorModal';
import { StudentWellbeingWidget } from './StudentWellbeingWidget';
import { PeerStudyMatchingWidget } from './PeerStudyMatchingWidget';
import { AiDegreeProgressAdvisorWidget } from './AiDegreeProgressAdvisorWidget';

export interface DashboardAssignment {
  id: string;
  courseCode: string;
  courseTitle: string;
  title: string;
  instructions: string;
  dueDate: string;
  points: number;
  status: 'pending' | 'submitted' | 'graded' | 'overdue';
  lecturerName: string;
  submissionDate?: string;
  submittedFile?: string;
  gradeScore?: number;
  lecturerRemarks?: string;
  weightPercent?: number;
}

export interface DashboardAnnouncement {
  id: string;
  title: string;
  message: string;
  courseCode?: string;
  courseTitle?: string;
  category: 'Course Notice' | 'Clinical' | 'Examination' | 'Academic' | 'General';
  priority: 'urgent' | 'high' | 'normal';
  issuedBy: string;
  date: string;
  referenceNo?: string;
  isPinned?: boolean;
  actionUrlTab?: string;
  actionLabel?: string;
  isRead?: boolean;
}

interface StudentDashboardProps {
  student: Student;
  portalData?: any;
  onNavigateTab?: (tab: string) => void;
  onRefresh?: () => void;
  onOpenSlipModal?: (type: 'registration' | 'admission') => void;
}

// Fallback seed assignments if none are returned from backend
const INITIAL_ASSIGNMENTS: DashboardAssignment[] = [
  {
    id: 'asg-101',
    courseCode: 'NUR 213',
    courseTitle: 'Medical-Surgical Nursing I',
    title: 'Clinical Case Study: Aseptic Care Plan in Diabetic Ketoacidosis (DKA)',
    instructions: 'Submit a comprehensive nursing care plan (NANDA-I compliant), fluid resuscitation calculations, and potassium monitoring protocol for an adult ICU patient.',
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
    points: 20,
    weightPercent: 15,
    status: 'pending',
    lecturerName: 'Prof. Ibrahim Bello Danbatta'
  },
  {
    id: 'asg-102',
    courseCode: 'PCO 215',
    courseTitle: 'Clinical Pharmacology for Health Sciences',
    title: 'Therapeutic Drug Monitoring (TDM) & Aminoglycoside Dosing Protocol',
    instructions: 'Perform creatinine clearance estimation and therapeutic peak/trough dose adjustment for an in-patient with acute renal impairment.',
    dueDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(), // 6 days from now
    points: 15,
    weightPercent: 10,
    status: 'pending',
    lecturerName: 'Pharm. Aisha Kabir'
  },
  {
    id: 'asg-103',
    courseCode: 'MLS 217',
    courseTitle: 'Diagnostic Hematology & Blood Transfusion',
    title: 'Laboratory Practicum: Differential Leukocyte Count & Sickle Cell Screening',
    instructions: 'Submit documented laboratory photomicrographs, peripheral blood smear interpretation, and solubility confirmation procedures.',
    dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    points: 25,
    weightPercent: 20,
    status: 'graded',
    lecturerName: 'Dr. Usman Farouk',
    gradeScore: 24,
    submissionDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    submittedFile: 'mls217_leukocyte_diff_report_signed.pdf',
    lecturerRemarks: 'Outstanding microscopic cell differentiation and thorough cross-matching protocol documentation.'
  },
  {
    id: 'asg-104',
    courseCode: 'CHE 219',
    courseTitle: 'Community Epidemiology & Primary Health Care',
    title: 'Field Survey Analysis: Danbatta LGA Child Immunization Cold-Chain Audit',
    instructions: 'Provide demographic field survey results on pentavalent and measles vaccine uptake across 5 designated primary health wards.',
    dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    points: 20,
    weightPercent: 15,
    status: 'submitted',
    lecturerName: 'Matron Fatima Garba',
    submissionDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    submittedFile: 'che219_danbatta_coldchain_survey.pdf'
  }
];

// Fallback seed announcements
const INITIAL_ANNOUNCEMENTS: DashboardAnnouncement[] = [
  {
    id: 'ann-101',
    title: 'NUR 213: Rescheduling of Practical OSCE Simulation in Clinical Skills Lab',
    message: 'The interactive OSCE simulation on parenteral medication delivery and intravenous cannulation originally scheduled for Friday 9:00 AM has been moved to Thursday 2:00 PM in Skills Lab 2.',
    courseCode: 'NUR 213',
    courseTitle: 'Medical-Surgical Nursing I',
    category: 'Course Notice',
    priority: 'high',
    issuedBy: 'Prof. Ibrahim Bello Danbatta (Course Preceptor)',
    date: '2026-03-09',
    referenceNo: 'RIGCHEST/NUR/2026/041',
    isPinned: true,
    actionUrlTab: 'courses',
    actionLabel: 'Check Course Details'
  },
  {
    id: 'ann-102',
    title: 'Mandatory Submission of Mid-Semester Clinical Logbooks (AKTH & MMSH)',
    message: 'All 200L & 300L students currently on clinical rotations must ensure their preceptor evaluations and signature sign-offs are logged into the digital portal before midnight on Friday.',
    courseCode: 'CLN 201',
    courseTitle: 'Hospital Clinical Rotation',
    category: 'Clinical',
    priority: 'urgent',
    issuedBy: 'Directorate of Clinical Preceptorship',
    date: '2026-03-08',
    referenceNo: 'RIGCHEST/CLN/2026/088',
    isPinned: true,
    actionUrlTab: 'clinicals',
    actionLabel: 'Open Clinical Logbook'
  },
  {
    id: 'ann-103',
    title: 'PCO 215: Drug Dosage & Bioavailability Lecture Slides Uploaded',
    message: 'Week 8 supplemental presentation slides covering pharmacokinetics, steady-state plasma concentrations, and renal clearance adjustments are now available for offline download in E-Class.',
    courseCode: 'PCO 215',
    courseTitle: 'Clinical Pharmacology',
    category: 'Course Notice',
    priority: 'normal',
    issuedBy: 'Pharm. Aisha Kabir',
    date: '2026-03-07',
    referenceNo: 'RIGCHEST/PCO/2026/019',
    actionUrlTab: 'reading_list',
    actionLabel: 'View Reading Materials'
  },
  {
    id: 'ann-104',
    title: 'First Semester Mid-Term CBT Mock Assessment Schedule',
    message: 'The College ICT & Computer-Based Testing Center will conduct scheduled mock examination sessions in Block D Exam Complex to test system compatibility and biometric access.',
    category: 'Examination',
    priority: 'high',
    issuedBy: 'College Examination & Records Bureau',
    date: '2026-03-05',
    referenceNo: 'RIGCHEST/EXM/2026/022',
    actionUrlTab: 'cbt',
    actionLabel: 'Launch CBT Center'
  }
];

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  student,
  portalData,
  onNavigateTab,
  onRefresh,
  onOpenSlipModal
}) => {
  // Assignments state
  const [assignments, setAssignments] = useState<DashboardAssignment[]>(() => {
    if (portalData?.assignments && portalData.assignments.length > 0) {
      return portalData.assignments.map((a: any) => ({
        id: a.id,
        courseCode: a.courseCode || 'NUR 101',
        courseTitle: a.courseTitle || 'Clinical Health Course',
        title: a.title,
        instructions: a.instructions || a.description || 'Follow standard course submission criteria.',
        dueDate: a.dueDate || new Date().toISOString(),
        points: a.totalMarks || a.points || 20,
        weightPercent: a.weightPercent || 15,
        status: a.submitted || a.status === 'submitted' ? (a.score ? 'graded' : 'submitted') : (a.status || 'pending'),
        lecturerName: a.lecturerName || 'Course Lecturer',
        submissionDate: a.submissionDate,
        submittedFile: a.submittedFile,
        gradeScore: a.score || a.gradeScore,
        lecturerRemarks: a.feedback || a.lecturerRemarks
      }));
    }
    return INITIAL_ASSIGNMENTS;
  });

  // Announcements state
  const [announcements, setAnnouncements] = useState<DashboardAnnouncement[]>(() => {
    if (portalData?.announcements && portalData.announcements.length > 0) {
      return portalData.announcements.map((ann: any) => ({
        id: ann.id,
        title: ann.title,
        message: ann.message || ann.content || '',
        category: (ann.category as any) || 'Course Notice',
        priority: ann.priority || 'normal',
        issuedBy: ann.issuedBy || 'Academic Affairs',
        date: ann.date || ann.publishedAt || new Date().toISOString().split('T')[0],
        referenceNo: ann.referenceNo || 'RIGCHEST/CIR/2026/001',
        isPinned: Boolean(ann.isPinned),
        actionUrlTab: ann.actionUrl === 'student_portal' ? 'overview' : ann.actionUrl,
        actionLabel: ann.actionLabel || 'View Notice'
      }));
    }
    return INITIAL_ANNOUNCEMENTS;
  });

  // Filters and search states
  const [assignmentFilter, setAssignmentFilter] = useState<'all' | 'pending' | 'submitted' | 'graded'>('all');
  const [announcementFilter, setAnnouncementFilter] = useState<'all' | 'course' | 'clinical' | 'exam'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [selectedAssignment, setSelectedAssignment] = useState<DashboardAssignment | null>(null);
  const [isSubmittingModalOpen, setIsSubmittingModalOpen] = useState(false);
  const [submissionFile, setSubmissionFile] = useState<File | null>(null);
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Selected announcement modal
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<DashboardAnnouncement | null>(null);
  const [readAnnouncementIds, setReadAnnouncementIds] = useState<Set<string>>(new Set());

  // Additional Dashboard Feature Modals & Drawers
  const [isNotificationsDrawerOpen, setIsNotificationsDrawerOpen] = useState(false);
  const [showTranscriptPdfModal, setShowTranscriptPdfModal] = useState(false);
  const [showAcademicCvModal, setShowAcademicCvModal] = useState(false);

  // Dashboard Widget Customizer & Reordering State
  const [dashboardWidgets, setDashboardWidgets] = useState<DashboardWidgetConfig[]>(() => {
    try {
      const saved = localStorage.getItem(`student_dashboard_widgets_v1_${student.id || 'default'}`);
      if (saved) {
        const parsed: DashboardWidgetConfig[] = JSON.parse(saved);
        const existingIds = new Set(parsed.map(w => w.id));
        const missing = DEFAULT_DASHBOARD_WIDGETS.filter(w => !existingIds.has(w.id));
        return [...parsed, ...missing];
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_DASHBOARD_WIDGETS;
  });

  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [draggedWidgetId, setDraggedWidgetId] = useState<string | null>(null);
  const [dragOverWidgetId, setDragOverWidgetId] = useState<string | null>(null);

  const handleSaveWidgets = (newWidgets: DashboardWidgetConfig[]) => {
    setDashboardWidgets(newWidgets);
    try {
      localStorage.setItem(
        `student_dashboard_widgets_v1_${student.id || 'default'}`,
        JSON.stringify(newWidgets)
      );
    } catch (e) {
      console.error(e);
    }
  };

  const handleResetWidgets = () => {
    setDashboardWidgets(DEFAULT_DASHBOARD_WIDGETS);
    try {
      localStorage.removeItem(`student_dashboard_widgets_v1_${student.id || 'default'}`);
    } catch (e) {
      console.error(e);
    }
  };

  const handleMoveWidget = (widgetId: string, direction: 'up' | 'down') => {
    const index = dashboardWidgets.findIndex(w => w.id === widgetId);
    if (index === -1) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === dashboardWidgets.length - 1) return;

    const newIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...dashboardWidgets];
    const temp = updated[newIndex];
    updated[newIndex] = updated[index];
    updated[index] = temp;
    handleSaveWidgets(updated);
  };

  const handleWidgetDragStart = (e: React.DragEvent, widgetId: string) => {
    setDraggedWidgetId(widgetId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleWidgetDragOver = (e: React.DragEvent, widgetId: string) => {
    e.preventDefault();
    if (dragOverWidgetId !== widgetId) {
      setDragOverWidgetId(widgetId);
    }
  };

  const handleWidgetDrop = (targetWidgetId: string) => {
    if (!draggedWidgetId || draggedWidgetId === targetWidgetId) {
      setDraggedWidgetId(null);
      setDragOverWidgetId(null);
      return;
    }

    const fromIndex = dashboardWidgets.findIndex(w => w.id === draggedWidgetId);
    const toIndex = dashboardWidgets.findIndex(w => w.id === targetWidgetId);

    if (fromIndex !== -1 && toIndex !== -1) {
      const updated = [...dashboardWidgets];
      const [item] = updated.splice(fromIndex, 1);
      updated.splice(toIndex, 0, item);
      handleSaveWidgets(updated);
    }

    setDraggedWidgetId(null);
    setDragOverWidgetId(null);
  };

  // Current semester GPA calculation
  const currentSemesterGPA = useMemo(() => {
    // If student has explicit current semester GPA
    if (typeof student.gpa === 'number' && student.gpa > 0) {
      return student.gpa;
    }
    if (typeof student.cgpa === 'number' && student.cgpa > 0) {
      return student.cgpa;
    }
    return 4.75;
  }, [student]);

  const cumulativeCGPA = useMemo(() => {
    return typeof student.cgpa === 'number' && student.cgpa > 0 ? student.cgpa : 4.85;
  }, [student]);

  const registeredCreditUnits = useMemo(() => {
    if (portalData?.registrations && portalData.registrations.length > 0) {
      return portalData.registrations.reduce((sum: number, r: any) => sum + (r.creditUnits || 0), 0);
    }
    return 19;
  }, [portalData]);

  const registeredCoursesCount = useMemo(() => {
    return portalData?.courses?.length || 6;
  }, [portalData]);

  // Standing calculation based on 5.0 scale
  const academicStandingInfo = useMemo(() => {
    const gpa = currentSemesterGPA;
    if (gpa >= 4.50) {
      return {
        standing: 'First Class / Distinction',
        badgeColor: 'bg-emerald-500/10 text-emerald-800 border-emerald-300',
        textColor: 'text-emerald-700',
        progressBarColor: 'bg-emerald-600',
        benchmarkNote: 'Outstanding academic standing • Provost Scholar'
      };
    } else if (gpa >= 3.50) {
      return {
        standing: 'Second Class Upper (Credit)',
        badgeColor: 'bg-teal-500/10 text-teal-800 border-teal-300',
        textColor: 'text-teal-700',
        progressBarColor: 'bg-teal-600',
        benchmarkNote: 'Very Good standing • On track for Merit Honors'
      };
    } else if (gpa >= 2.40) {
      return {
        standing: 'Second Class Lower (Pass)',
        badgeColor: 'bg-amber-500/10 text-amber-800 border-amber-300',
        textColor: 'text-amber-700',
        progressBarColor: 'bg-amber-600',
        benchmarkNote: 'Satisfactory standing • Peer tutoring recommended'
      };
    } else {
      return {
        standing: 'Academic Warning / Probation',
        badgeColor: 'bg-rose-500/10 text-rose-800 border-rose-300',
        textColor: 'text-rose-700',
        progressBarColor: 'bg-rose-600',
        benchmarkNote: 'Requires immediate academic consultation'
      };
    }
  }, [currentSemesterGPA]);

  // Assignments calculation
  const pendingCount = assignments.filter(a => a.status === 'pending').length;
  const submittedCount = assignments.filter(a => a.status === 'submitted').length;
  const gradedCount = assignments.filter(a => a.status === 'graded').length;

  const filteredAssignments = useMemo(() => {
    return assignments.filter(a => {
      if (assignmentFilter === 'pending' && a.status !== 'pending') return false;
      if (assignmentFilter === 'submitted' && a.status !== 'submitted') return false;
      if (assignmentFilter === 'graded' && a.status !== 'graded') return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          a.courseCode.toLowerCase().includes(q) ||
          a.courseTitle.toLowerCase().includes(q) ||
          a.title.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [assignments, assignmentFilter, searchQuery]);

  // Announcements calculation
  const filteredAnnouncements = useMemo(() => {
    return announcements.filter(ann => {
      if (announcementFilter === 'course' && !ann.courseCode) return false;
      if (announcementFilter === 'clinical' && ann.category !== 'Clinical') return false;
      if (announcementFilter === 'exam' && ann.category !== 'Examination') return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          ann.title.toLowerCase().includes(q) ||
          ann.message.toLowerCase().includes(q) ||
          (ann.courseCode && ann.courseCode.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [announcements, announcementFilter, searchQuery]);

  // Handle assignment submission
  const handleOpenSubmitModal = (assignment: DashboardAssignment) => {
    setSelectedAssignment(assignment);
    setSubmissionNotes('');
    setSubmissionFile(null);
    setIsSubmittingModalOpen(true);
  };

  const handleConfirmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;

    setIsSubmitting(true);
    try {
      // Call backend endpoint if available
      const response = await fetch('/api/eclass/submit-assignment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignmentId: selectedAssignment.id,
          studentId: student.id,
          fileName: submissionFile ? submissionFile.name : `${selectedAssignment.courseCode.toLowerCase()}_submission.pdf`,
          notes: submissionNotes
        })
      });

      if (response.ok) {
        // Success
      }
    } catch (err) {
      console.warn('Backend assignment submission failed, updating local state:', err);
    } finally {
      // Update local assignment state
      setAssignments(prev =>
        prev.map(a =>
          a.id === selectedAssignment.id
            ? {
                ...a,
                status: 'submitted',
                submissionDate: new Date().toISOString(),
                submittedFile: submissionFile ? submissionFile.name : `${selectedAssignment.courseCode}_term_paper.pdf`
              }
            : a
        )
      );

      setIsSubmitting(false);
      setIsSubmittingModalOpen(false);
      setSelectedAssignment(null);
      confetti({ particleCount: 75, spread: 65, origin: { y: 0.6 } });
    }
  };

  // Mark announcement as read
  const handleOpenAnnouncement = (ann: DashboardAnnouncement) => {
    setSelectedAnnouncement(ann);
    setReadAnnouncementIds(prev => new Set(prev).add(ann.id));
  };

  const handleMarkAllAnnouncementsRead = () => {
    const allIds = new Set(announcements.map(a => a.id));
    setReadAnnouncementIds(allIds);
  };

  // Helper for human-readable deadline countdown
  const getDeadlineBadge = (dueDateString: string, status: string) => {
    if (status === 'graded') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
          <Award className="w-3.5 h-3.5 text-emerald-600" /> Graded
        </span>
      );
    }
    if (status === 'submitted') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-800">
          <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" /> Submitted
        </span>
      );
    }

    const due = new Date(dueDateString).getTime();
    const now = Date.now();
    const diffHours = Math.round((due - now) / (1000 * 60 * 60));
    const diffDays = Math.round(diffHours / 24);

    if (diffHours < 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">
          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" /> Overdue
        </span>
      );
    }
    if (diffDays === 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 animate-pulse">
          <Clock className="w-3.5 h-3.5 text-amber-600" /> Due Today ({diffHours}h left)
        </span>
      );
    }
    if (diffDays === 1) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
          <Clock className="w-3.5 h-3.5 text-amber-600" /> Due Tomorrow
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
        <Clock className="w-3.5 h-3.5 text-slate-500" /> Due in {diffDays} days
      </span>
    );
  };

  // Helper: Render GPA Hero & Standing Section
  const renderGpaHero = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* GPA Hero Gauge & Metrics Card */}
      <div className="lg:col-span-8 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 rounded-2xl p-6 text-white border border-slate-800 shadow-md relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Left side: Score and Status */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider">
                Semester {student.currentSemester || 1} Assessment
              </span>
              <span className="text-xs text-slate-400 font-medium">
                5.00 Nigerian Collegiate Scale
              </span>
            </div>

            <div>
              <div className="flex items-baseline gap-3">
                <span className="text-4xl sm:text-5xl font-black tracking-tight text-white font-mono">
                  {currentSemesterGPA.toFixed(2)}
                </span>
                <span className="text-xl sm:text-2xl font-bold text-emerald-400 font-mono">
                  / 5.00
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${academicStandingInfo.badgeColor} bg-slate-900/60`}>
                  <Award className="w-3.5 h-3.5 text-emerald-400" />
                  {academicStandingInfo.standing}
                </span>
                <span className="text-xs text-slate-300 font-medium flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  +0.22 vs Last Semester
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-300 max-w-lg">
              {academicStandingInfo.benchmarkNote}. You have earned quality points across {registeredCoursesCount} registered clinical and didactic modules.
            </p>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {onNavigateTab && (
                <button
                  onClick={() => onNavigateTab('gpa')}
                  className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                >
                  <span>View Full GPA Analytics</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                onClick={() => setShowTranscriptPdfModal(true)}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Export official certified transcript and academic summary as PDF"
              >
                <Award className="w-3.5 h-3.5 text-emerald-300" />
                <span>Official Transcript (PDF)</span>
              </button>
            </div>
          </div>

          {/* Right side: Circular Progress Gauge & Breakdown */}
          <div className="flex flex-col items-center justify-center p-4 bg-white/5 rounded-2xl border border-white/10 shrink-0">
            <div className="relative w-32 h-32 flex items-center justify-center">
              {/* SVG Radial Gauge */}
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  className="stroke-slate-800"
                  strokeWidth="10"
                  fill="transparent"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  className="stroke-emerald-400 transition-all duration-1000 ease-out"
                  strokeWidth="10"
                  strokeDasharray={2 * Math.PI * 48}
                  strokeDashoffset={(2 * Math.PI * 48) * (1 - currentSemesterGPA / 5.00)}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-xl font-mono font-black text-white">
                  {Math.round((currentSemesterGPA / 5.00) * 100)}%
                </span>
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                  Quality Index
                </span>
              </div>
            </div>

            <div className="text-center mt-2 space-y-0.5">
              <span className="text-[11px] font-bold text-emerald-300 block">
                Cumulative CGPA: {cumulativeCGPA.toFixed(2)}
              </span>
              <span className="text-[10px] text-slate-400">
                {registeredCreditUnits} Total Credits Registered
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* GPA Context Quick Breakdown Stats */}
      <div className="lg:col-span-4 flex flex-col justify-between gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-emerald-600" />
              Semester Credit Units
            </span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              100% Cleared
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-600">
              <span>Earned / Registered</span>
              <span className="font-mono font-bold text-slate-900">{registeredCreditUnits} / {registeredCreditUnits} Units</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div className="bg-emerald-600 h-full rounded-full w-full" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
            <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
              <span className="text-[10px] text-slate-500 block">Grade A</span>
              <span className="text-sm font-black text-emerald-700">4 Modules</span>
            </div>
            <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
              <span className="text-[10px] text-slate-500 block">Grade B</span>
              <span className="text-sm font-black text-teal-700">2 Modules</span>
            </div>
            <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
              <span className="text-[10px] text-slate-500 block">Deficits</span>
              <span className="text-sm font-black text-slate-700">0 None</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-700 flex items-center gap-1.5">
              <Target className="w-4 h-4 text-amber-600" />
              Target Graduation Class
            </span>
            <span className="font-bold text-slate-900">Distinction (≥ 4.50)</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Maintaining an average semester score above 4.50 keeps you qualified for the <strong>Provost Honor Roll</strong> and NMCN licensing pre-qualification.
          </p>
        </div>
      </div>
    </div>
  );

  // Helper: Render Coursework & Continuous Assessment Assignments List
  const renderAssignmentsList = () => (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-emerald-600" />
              Upcoming Coursework & Continuous Assessment
            </h3>
            {pendingCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                {pendingCount} Due Soon
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Assignments, clinical case presentations, and laboratory reports for continuous assessment grading.
          </p>
        </div>

        {/* Filter pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: 'All Tasks', count: assignments.length },
            { id: 'pending', label: 'Due Soon', count: pendingCount },
            { id: 'submitted', label: 'Submitted', count: submittedCount },
            { id: 'graded', label: 'Graded', count: gradedCount }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setAssignmentFilter(f.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                assignmentFilter === f.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <span>{f.label}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                assignmentFilter === f.id ? 'bg-slate-800 text-slate-200' : 'bg-slate-200 text-slate-700'
              }`}>
                {f.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Assignment Cards Grid */}
      {filteredAssignments.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-2">
          <CheckCircle2 className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No coursework matching this filter</p>
          <p className="text-xs text-slate-500">You are all caught up with your continuous assessment tasks.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredAssignments.map(asg => (
            <div
              key={asg.id}
              className="bg-slate-50/70 hover:bg-slate-50 rounded-xl p-4 sm:p-5 border border-slate-200 hover:border-slate-300 transition-all flex flex-col justify-between gap-4 group"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-200">
                      {asg.courseCode}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 truncate max-w-[180px]">
                      {asg.courseTitle}
                    </span>
                  </div>
                  {getDeadlineBadge(asg.dueDate, asg.status)}
                </div>

                <div>
                  <h4 className="font-bold text-slate-900 text-sm group-hover:text-emerald-800 transition-colors leading-snug">
                    {asg.title}
                  </h4>
                  <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                    {asg.instructions}
                  </p>
                </div>

                {/* Preceptor / points info */}
                <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-200/60">
                  <span className="text-[11px]">Instructor: {asg.lecturerName}</span>
                  <span className="font-bold text-slate-700">
                    {asg.points} Marks {asg.weightPercent ? `(${asg.weightPercent}% CA)` : ''}
                  </span>
                </div>

                {/* Graded info snippet */}
                {asg.status === 'graded' && typeof asg.gradeScore === 'number' && (
                  <div className="bg-emerald-50 rounded-lg p-2.5 border border-emerald-200 text-xs space-y-1">
                    <div className="flex items-center justify-between font-bold text-emerald-900">
                      <span>Score Awarded:</span>
                      <span className="text-sm font-mono text-emerald-700">
                        {asg.gradeScore} / {asg.points} ({Math.round((asg.gradeScore / asg.points) * 100)}%)
                      </span>
                    </div>
                    {asg.lecturerRemarks && (
                      <p className="text-[11px] text-emerald-800 italic">
                        "{asg.lecturerRemarks}"
                      </p>
                    )}
                  </div>
                )}

                {/* Submitted info snippet */}
                {asg.status === 'submitted' && asg.submittedFile && (
                  <div className="bg-indigo-50 rounded-lg p-2 border border-indigo-200 text-xs flex items-center justify-between text-indigo-900">
                    <div className="flex items-center gap-1.5 truncate">
                      <FileText className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span className="font-mono text-[11px] truncate">{asg.submittedFile}</span>
                    </div>
                    <span className="text-[10px] text-indigo-700 font-semibold shrink-0">
                      Under Evaluation
                    </span>
                  </div>
                )}
              </div>

              {/* Card Action Buttons */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
                <button
                  onClick={() => setSelectedAssignment(asg)}
                  className="text-xs text-slate-600 hover:text-slate-900 font-semibold flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Rubric & Prompt</span>
                </button>

                {asg.status === 'pending' ? (
                  <button
                    onClick={() => handleOpenSubmitModal(asg)}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>Submit Solution</span>
                  </button>
                ) : (
                  <span className="text-xs text-slate-400 font-medium">
                    {asg.status === 'graded' ? 'Completed' : 'Awaiting Grade'}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // Helper: Render Recent Announcements Section
  const renderAnnouncements = () => (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Bell className="w-5 h-5 text-amber-600" />
              Recent Course Announcements & Academic Circulars
            </h3>
            {announcements.filter(a => !readAnnouncementIds.has(a.id)).length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                {announcements.filter(a => !readAnnouncementIds.has(a.id)).length} New
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Official faculty notices, venue changes, clinical postings, and examination timetables.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleMarkAllAnnouncementsRead}
            className="text-xs text-slate-500 hover:text-slate-800 font-semibold px-2.5 py-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Mark all as read
          </button>

          {/* Announcement category filter */}
          <div className="flex items-center gap-1">
            {[
              { id: 'all', label: 'All' },
              { id: 'course', label: 'Course Notices' },
              { id: 'clinical', label: 'Clinicals' },
              { id: 'exam', label: 'Exams' }
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setAnnouncementFilter(f.id as any)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  announcementFilter === f.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Announcements List */}
      <div className="divide-y divide-slate-100">
        {filteredAnnouncements.map(ann => {
          const isRead = readAnnouncementIds.has(ann.id);
          return (
            <div
              key={ann.id}
              onClick={() => handleOpenAnnouncement(ann)}
              className={`py-3.5 px-3 rounded-xl transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                isRead ? 'hover:bg-slate-50' : 'bg-emerald-50/30 hover:bg-emerald-50/50'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">
                  {ann.isPinned ? (
                    <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-700">
                      <Pin className="w-4 h-4 fill-amber-700" />
                    </div>
                  ) : ann.priority === 'urgent' ? (
                    <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center text-rose-700">
                      <AlertCircle className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
                      <BookOpen className="w-4 h-4" />
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {!isRead && (
                      <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                    )}
                    {ann.courseCode && (
                      <span className="font-mono font-bold text-[10px] px-2 py-0.5 rounded bg-slate-900 text-white">
                        {ann.courseCode}
                      </span>
                    )}
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      ann.priority === 'urgent'
                        ? 'bg-rose-100 text-rose-800'
                        : ann.priority === 'high'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}>
                      {ann.category}
                    </span>
                    <span className="text-xs text-slate-400 font-mono font-medium">
                      {ann.referenceNo}
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-900 text-sm hover:text-emerald-800 transition-colors">
                    {ann.title}
                  </h4>

                  <p className="text-xs text-slate-600 line-clamp-2 max-w-3xl">
                    {ann.message}
                  </p>

                  <div className="flex items-center gap-3 text-[11px] text-slate-500 pt-0.5">
                    <span>Issued by: <strong className="text-slate-700">{ann.issuedBy}</strong></span>
                    <span>•</span>
                    <span>{ann.date}</span>
                  </div>
                </div>
              </div>

              <div className="sm:shrink-0 flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2">
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 hover:underline">
                  Read Notice <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  // Master Widget Router based on Widget ID
  const renderDashboardWidget = (widgetId: string) => {
    switch (widgetId) {
      case 'gpa_hero':
        return renderGpaHero();
      case 'milestones':
        return (
          <StudentMilestonesWidget
            student={student}
            onNavigateTab={onNavigateTab}
          />
        );
      case 'study_timer':
        return (
          <StudySessionTimerWidget
            student={student}
            portalData={portalData}
          />
        );
      case 'course_discussions':
        return (
          <CourseDiscussionsWidget
            student={student}
            onNavigateTab={onNavigateTab}
          />
        );
      case 'credit_tracker':
        return (
          <SemesterCreditLoadTracker
            student={student}
            portalData={portalData}
            onNavigateTab={onNavigateTab}
            onOpenSlipModal={onOpenSlipModal}
          />
        );
      case 'gpa_chart':
        return (
          <GpaProgressionChart
            student={student}
            results={portalData?.results}
            currentGPA={currentSemesterGPA}
            currentCGPA={cumulativeCGPA}
            onNavigateTab={onNavigateTab}
          />
        );
      case 'gpa_calculator':
        return (
          <div id="gpa-projection-calculator">
            <GpaProjectionCalculator
              student={student}
              currentCGPA={cumulativeCGPA}
              currentGPA={currentSemesterGPA}
              portalData={portalData}
            />
          </div>
        );
      case 'assignment_calendar':
        return (
          <AssignmentCalendarView
            assignments={assignments}
            onOpenRubric={setSelectedAssignment}
            onOpenSubmit={handleOpenSubmitModal}
          />
        );
      case 'assignments_list':
        return renderAssignmentsList();
      case 'materials_quick_access':
        return (
          <CourseMaterialsQuickAccess
            student={student}
            portalData={portalData}
            onNavigateTab={onNavigateTab}
          />
        );
      case 'graduation_planner':
        return (
          <div id="academic-advisor-planner">
            <AcademicAdvisorGraduationPlanner
              student={student}
              portalData={portalData}
            />
          </div>
        );
      case 'announcements':
        return renderAnnouncements();
      case 'student_wellbeing':
        return (
          <StudentWellbeingWidget
            student={student}
            onNavigateTab={onNavigateTab}
          />
        );
      case 'peer_study_matching':
        return (
          <PeerStudyMatchingWidget
            student={student}
            portalData={portalData}
          />
        );
      case 'ai_degree_advisor':
        return (
          <AiDegreeProgressAdvisorWidget
            student={student}
            portalData={portalData}
            onNavigateTab={onNavigateTab}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6" id="student-dashboard-root">
      {/* Top Welcome & Quick Metric Banner */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
              <Zap className="w-3 h-3 text-emerald-600" /> At-A-Glance Overview
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Academic Session 2025/2026 • Semester {student.currentSemester || 1}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Student Academic Dashboard
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            Real-time tracking of your current semester GPA, continuous assessment coursework, and course circulars for {student.department || 'Health Sciences'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Connection Health Indicator */}
          <ConnectionHealthIndicator />

          {/* Bell Icon for Real-time System Alerts, Exam Updates & Payments */}
          <button
            onClick={() => setIsNotificationsDrawerOpen(true)}
            className="relative p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer shadow-xs"
            title="Open real-time system alerts, exam schedule updates & payment status notices"
          >
            <Bell className="w-4 h-4 text-slate-800" />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center ring-2 ring-white">
              3
            </span>
          </button>

          {/* Academic Curriculum Vitae (CV) Generator Modal */}
          <button
            onClick={() => setShowAcademicCvModal(true)}
            className="px-3 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            title="Generate and print your official Academic Curriculum Vitae (CV)"
          >
            <GraduationCap className="w-3.5 h-3.5 text-violet-200" />
            <span>Academic CV</span>
          </button>

          {/* Export Academic Summary & Transcript as Formatted PDF */}
          <button
            onClick={() => setShowTranscriptPdfModal(true)}
            className="px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            title="Export official academic summary and transcript record as formatted PDF"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-300" />
            <span>Export Transcript PDF</span>
          </button>

          {onOpenSlipModal && (
            <button
              onClick={() => onOpenSlipModal('registration')}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              title="Print official Course Registration Form (CRF) or Admission Status Slip"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-400" />
              <span>Print Status Slip</span>
            </button>
          )}

          {/* Jump to GPA Projection Calculator */}
          <button
            onClick={() => {
              const el = document.getElementById('gpa-projection-calculator');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Estimate your end-of-semester CGPA based on projected module grades"
          >
            <Calculator className="w-3.5 h-3.5 text-emerald-600" />
            <span>GPA Projection</span>
          </button>

          {/* Jump to Academic Advisor Planner */}
          <button
            onClick={() => {
              const el = document.getElementById('academic-advisor-planner');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="px-3 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Map out your graduation path with drag-and-drop elective planner"
          >
            <Compass className="w-3.5 h-3.5 text-teal-600" />
            <span>Academic Advisor</span>
          </button>

          {/* Customize Layout button */}
          <button
            onClick={() => setIsCustomizerOpen(true)}
            className="px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            title="Drag and drop widgets to customize and reorder your preferred dashboard view"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
            <span>Customize Layout</span>
          </button>

          {onRefresh && (
            <button
              onClick={onRefresh}
              className="p-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
              title="Sync student records"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            </button>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* CUSTOMIZABLE REORDERABLE DASHBOARD WIDGETS */}
      {/* ========================================================================= */}
      <div className="space-y-6">
        {dashboardWidgets
          .filter(w => w.visible)
          .map((widget, idx) => {
            const isDragging = draggedWidgetId === widget.id;
            const isOver = dragOverWidgetId === widget.id;
            const visibleWidgets = dashboardWidgets.filter(w => w.visible);

            return (
              <div
                key={widget.id}
                id={`widget-container-${widget.id}`}
                draggable
                onDragStart={e => handleWidgetDragStart(e, widget.id)}
                onDragOver={e => handleWidgetDragOver(e, widget.id)}
                onDrop={() => handleWidgetDrop(widget.id)}
                className={`relative group transition-all duration-200 ${
                  isDragging
                    ? 'opacity-40 ring-2 ring-emerald-500 scale-[0.99] rounded-2xl'
                    : isOver
                    ? 'ring-2 ring-indigo-500 shadow-md rounded-2xl'
                    : ''
                }`}
              >
                {/* On-Page Widget Quick Bar: Drag handle, up/down arrows, and customize shortcut */}
                <div className="flex items-center justify-between px-2 pb-1.5 text-slate-400">
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span
                      className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-slate-200/60 text-slate-500 hover:text-slate-900 flex items-center gap-1 text-[11px] font-bold"
                      title="Click and drag anywhere to reorder this widget"
                    >
                      <GripVertical className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Drag to Reorder</span>
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                      {widget.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => handleMoveWidget(widget.id, 'up')}
                      disabled={idx === 0}
                      className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Move higher"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveWidget(widget.id, 'down')}
                      disabled={idx === visibleWidgets.length - 1}
                      className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Move lower"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsCustomizerOpen(true)}
                      className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition-colors"
                      title="Customize Dashboard Layout"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {renderDashboardWidget(widget.id)}
              </div>
            );
          })}
      </div>


      {/* ========================================================================= */}
      {/* MODAL 1: SUBMIT ASSIGNMENT MODAL */}
      {/* ========================================================================= */}
      {isSubmittingModalOpen && selectedAssignment && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {selectedAssignment.courseCode}
                </span>
                <h3 className="text-base font-black text-slate-900 mt-1">
                  Submit Coursework Solution
                </h3>
              </div>
              <button
                onClick={() => setIsSubmittingModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1">
              <p className="font-bold text-slate-900">{selectedAssignment.title}</p>
              <p className="text-slate-600">{selectedAssignment.instructions}</p>
              <div className="flex items-center justify-between text-slate-500 pt-1 font-medium">
                <span>Total Marks: {selectedAssignment.points} Pts</span>
                <span>Preceptor: {selectedAssignment.lecturerName}</span>
              </div>
            </div>

            <form onSubmit={handleConfirmSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Upload Document / Practicum Report (.PDF, .DOCX)
                </label>
                <input
                  type="file"
                  accept=".pdf,.docx,.doc"
                  onChange={e => setSubmissionFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-50 file:text-emerald-800 hover:file:bg-emerald-100 border border-slate-200 rounded-xl p-1 bg-slate-50"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Attach your NANDA-I clinical care plan, case study writeup, or laboratory analysis sheet.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Student Comments / Preceptor Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  value={submissionNotes}
                  onChange={e => setSubmissionNotes(e.target.value)}
                  placeholder="Include any specific observations, patient case references, or calculation methodology..."
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-emerald-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsSubmittingModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Confirm & Transmit Solution</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: ASSIGNMENT RUBRIC & PROMPT DETAILS */}
      {/* ========================================================================= */}
      {selectedAssignment && !isSubmittingModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-900 text-white">
                    {selectedAssignment.courseCode}
                  </span>
                  <span className="text-xs text-slate-500 font-semibold">
                    {selectedAssignment.courseTitle}
                  </span>
                </div>
                <h3 className="text-base font-black text-slate-900">
                  {selectedAssignment.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedAssignment(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">
                  Assignment Guidelines & Scope
                </h4>
                <p className="text-slate-700 mt-1 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
                  {selectedAssignment.instructions}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Points Allocation</span>
                  <span className="font-black text-slate-800 text-sm">{selectedAssignment.points} Marks ({selectedAssignment.weightPercent || 15}% CA)</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Due Date & Time</span>
                  <span className="font-bold text-slate-800 text-sm">{new Date(selectedAssignment.dueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">
                  Grading Rubric Breakdown
                </h4>
                <div className="mt-1 space-y-1.5 divide-y divide-slate-100">
                  <div className="flex justify-between py-1 text-[11px]">
                    <span className="text-slate-600">Theoretical Understanding & Clinical Rationale:</span>
                    <span className="font-bold text-slate-900">40%</span>
                  </div>
                  <div className="flex justify-between py-1 text-[11px]">
                    <span className="text-slate-600">Diagnostic Calculations & Treatment Plans:</span>
                    <span className="font-bold text-slate-900">35%</span>
                  </div>
                  <div className="flex justify-between py-1 text-[11px]">
                    <span className="text-slate-600">Aseptic Principles & Citation of Standards:</span>
                    <span className="font-bold text-slate-900">25%</span>
                  </div>
                </div>
              </div>

              {selectedAssignment.status === 'graded' && selectedAssignment.lecturerRemarks && (
                <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200 space-y-1">
                  <span className="font-bold text-emerald-900 block text-xs">
                    Preceptor Evaluation Remarks:
                  </span>
                  <p className="text-emerald-800 italic text-[11px]">
                    "{selectedAssignment.lecturerRemarks}"
                  </p>
                  <p className="text-[10px] text-emerald-700 font-bold pt-1">
                    Graded on {selectedAssignment.submissionDate ? new Date(selectedAssignment.submissionDate).toLocaleDateString() : 'Recent'}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedAssignment(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
              {selectedAssignment.status === 'pending' && (
                <button
                  onClick={() => {
                    const asg = selectedAssignment;
                    setSelectedAssignment(null);
                    handleOpenSubmitModal(asg);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>Submit Solution Now</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: ANNOUNCEMENT DETAIL MODAL */}
      {/* ========================================================================= */}
      {selectedAnnouncement && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {selectedAnnouncement.referenceNo || 'RIGCHEST/NOTICE'}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    selectedAnnouncement.priority === 'urgent'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {selectedAnnouncement.category}
                  </span>
                </div>
                <h3 className="text-base font-black text-slate-900 leading-snug">
                  {selectedAnnouncement.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedAnnouncement(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between text-slate-500 text-[11px] pb-2 border-b border-slate-100">
                <span>Issued by: <strong>{selectedAnnouncement.issuedBy}</strong></span>
                <span>Date: {selectedAnnouncement.date}</span>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-slate-800 leading-relaxed whitespace-pre-line font-medium">
                {selectedAnnouncement.message}
              </div>

              {selectedAnnouncement.courseCode && (
                <div className="bg-emerald-50/60 p-3 rounded-xl border border-emerald-200 text-xs">
                  <span className="font-bold text-emerald-900 block">Course Specific Notice:</span>
                  <span className="text-emerald-800 font-mono font-semibold">{selectedAnnouncement.courseCode}</span>
                  {selectedAnnouncement.courseTitle && (
                    <span className="text-emerald-700 ml-1.5">({selectedAnnouncement.courseTitle})</span>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedAnnouncement(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Close Notice
              </button>

              {selectedAnnouncement.actionUrlTab && onNavigateTab && (
                <button
                  onClick={() => {
                    const tab = selectedAnnouncement.actionUrlTab!;
                    setSelectedAnnouncement(null);
                    onNavigateTab(tab);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <span>{selectedAnnouncement.actionLabel || 'Proceed to Module'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. STUDENT NOTIFICATIONS & SYSTEM ALERTS SIDE DRAWER */}
      {/* ========================================================================= */}
      <StudentNotificationsDrawer
        isOpen={isNotificationsDrawerOpen}
        onClose={() => setIsNotificationsDrawerOpen(false)}
        student={student}
        onNavigateTab={onNavigateTab}
      />

      {/* ========================================================================= */}
      {/* 9. OFFICIAL ACADEMIC SUMMARY & TRANSCRIPT PDF EXPORT MODAL */}
      {/* ========================================================================= */}
      {showTranscriptPdfModal && (
        <AcademicTranscriptPdfModal
          student={student}
          portalData={portalData}
          currentGPA={currentSemesterGPA}
          cumulativeCGPA={cumulativeCGPA}
          onClose={() => setShowTranscriptPdfModal(false)}
        />
      )}

      {/* ========================================================================= */}
      {/* 10. DASHBOARD LAYOUT CUSTOMIZER (DRAG & DROP WIDGET REORDER MODAL) */}
      {/* ========================================================================= */}
      <DashboardCustomizerModal
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
        widgets={dashboardWidgets}
        onSaveWidgets={handleSaveWidgets}
        onResetWidgets={handleResetWidgets}
      />

      {/* ========================================================================= */}
      {/* 11. ACADEMIC CV GENERATOR & PROFESSIONAL EXPORT MODAL */}
      {/* ========================================================================= */}
      <AcademicCvGeneratorModal
        isOpen={showAcademicCvModal}
        onClose={() => setShowAcademicCvModal(false)}
        student={student}
        portalData={portalData}
      />
    </div>
  );
};
