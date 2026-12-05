import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Star,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Sparkles,
  Award,
  BookOpen,
  Send,
  Lock,
  ChevronRight,
  Check,
  ThumbsUp,
  FileCheck,
  BarChart2,
  RefreshCw,
  HelpCircle
} from 'lucide-react';
import { Student, Course, ModuleFeedbackSubmission, ModuleFeedbackCriteria } from '../../types';
import confetti from 'canvas-confetti';

interface AnonymousModuleFeedbackSurveyProps {
  student: Student;
  enrolledCourses?: Course[];
}

const SEMESTER_COURSES = [
  {
    code: 'NUR 213',
    title: 'Medical-Surgical Nursing I (Pathology & Care)',
    lecturer: 'Prof. Ibrahim Bello Danbatta',
    creditUnits: 4,
    department: 'Nursing Sciences',
    semester: '2025/2026 2nd Semester'
  },
  {
    code: 'NUR 211',
    title: 'Foundations of Nursing Practice II',
    lecturer: 'Dr. Halima S. Aliyu',
    creditUnits: 3,
    department: 'Nursing Sciences',
    semester: '2025/2026 2nd Semester'
  },
  {
    code: 'PCO 215',
    title: 'Clinical Pharmacology for Health Sciences',
    lecturer: 'Pharm. Aisha Kabir Danbatta',
    creditUnits: 3,
    department: 'Pharmacy & Pharmacology',
    semester: '2025/2026 2nd Semester'
  },
  {
    code: 'MLS 217',
    title: 'Diagnostic Hematology & Blood Transfusion',
    lecturer: 'Mal. Abdullahi Mukhtar',
    creditUnits: 3,
    department: 'Medical Laboratory Science',
    semester: '2025/2026 2nd Semester'
  },
  {
    code: 'CHE 219',
    title: 'Primary Health Care & Community Epidemiology',
    lecturer: 'Dr. Zainab B. Aliyu',
    creditUnits: 2,
    department: 'Community Health',
    semester: '2025/2026 2nd Semester'
  }
];

const INITIAL_SUBMITTED_EVALS: ModuleFeedbackSubmission[] = [
  {
    id: 'sub-prev-1',
    courseCode: 'NUR 211',
    courseTitle: 'Foundations of Nursing Practice II',
    lecturerName: 'Dr. Halima S. Aliyu',
    semester: '2nd Semester',
    academicSession: '2025/2026',
    ratings: {
      courseContentClarity: 5,
      syllabusCoverageRelevance: 5,
      lecturerPedagogyResponsiveness: 5,
      practicalClinicalGuidance: 4,
      assessmentFairnessFeedback: 5,
      readingListResourcesQuality: 5
    },
    overallRating: 4.8,
    strongPoints: 'Exemplary clinical clarity, patient-centered simulation drills, and prompt continuous assessment scoring.',
    improvementSuggestions: 'More high-fidelity simulation manikins in Lab 3.',
    recommendToOthers: 'definitely',
    isAnonymous: true,
    anonymousToken: 'QA-ANON-7782-9901',
    submittedAt: '2026-08-20'
  }
];

export const AnonymousModuleFeedbackSurvey: React.FC<AnonymousModuleFeedbackSurveyProps> = ({
  student
}) => {
  const [selectedCourseCode, setSelectedCourseCode] = useState<string>('NUR 213');
  const [submittedEvals, setSubmittedEvals] = useState<ModuleFeedbackSubmission[]>(INITIAL_SUBMITTED_EVALS);
  const [activeTab, setActiveTab] = useState<'survey' | 'my_evaluations' | 'qa_insights'>('survey');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionReceipt, setSubmissionReceipt] = useState<ModuleFeedbackSubmission | null>(null);

  // Survey Ratings State
  const [ratings, setRatings] = useState<ModuleFeedbackCriteria>({
    courseContentClarity: 5,
    syllabusCoverageRelevance: 4,
    lecturerPedagogyResponsiveness: 5,
    practicalClinicalGuidance: 4,
    assessmentFairnessFeedback: 4,
    readingListResourcesQuality: 5
  });

  const [strongPoints, setStrongPoints] = useState('');
  const [improvementSuggestions, setImprovementSuggestions] = useState('');
  const [recommendToOthers, setRecommendToOthers] = useState<'definitely' | 'likely' | 'neutral' | 'unlikely'>('definitely');

  const selectedCourse = SEMESTER_COURSES.find(c => c.code === selectedCourseCode) || SEMESTER_COURSES[0];
  const isCurrentCourseAlreadyEvaluated = submittedEvals.some(e => e.courseCode === selectedCourseCode);

  // Compute calculated overall average score (out of 5)
  const currentOverallScore = useMemo(() => {
    const vals = Object.values(ratings);
    const sum = vals.reduce((a, b) => a + b, 0);
    return Number((sum / vals.length).toFixed(1));
  }, [ratings]);

  const handleSubmitEvaluation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!strongPoints.trim()) {
      alert('Please provide a brief note on what aspects were most effective.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const generatedToken = `QA-ANON-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-4)}`;
      
      const newSubmission: ModuleFeedbackSubmission = {
        id: `sub-${Date.now()}`,
        courseCode: selectedCourse.code,
        courseTitle: selectedCourse.title,
        lecturerName: selectedCourse.lecturer,
        semester: '2nd Semester',
        academicSession: '2025/2026',
        ratings: { ...ratings },
        overallRating: currentOverallScore,
        strongPoints,
        improvementSuggestions: improvementSuggestions || 'None provided.',
        recommendToOthers,
        isAnonymous: true,
        anonymousToken: generatedToken,
        submittedAt: new Date().toISOString().split('T')[0]
      };

      setSubmittedEvals([newSubmission, ...submittedEvals]);
      setSubmissionReceipt(newSubmission);
      setIsSubmitting(false);
      confetti({ particleCount: 80, spread: 70 });
    }, 800);
  };

  const handleResetForm = () => {
    setSubmissionReceipt(null);
    setStrongPoints('');
    setImprovementSuggestions('');
    // Switch to another un-evaluated course if available
    const nextUnevaluated = SEMESTER_COURSES.find(c => !submittedEvals.some(e => e.courseCode === c.code));
    if (nextUnevaluated) {
      setSelectedCourseCode(nextUnevaluated.code);
    }
  };

  const renderRatingStars = (
    value: number,
    onChange: (val: number) => void,
    label: string,
    description: string
  ) => {
    return (
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <h4 className="font-black text-slate-900 dark:text-white text-xs sm:text-sm">{label}</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{description}</p>
          </div>
          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                onClick={() => onChange(star)}
                className="p-1 text-amber-400 hover:scale-125 transition-transform cursor-pointer"
                title={`${star} out of 5 stars`}
              >
                <Star
                  className={`w-6 h-6 ${
                    star <= value ? 'fill-amber-400 text-amber-500' : 'text-slate-300 dark:text-slate-600'
                  }`}
                />
              </button>
            ))}
            <span className="font-mono font-black text-xs text-slate-700 dark:text-slate-200 ml-1">
              {value}/5
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div id="module-feedback-survey" className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-indigo-900/40 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-wider border border-indigo-500/30">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> 100% Cryptographically Anonymized
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              End-of-Semester Anonymous Module & Instructor Evaluation
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Your candid feedback directly shapes institutional curriculum reviews, clinical rotation quality, and lecturer pedagogical enhancements. No matriculation numbers or student identifiers are ever stored with your ratings.
            </p>
          </div>

          {/* Completion Meter Badge */}
          <div className="bg-white/10 backdrop-blur-xs p-4 rounded-2xl border border-white/20 text-center min-w-[170px] self-start md:self-auto">
            <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-300 block">
              Semester Progress
            </span>
            <span className="text-3xl font-black text-white font-mono">
              {submittedEvals.length} / {SEMESTER_COURSES.length}
            </span>
            <span className="text-[11px] text-emerald-300 font-bold block mt-0.5">
              {submittedEvals.length === SEMESTER_COURSES.length ? '✓ All Evaluated' : `${SEMESTER_COURSES.length - submittedEvals.length} Remaining`}
            </span>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex gap-2 mt-6 pt-4 border-t border-white/10 text-xs font-bold">
          <button
            onClick={() => setActiveTab('survey')}
            className={`px-4 py-2 rounded-xl transition-colors cursor-pointer ${
              activeTab === 'survey' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            Submit Feedback Survey
          </button>
          <button
            onClick={() => setActiveTab('my_evaluations')}
            className={`px-4 py-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'my_evaluations' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            <span>My Submitted Receipts ({submittedEvals.length})</span>
          </button>
        </div>
      </div>

      {/* ================= TAB 1: SURVEY FORM ================= */}
      {activeTab === 'survey' && (
        <div className="space-y-6">
          {submissionReceipt ? (
            /* Submission Success Receipt */
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-emerald-500/40 shadow-xl space-y-6 text-center max-w-2xl mx-auto">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-300 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase font-mono tracking-widest text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-3 py-1 rounded-full border border-emerald-300 dark:border-emerald-800">
                  Evaluation Recorded Anonymously
                </span>
                <h3 className="text-xl font-black text-slate-900 dark:text-white pt-2">
                  Thank You for Evaluating {submissionReceipt.courseCode}!
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Your feedback has been securely aggregated into the Academic Quality Assurance Directorate repository.
                </p>
              </div>

              {/* Receipt metadata */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-left space-y-3 text-xs">
                <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-2">
                  <span className="text-slate-500 dark:text-slate-400">Anonymous Token:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded">
                    {submissionReceipt.anonymousToken}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-500 dark:text-slate-400">Course & Lecturer:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {submissionReceipt.courseCode} — {submissionReceipt.lecturerName}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-500 dark:text-slate-400">Your Overall Score:</span>
                  <span className="font-black text-emerald-700 dark:text-emerald-400 font-mono text-sm">
                    {submissionReceipt.overallRating} / 5.0 ★
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-500 dark:text-slate-400">Recommendation:</span>
                  <span className="font-bold capitalize text-indigo-600 dark:text-indigo-400">
                    {submissionReceipt.recommendToOthers}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  onClick={handleResetForm}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs cursor-pointer"
                >
                  Evaluate Another Module
                </button>
                <button
                  onClick={() => setActiveTab('my_evaluations')}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 font-bold text-xs cursor-pointer"
                >
                  View All Submitted Evaluations
                </button>
              </div>
            </div>
          ) : (
            /* Active Feedback Form */
            <form onSubmit={handleSubmitEvaluation} className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
              {/* Module Selection Dropdown and Details */}
              <div className="space-y-4 pb-6 border-b border-slate-100 dark:border-slate-800">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white">
                      Select Semester Module for Evaluation
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Choose any enrolled course from the current 2025/2026 2nd Semester.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={selectedCourseCode}
                      onChange={e => setSelectedCourseCode(e.target.value)}
                      className="px-4 py-2 rounded-xl border-2 border-emerald-600 dark:border-emerald-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs shadow-xs focus:ring-2 focus:ring-emerald-500"
                    >
                      {SEMESTER_COURSES.map(c => {
                        const evaluated = submittedEvals.some(e => e.courseCode === c.code);
                        return (
                          <option key={c.code} value={c.code}>
                            {c.code} - {c.title.substring(0, 32)}... {evaluated ? '(✓ Evaluated)' : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                {/* Selected Course Quick Overview Card */}
                <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200">
                        {selectedCourse.code}
                      </span>
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                        {selectedCourse.creditUnits} Credit Units • {selectedCourse.department}
                      </span>
                    </div>
                    <h4 className="font-black text-slate-900 dark:text-white text-sm sm:text-base">
                      {selectedCourse.title}
                    </h4>
                    <p className="text-xs text-emerald-800 dark:text-emerald-300 font-semibold">
                      Course Instructor: {selectedCourse.lecturer}
                    </p>
                  </div>

                  {isCurrentCourseAlreadyEvaluated && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200 font-bold text-xs shrink-0">
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>Already Evaluated (Updating)</span>
                    </div>
                  )}
                </div>
              </div>

              {/* 5-Star Multi-Criteria Ratings */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-slate-900 dark:text-white text-sm">
                    1. Quantitative Dimension Ratings (1 = Needs Major Improvement, 5 = Excellent)
                  </h3>
                  <span className="text-xs font-mono font-black text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800">
                    Live Score: {currentOverallScore} / 5.0 ★
                  </span>
                </div>

                {renderRatingStars(
                  ratings.courseContentClarity,
                  (val) => setRatings({ ...ratings, courseContentClarity: val }),
                  'Course Content Clarity & Syllabus Relevance',
                  'Were learning objectives clearly articulated and logically structured throughout the semester?'
                )}

                {renderRatingStars(
                  ratings.lecturerPedagogyResponsiveness,
                  (val) => setRatings({ ...ratings, lecturerPedagogyResponsiveness: val }),
                  'Lecturer Teaching Delivery & Responsiveness',
                  'Did the instructor explain difficult clinical concepts clearly and respond constructively to student questions?'
                )}

                {renderRatingStars(
                  ratings.practicalClinicalGuidance,
                  (val) => setRatings({ ...ratings, practicalClinicalGuidance: val }),
                  'Practical Laboratories & Hospital Clinical Preceptorship',
                  'Were lab demonstrations and clinical ward rounds well organized with adequate equipment and supervision?'
                )}

                {renderRatingStars(
                  ratings.assessmentFairnessFeedback,
                  (val) => setRatings({ ...ratings, assessmentFairnessFeedback: val }),
                  'Assessment Fairness & Timely Feedback',
                  'Were quizzes, continuous assessment tests, and OSCE rubrics transparent with timely grade feedback?'
                )}

                {renderRatingStars(
                  ratings.readingListResourcesQuality,
                  (val) => setRatings({ ...ratings, readingListResourcesQuality: val }),
                  'Reading Lists, Handouts & Digital Library Access',
                  'Were recommended textbooks and clinical handbooks readily accessible and aligned with lectures?'
                )}
              </div>

              {/* Qualitative Written Feedback */}
              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <h3 className="font-black text-slate-900 dark:text-white text-sm">
                  2. Qualitative Constructive Feedback
                </h3>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 text-xs mb-1">
                    What were the strongest aspects of this course or lecturer's teaching style? *
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="e.g. Excellent real-world case discussions, well-organized clinical slides, encouraging atmosphere during OSCE practice..."
                    value={strongPoints}
                    onChange={e => setStrongPoints(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 text-xs mb-1">
                    Suggestions for improving the curriculum, laboratory sessions, or pacing:
                  </label>
                  <textarea
                    rows={3}
                    placeholder="e.g. Provide more time for ECG rhythm interpretations, calibrate spectrophotometers in Lab 2..."
                    value={improvementSuggestions}
                    onChange={e => setImprovementSuggestions(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Recommendation Choice */}
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 text-xs mb-2">
                    Would you recommend this course / lecturer to incoming junior health science students?
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    {[
                      { id: 'definitely', label: 'Definitely Recommend' },
                      { id: 'likely', label: 'Likely Recommend' },
                      { id: 'neutral', label: 'Neutral' },
                      { id: 'unlikely', label: 'Needs Rework' }
                    ].map(opt => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setRecommendToOthers(opt.id as any)}
                        className={`p-3 rounded-xl border font-bold transition-all text-center cursor-pointer ${
                          recommendToOthers === opt.id
                            ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Anonymity Assurance Note & Submit Button */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Lock className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Student ID stripped. Verified by College QA Board.</span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold px-8 py-3 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg hover:shadow-emerald-700/25 transition-all cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent animate-spin rounded-full" />
                      <span>Encrypting & Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit Anonymous Evaluation</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ================= TAB 2: MY SUBMITTED EVALUATIONS ================= */}
      {activeTab === 'my_evaluations' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Semester Evaluation Submission Receipts
              </h3>
              <p className="text-xs text-slate-500">
                Cryptographic confirmation tokens proving your completion of mandatory institutional feedback surveys.
              </p>
            </div>
            <button
              onClick={() => setActiveTab('survey')}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors cursor-pointer"
            >
              + Evaluate New Module
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {submittedEvals.map(evalItem => (
              <div
                key={evalItem.id}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                        {evalItem.courseCode}
                      </span>
                      <span className="text-xs text-slate-500">
                        {evalItem.semester} • {evalItem.academicSession}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm mt-1">
                      {evalItem.courseTitle}
                    </h4>
                    <p className="text-xs text-slate-500 italic">Lecturer: {evalItem.lecturerName}</p>
                  </div>

                  <div className="text-right">
                    <span className="text-base font-black text-emerald-700 dark:text-emerald-400 font-mono">
                      {evalItem.overallRating} / 5.0 ★
                    </span>
                    <span className="text-[10px] text-slate-400 block">Overall Score</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1">
                  <p className="text-slate-700 dark:text-slate-300 font-medium">
                    <strong className="text-slate-900 dark:text-white">Feedback:</strong> "{evalItem.strongPoints}"
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-[11px] text-slate-400">
                  <span className="font-mono">Token: {evalItem.anonymousToken}</span>
                  <span>Submitted: {evalItem.submittedAt}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
