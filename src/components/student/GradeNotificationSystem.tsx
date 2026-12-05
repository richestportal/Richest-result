import React, { useState, useEffect } from 'react';
import {
  Bell,
  CheckCircle2,
  AlertCircle,
  Mail,
  Award,
  Sparkles,
  ExternalLink,
  X,
  Volume2,
  VolumeX,
  Send,
  Clock,
  ShieldCheck,
  ChevronRight,
  RefreshCw,
  Eye,
  BookOpen,
  GraduationCap
} from 'lucide-react';
import { Student, GradePostNotification } from '../../types';
import confetti from 'canvas-confetti';

interface GradeNotificationSystemProps {
  student: Student;
  onNavigateToResults?: () => void;
  onNavigateToCourseProgress?: () => void;
}

const INITIAL_GRADE_NOTIFICATIONS: GradePostNotification[] = [
  {
    id: 'notif-1',
    studentId: 'std-1',
    courseCode: 'NUR 213',
    courseTitle: 'Medical-Surgical Nursing I (Pathology & Care)',
    lecturerName: 'Prof. Ibrahim Bello Danbatta',
    assessmentType: 'CA2 Mid-Semester Test',
    score: 18,
    maxScore: 20,
    gradeLetter: 'A',
    percentage: 90,
    lecturerRemarks: 'Outstanding critical reasoning on acute diabetic ketoacidosis nursing care plans.',
    publishedAt: 'Just now (Today 09:42 AM)',
    isRead: false,
    channel: 'toast',
    emailSentStatus: 'dispatched',
    studentEmail: 'student@rigchest.edu.ng'
  },
  {
    id: 'notif-2',
    studentId: 'std-1',
    courseCode: 'PCO 215',
    courseTitle: 'Clinical Pharmacology for Health Sciences',
    lecturerName: 'Pharm. Aisha Kabir Danbatta',
    assessmentType: 'CA1 Assessment',
    score: 19,
    maxScore: 20,
    gradeLetter: 'A',
    percentage: 95,
    lecturerRemarks: 'Flawless aminoglycoside therapeutic drug monitoring calculations.',
    publishedAt: 'Yesterday at 04:15 PM',
    isRead: true,
    channel: 'email',
    emailSentStatus: 'dispatched',
    studentEmail: 'student@rigchest.edu.ng'
  },
  {
    id: 'notif-3',
    studentId: 'std-1',
    courseCode: 'MLS 217',
    courseTitle: 'Diagnostic Hematology & Blood Transfusion',
    lecturerName: 'Mal. Abdullahi Mukhtar',
    assessmentType: 'Laboratory Practical Exam',
    score: 16,
    maxScore: 20,
    gradeLetter: 'B',
    percentage: 80,
    lecturerRemarks: 'Good microscope morphology identification of sickle cell variants.',
    publishedAt: '3 days ago',
    isRead: true,
    channel: 'in_app',
    emailSentStatus: 'dispatched',
    studentEmail: 'student@rigchest.edu.ng'
  }
];

export const GradeNotificationSystem: React.FC<GradeNotificationSystemProps> = ({
  student,
  onNavigateToResults,
  onNavigateToCourseProgress
}) => {
  const [notifications, setNotifications] = useState<GradePostNotification[]>(INITIAL_GRADE_NOTIFICATIONS);
  const [activeToast, setActiveToast] = useState<GradePostNotification | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [emailPreviewModal, setEmailPreviewModal] = useState<GradePostNotification | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [emailAlertsEnabled, setEmailAlertsEnabled] = useState(true);

  // Unread count
  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Sound chime
  const playChime = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    } catch (e) {
      // Audio not permitted or supported
    }
  };

  // Trigger real-time grade simulation
  const handleSimulateGradePost = (scenarioIndex: number) => {
    const scenarios = [
      {
        courseCode: 'NUR 211',
        courseTitle: 'Foundations of Nursing Practice II',
        lecturerName: 'Dr. Halima S. Aliyu',
        assessmentType: 'Clinical OSCE Exam' as const,
        score: 19,
        maxScore: 20,
        gradeLetter: 'A' as const,
        percentage: 95,
        lecturerRemarks: 'Flawless sterile catheterization and aseptic wound dressing demonstration.'
      },
      {
        courseCode: 'CHE 219',
        courseTitle: 'Primary Health Care & Community Epidemiology',
        lecturerName: 'Dr. Zainab B. Aliyu',
        assessmentType: 'CA2 Mid-Semester Test' as const,
        score: 18,
        maxScore: 20,
        gradeLetter: 'A' as const,
        percentage: 90,
        lecturerRemarks: 'Thorough epidemiological outbreak investigation survey analysis.'
      },
      {
        courseCode: 'ANA 201',
        courseTitle: 'Gross Anatomy & Histology Demonstration',
        lecturerName: 'Dr. Usman Farouk',
        assessmentType: 'Laboratory Practical Exam' as const,
        score: 17,
        maxScore: 20,
        gradeLetter: 'B' as const,
        percentage: 85,
        lecturerRemarks: 'Precise identification of cranial nerves and vascular supply structures.'
      }
    ];

    const scenario = scenarios[scenarioIndex % scenarios.length];

    const newNotif: GradePostNotification = {
      id: `notif-${Date.now()}`,
      studentId: student.id,
      courseCode: scenario.courseCode,
      courseTitle: scenario.courseTitle,
      lecturerName: scenario.lecturerName,
      assessmentType: scenario.assessmentType,
      score: scenario.score,
      maxScore: scenario.maxScore,
      gradeLetter: scenario.gradeLetter,
      percentage: scenario.percentage,
      lecturerRemarks: scenario.lecturerRemarks,
      publishedAt: 'Just now',
      isRead: false,
      channel: 'toast',
      emailSentStatus: emailAlertsEnabled ? 'dispatched' : 'pending',
      studentEmail: student.email || 'student@rigchest.edu.ng'
    };

    setNotifications([newNotif, ...notifications]);
    setActiveToast(newNotif);
    playChime();
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.2 } });

    // Auto dismiss toast after 8 seconds
    setTimeout(() => {
      setActiveToast(prev => (prev?.id === newNotif.id ? null : prev));
    }, 8000);
  };

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  return (
    <>
      {/* ================= REAL-TIME GRADE RELEASE TOAST ALERT ================= */}
      {activeToast && (
        <div className="fixed top-5 right-5 z-50 max-w-md w-full bg-slate-950 text-white rounded-3xl p-5 shadow-2xl border-2 border-emerald-500/80 animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shrink-0">
                <Award className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                  New Grade Published
                </span>
                <p className="text-xs text-slate-400 mt-0.5">{activeToast.publishedAt}</p>
              </div>
            </div>

            <button
              onClick={() => setActiveToast(null)}
              className="p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono font-black text-xs text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                  {activeToast.courseCode}
                </span>
                <h4 className="font-extrabold text-sm text-white mt-1">
                  {activeToast.assessmentType}
                </h4>
              </div>

              <div className="text-right">
                <span className="text-2xl font-black text-emerald-400 font-mono">
                  {activeToast.score}/{activeToast.maxScore}
                </span>
                <span className="text-[10px] font-bold text-emerald-300 block">
                  Grade {activeToast.gradeLetter} ({activeToast.percentage}%)
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-300 italic bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
              "{activeToast.lecturerRemarks}"
            </p>

            <p className="text-[10px] text-slate-400">
              Published by: <strong className="text-slate-200">{activeToast.lecturerName}</strong>
              {emailAlertsEnabled && (
                <span className="ml-2 text-emerald-400 font-semibold">• Dispatched to student email</span>
              )}
            </p>

            <div className="pt-2 flex items-center gap-2">
              {onNavigateToCourseProgress && (
                <button
                  onClick={() => {
                    setActiveToast(null);
                    onNavigateToCourseProgress();
                  }}
                  className="flex-1 py-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>View in Progress Meter</span>
                </button>
              )}

              <button
                onClick={() => {
                  setEmailPreviewModal(activeToast);
                  setActiveToast(null);
                }}
                className="py-1.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>View Email</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= GRADE NOTIFICATION BELL TRIGGER (Top Right / Portal Bar) ================= */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsDrawerOpen(!isDrawerOpen)}
            className="relative p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:scale-105 transition-transform cursor-pointer"
            title="Open Grade Notification Center"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-600 text-white font-black text-[10px] flex items-center justify-center shadow-md animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">
                Automated Lecturer Grade Dispatch System
              </h3>
              <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-black px-2 py-0.5 rounded-full">
                Active
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Triggers instant pop-up toast alerts, audio chimes, and official dispatch emails whenever continuous assessment scores are recorded.
            </p>
          </div>
        </div>

        {/* Quick Simulation Trigger Buttons */}
        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <button
            onClick={() => handleSimulateGradePost(0)}
            className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            title="Simulate lecturer posting NUR 211 OSCE score"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Simulate Grade Release (NUR 211)</span>
          </button>

          <button
            onClick={() => setIsDrawerOpen(!isDrawerOpen)}
            className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Grade Center ({notifications.length})</span>
          </button>
        </div>
      </div>

      {/* ================= GRADE NOTIFICATION DRAWER / PANEL ================= */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex justify-end">
          <div className="bg-white dark:bg-slate-900 max-w-md w-full h-full p-6 shadow-2xl overflow-y-auto space-y-5 border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between">
            <div className="space-y-4">
              {/* Drawer Top */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-black text-slate-900 dark:text-white text-base">
                    Grade Notification Logs
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllAsRead}
                      className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                  <button
                    onClick={() => setIsDrawerOpen(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Notification Settings Toggle */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-indigo-500" /> Student Email Dispatch ({student.email || 'student@rigchest.edu.ng'})
                  </span>
                  <button
                    onClick={() => setEmailAlertsEnabled(!emailAlertsEnabled)}
                    className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] transition-colors ${
                      emailAlertsEnabled ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-600'
                    }`}
                  >
                    {emailAlertsEnabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>

                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-amber-500" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />} Audio Chime
                  </span>
                  <button
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] transition-colors ${
                      soundEnabled ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-600'
                    }`}
                  >
                    {soundEnabled ? 'On' : 'Muted'}
                  </button>
                </div>
              </div>

              {/* Notification Logs List */}
              <div className="space-y-3">
                {notifications.map(n => (
                  <div
                    key={n.id}
                    onClick={() => handleMarkAsRead(n.id)}
                    className={`p-4 rounded-2xl border transition-all space-y-2.5 ${
                      !n.isRead
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-slate-900 text-white">
                          {n.courseCode}
                        </span>
                        {!n.isRead && (
                          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                        )}
                      </div>

                      <div className="text-right">
                        <span className="font-mono font-black text-base text-emerald-700 dark:text-emerald-400">
                          {n.score}/{n.maxScore} ({n.gradeLetter})
                        </span>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-xs">{n.assessmentType}</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">{n.courseTitle}</p>
                    </div>

                    {n.lecturerRemarks && (
                      <p className="text-[11px] text-slate-700 dark:text-slate-300 italic bg-white/60 dark:bg-slate-800/60 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
                        "{n.lecturerRemarks}"
                      </p>
                    )}

                    <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400">
                      <span>Lecturer: {n.lecturerName}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEmailPreviewModal(n);
                        }}
                        className="text-emerald-700 dark:text-emerald-400 font-bold hover:underline flex items-center gap-1"
                      >
                        <Mail className="w-3 h-3" /> Email Preview
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => {
                  setIsDrawerOpen(false);
                  if (onNavigateToResults) onNavigateToResults();
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Award className="w-4 h-4" />
                <span>Open Official Statement of Results</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: SIMULATED INSTITUTIONAL EMAIL PREVIEW ================= */}
      {emailPreviewModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full p-6 space-y-5 border border-slate-200 dark:border-slate-800 shadow-2xl my-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-indigo-600" />
                <h3 className="font-black text-slate-900 dark:text-white text-base">
                  Official Grade Notification Email Dispatch
                </h3>
              </div>
              <button
                onClick={() => setEmailPreviewModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Email Client Simulation Frame */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4 space-y-3 text-xs">
              <div className="space-y-1 pb-3 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400">
                <p><strong>From:</strong> Directorate of Academic Records & Examinations &lt;academic-records@rigchest.edu.ng&gt;</p>
                <p><strong>To:</strong> {student.fullName} &lt;{student.email || 'student@rigchest.edu.ng'}&gt;</p>
                <p><strong>Subject:</strong> [OFFICIAL] New Assessment Grade Released: {emailPreviewModal.courseCode} ({emailPreviewModal.assessmentType})</p>
                <p><strong>Date:</strong> {new Date().toUTCString()}</p>
              </div>

              {/* Formatted Institutional Email Body */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4 text-slate-800 dark:text-slate-200">
                <div className="border-b-2 border-emerald-700 pb-3 text-center">
                  <h4 className="font-black text-sm text-slate-900 dark:text-white">
                    RICHEST GERAWA COLLEGE OF HEALTH SCIENCE & TECHNOLOGY
                  </h4>
                  <p className="text-[10px] text-slate-500">Continuous Assessment & Examination Notification Gateway</p>
                </div>

                <p>Dear <strong>{student.fullName}</strong> (Matric: <span className="font-mono">{student.matricNumber}</span>),</p>

                <p className="leading-relaxed">
                  This is an automated notification to inform you that your course instructor, <strong>{emailPreviewModal.lecturerName}</strong>, has published scores for <strong>{emailPreviewModal.courseCode} — {emailPreviewModal.courseTitle}</strong>.
                </p>

                {/* Score Breakdown Table */}
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-700 dark:text-slate-300">Assessment Component:</span>
                    <span className="font-bold">{emailPreviewModal.assessmentType}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-700 dark:text-slate-300">Score Awarded:</span>
                    <span className="font-mono font-black text-base text-emerald-700 dark:text-emerald-400">
                      {emailPreviewModal.score} / {emailPreviewModal.maxScore} pts ({emailPreviewModal.percentage}%)
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-700 dark:text-slate-300">Letter Grade:</span>
                    <span className="font-mono font-black text-sm text-emerald-800 dark:text-emerald-300">
                      Grade {emailPreviewModal.gradeLetter}
                    </span>
                  </div>
                  {emailPreviewModal.lecturerRemarks && (
                    <div className="pt-2 border-t border-emerald-200 dark:border-emerald-800 text-[11px]">
                      <span className="font-bold text-slate-700 dark:text-slate-300">Instructor Remarks:</span>
                      <p className="italic text-emerald-900 dark:text-emerald-200 mt-0.5">"{emailPreviewModal.lecturerRemarks}"</p>
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-slate-500">
                  You can inspect your full semester GPA trajectory and continuous assessment transcripts directly on your Student Information Portal.
                </p>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-700 text-[10px] text-slate-400 text-center">
                  <p>Richest Gerawa College of Health Science and Technology Kano</p>
                  <p>Directorate of Academic Affairs & Records</p>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setEmailPreviewModal(null)}
                className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
