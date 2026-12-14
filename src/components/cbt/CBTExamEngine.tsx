import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CBTExam, CBTExamSettings, CBTQuestion, CBTResult } from '../../types';
import {
  Clock,
  ArrowRight,
  ArrowLeft,
  Award,
  ShieldAlert,
  PauseCircle,
  Ban,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CBTExamEngineProps {
  exam: CBTExam;
  studentId: string;
  onFinish: (result: CBTResult) => void;
  onClose: () => void;
}

interface SanitizedQuestion {
  id: string;
  questionText: string;
  questionType: 'multiple_choice' | 'true_false' | 'theory' | string;
  options: string[];
  marks: number;
  topic?: string;
  imageUrl?: string;
}

type AnswerValue = number | string;

export const CBTExamEngine: React.FC<CBTExamEngineProps> = ({ exam, studentId, onFinish, onClose }) => {
  const [loadingSession, setLoadingSession] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionStatus, setSessionStatus] = useState<'in_progress' | 'paused' | 'terminated' | 'submitted' | 'timed_out'>('in_progress');
  const [resumedNotice, setResumedNotice] = useState(false);

  const [questions, setQuestions] = useState<SanitizedQuestion[]>([]);
  const [settings, setSettings] = useState<CBTExamSettings>(
    exam.settings || {
      randomizeQuestions: false,
      randomizeOptions: false,
      navigationRule: 'free',
      attemptLimit: 1,
      autoSubmitOnTimeout: true,
      resultVisibility: 'immediate'
    }
  );

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, AnswerValue>>({});
  const [timeLeft, setTimeLeft] = useState(exam.durationMinutes * 60);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [tabWarningBanner, setTabWarningBanner] = useState<string | null>(null);

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [examResult, setExamResult] = useState<(CBTResult & { resultVisibility?: string; score?: number | null; percentage?: number | null; passed?: boolean | null }) | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const selectedAnswersRef = useRef(selectedAnswers);
  selectedAnswersRef.current = selectedAnswers;
  const sessionIdRef = useRef(sessionId);
  sessionIdRef.current = sessionId;

  const startOrRecoverSession = useCallback(async () => {
    setLoadingSession(true);
    setSessionError(null);
    try {
      const res = await fetch('/api/cbt/session/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examId: exam.id, studentId })
      });
      const data = await res.json();
      if (!res.ok) {
        setSessionError(data?.error || 'Unable to start examination session.');
        setLoadingSession(false);
        return;
      }

      setSessionId(data.session.id);
      setSessionStatus(data.session.status || 'in_progress');
      setTimeLeft(Math.max(0, Number(data.session.remainingSeconds ?? exam.durationMinutes * 60)));
      setSelectedAnswers(data.session.savedAnswers || {});
      setCurrentIdx(Math.max(0, Math.min((data.questions?.length || 1) - 1, Number(data.session.currentQuestionIndex) || 0)));
      setTabSwitchCount(Number(data.session.tabSwitchCount) || 0);
      setResumedNotice(Boolean(data.resumed));
      setQuestions(Array.isArray(data.questions) ? data.questions : []);
      if (data.settings) setSettings(data.settings);
    } catch {
      setSessionError('Network error while initializing secure CBT session. Please check your connection and retry.');
    } finally {
      setLoadingSession(false);
    }
  }, [exam.id, exam.durationMinutes, studentId]);

  useEffect(() => {
    startOrRecoverSession();
  }, [startOrRecoverSession]);

  const handleSubmitExam = useCallback(async (force = false) => {
    if (isSubmitted || isSubmitting) return;
    if (!force) {
      setConfirmSubmitOpen(true);
      return;
    }

    setConfirmSubmitOpen(false);
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch('/api/cbt/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examId: exam.id,
          studentId,
          sessionId: sessionIdRef.current,
          answers: selectedAnswersRef.current
        })
      });
      const data = await res.json();

      if (res.ok) {
        setExamResult(data);
        setIsSubmitted(true);
        setSessionStatus('submitted');
        if (data.passed) {
          confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
        }
        onFinish(data);
      } else {
        setSubmitError(data?.error || 'Unable to submit examination. Please retry.');
      }
    } catch {
      setSubmitError('Network error while submitting examination.');
    } finally {
      setIsSubmitting(false);
    }
  }, [exam.id, studentId, isSubmitted, isSubmitting, onFinish]);

  // Server-aligned countdown timer
  useEffect(() => {
    if (loadingSession || sessionError || isSubmitted || sessionStatus === 'paused' || sessionStatus === 'terminated') {
      return;
    }
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          if (settings.autoSubmitOnTimeout !== false) {
            handleSubmitExam(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [loadingSession, sessionError, isSubmitted, sessionStatus, settings.autoSubmitOnTimeout, handleSubmitExam]);

  // Tab switch & visibility monitoring
  useEffect(() => {
    if (loadingSession || !sessionId || isSubmitted || sessionStatus !== 'in_progress') return;

    const handleVisibility = async () => {
      if (document.hidden) {
        try {
          const res = await fetch('/api/cbt/session/event', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              sessionId,
              eventType: 'tab_switch',
              details: 'Candidate switched browser tab or left active examination window.'
            })
          });
          if (res.ok) {
            const data = await res.json();
            setTabSwitchCount(Number(data.tabSwitchCount) || 0);
            if (data.status === 'paused' || data.status === 'terminated') {
              setSessionStatus(data.status);
            }
            setTabWarningBanner(`Window focus loss recorded (#${data.tabSwitchCount}). Stay on the examination screen.`);
          }
        } catch {
          // ignore network hiccup on blur telemetry
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [loadingSession, sessionId, isSubmitted, sessionStatus]);

  // Periodic heartbeat to keep server status in sync (detect invigilator pause/terminate)
  useEffect(() => {
    if (loadingSession || !sessionId || isSubmitted || sessionStatus === 'terminated') return;
    const heartbeat = window.setInterval(async () => {
      try {
        const res = await fetch('/api/cbt/session/event', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId, eventType: 'heartbeat' })
        });
        if (res.ok) {
          const data = await res.json();
          if (typeof data.remainingSeconds === 'number') {
            setTimeLeft(data.remainingSeconds);
          }
          if (data.status && data.status !== sessionStatus) {
            setSessionStatus(data.status);
            if (data.status === 'timed_out' && settings.autoSubmitOnTimeout !== false) {
              handleSubmitExam(true);
            }
          }
        }
      } catch {
        // retry on next heartbeat
      }
    }, 20000);
    return () => window.clearInterval(heartbeat);
  }, [loadingSession, sessionId, isSubmitted, sessionStatus, settings.autoSubmitOnTimeout, handleSubmitExam]);

  const persistAnswerToServer = async (questionId: string, value: AnswerValue, nextIndex?: number) => {
    if (!sessionId || isSubmitted || sessionStatus !== 'in_progress') return;
    try {
      const payload: Record<string, unknown> = {
        sessionId,
        questionId,
        currentQuestionIndex: typeof nextIndex === 'number' ? nextIndex : currentIdx
      };
      if (typeof value === 'number') {
        payload.selectedOption = value;
      } else {
        payload.textResponse = value;
      }

      const res = await fetch('/api/cbt/session/save-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.status === 423) {
        setSessionStatus('paused');
      } else if (res.status === 409) {
        const d = await res.json();
        if (d.status === 'terminated') setSessionStatus('terminated');
      } else if (res.ok) {
        const d = await res.json();
        if (typeof d.remainingSeconds === 'number') {
          setTimeLeft(d.remainingSeconds);
        }
      }
    } catch {
      // answer remains in local state; retried on next save or submit
    }
  };

  const handleSelectOption = (qId: string, optionIndex: number) => {
    if (isSubmitted || sessionStatus !== 'in_progress') return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [qId]: optionIndex
    }));
    persistAnswerToServer(qId, optionIndex);
  };

  const handleTheoryChange = (qId: string, val: string) => {
    if (isSubmitted || sessionStatus !== 'in_progress') return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [qId]: val
    }));
  };

  const handleTheoryBlur = (qId: string) => {
    const val = selectedAnswers[qId];
    if (typeof val === 'string') {
      persistAnswerToServer(qId, val);
    }
  };

  const handleNavigate = (targetIdx: number) => {
    if (targetIdx < 0 || targetIdx >= questions.length) return;
    if (settings.navigationRule === 'no_backtrack' && targetIdx < currentIdx) return;
    if (settings.navigationRule === 'sequential' && targetIdx > currentIdx + 1) return;

    const currentQ = questions[currentIdx];
    if (currentQ && selectedAnswers[currentQ.id] !== undefined) {
      persistAnswerToServer(currentQ.id, selectedAnswers[currentQ.id], targetIdx);
    }
    setCurrentIdx(targetIdx);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const passPct = exam.passPercentage ?? exam.passMarkPercentage ?? 50;
  const currentQ = questions[currentIdx];
  const answeredCount = Object.keys(selectedAnswers).filter((k) => {
    const v = selectedAnswers[k];
    return typeof v === 'number' || (typeof v === 'string' && v.trim().length > 0);
  }).length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* CBT Header */}
        <div className="bg-[#062E22] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-emerald-900">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase bg-emerald-800 text-emerald-100 px-2 py-0.5 rounded border border-emerald-600/40 font-mono">
                {exam.courseCode}
              </span>
              <span className="text-xs font-semibold text-emerald-200">
                {exam.courseTitle}
              </span>
              {exam.examType && (
                <span className="text-[10px] font-semibold text-emerald-100 bg-emerald-900/80 px-2 py-0.5 rounded">
                  {exam.examType}
                </span>
              )}
            </div>
            <h2 className="text-base font-bold text-white mt-0.5">{exam.title}</h2>
          </div>

          {!isSubmitted && !loadingSession && !sessionError && (
            <div className="flex items-center gap-3">
              <div
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-sm font-mono font-bold tabular-nums ${
                  timeLeft < 180
                    ? 'bg-rose-950 text-rose-200 border-rose-700'
                    : 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{formatTime(timeLeft)}</span>
              </div>

              <button
                type="button"
                onClick={() => handleSubmitExam(false)}
                disabled={isSubmitting || sessionStatus !== 'in_progress'}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Examination'}
              </button>
            </div>
          )}
        </div>

        {/* Loading or Error States */}
        {loadingSession ? (
          <div className="p-12 text-center space-y-3">
            <RefreshCw className="w-7 h-7 text-emerald-700 animate-spin mx-auto" />
            <p className="text-sm font-semibold text-slate-800">Initializing Secure CBT Session...</p>
            <p className="text-xs text-slate-500">Verifying candidate eligibility and server-side examination clock.</p>
          </div>
        ) : sessionError ? (
          <div className="p-8 text-center max-w-md mx-auto space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Examination Access Blocked</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{sessionError}</p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={startOrRecoverSession}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Retry Verification
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
              >
                Return to Portal
              </button>
            </div>
          </div>
        ) : sessionStatus === 'terminated' ? (
          <div className="p-8 text-center max-w-md mx-auto space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
              <Ban className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Session Terminated by Invigilator</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              This examination session was ended by examination supervision and your saved responses have been recorded for review.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
            >
              Return to Student Portal
            </button>
          </div>
        ) : sessionStatus === 'paused' ? (
          <div className="p-8 text-center max-w-md mx-auto space-y-4">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <PauseCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Examination Session Paused</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Your timer has been frozen by the examination invigilator. Saved answers are safe; wait for supervision to resume your session.
            </p>
            <button
              type="button"
              onClick={startOrRecoverSession}
              className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Check Session Status
            </button>
          </div>
        ) : !isSubmitted && currentQ ? (
          <div className="grow overflow-y-auto p-6 space-y-4">
            {resumedNotice && (
              <div className="px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  Previous session recovered: {answeredCount} saved response(s) restored.
                </span>
                <button type="button" onClick={() => setResumedNotice(false)} className="text-emerald-700 hover:text-emerald-900">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {tabWarningBanner && (
              <div className="px-3.5 py-2 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                  {tabWarningBanner}
                </span>
                <button type="button" onClick={() => setTabWarningBanner(null)} className="text-amber-800">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {submitError && (
              <div className="px-3.5 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
                {submitError}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Main Question Area */}
              <div className="lg:col-span-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Question {currentIdx + 1} of {questions.length}
                  </span>
                  <div className="flex items-center gap-2">
                    {currentQ.topic && (
                      <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                        {currentQ.topic}
                      </span>
                    )}
                    <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200 tabular-nums">
                      {currentQ.marks} Mark{currentQ.marks > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>

                {currentQ.imageUrl && (
                  <div className="border border-slate-200 rounded-xl p-2 bg-slate-50 max-w-md">
                    <img
                      src={currentQ.imageUrl}
                      alt="Question visual aid"
                      className="max-h-56 w-auto rounded-lg object-contain mx-auto"
                    />
                  </div>
                )}

                <div className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
                  {currentQ.questionText}
                </div>

                {/* Options / Theory Input */}
                {currentQ.questionType === 'theory' ? (
                  <div className="space-y-2 pt-1">
                    <label className="text-xs font-semibold text-slate-600 block">
                      Candidate Written Response (auto-saved on blur or navigation)
                    </label>
                    <textarea
                      rows={6}
                      value={typeof selectedAnswers[currentQ.id] === 'string' ? (selectedAnswers[currentQ.id] as string) : ''}
                      onChange={(e) => handleTheoryChange(currentQ.id, e.target.value)}
                      onBlur={() => handleTheoryBlur(currentQ.id)}
                      placeholder="Type your clinical/theoretical response clearly here..."
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                ) : (
                  <div className="space-y-3 pt-1">
                    {(currentQ.options || []).map((opt, optIdx) => {
                      const isSelected = selectedAnswers[currentQ.id] === optIdx;
                      return (
                        <button
                          type="button"
                          key={optIdx}
                          onClick={() => handleSelectOption(currentQ.id, optIdx)}
                          className={`w-full text-left p-3.5 rounded-xl border cursor-pointer text-xs sm:text-sm font-medium transition-all flex items-center gap-3 ${
                            isSelected
                              ? 'border-emerald-700 bg-emerald-50 text-emerald-950 font-bold'
                              : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-slate-50/50'
                          }`}
                        >
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                              isSelected ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Prev / Next controls */}
                <div className="pt-5 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    disabled={currentIdx === 0 || settings.navigationRule === 'no_backtrack'}
                    onClick={() => handleNavigate(currentIdx - 1)}
                    className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    {settings.navigationRule === 'no_backtrack' ? 'Backtrack Locked' : 'Previous'}
                  </button>

                  <button
                    type="button"
                    disabled={currentIdx === questions.length - 1}
                    onClick={() => handleNavigate(currentIdx + 1)}
                    className="px-5 py-2 rounded-lg bg-[#062E22] text-white text-xs font-semibold hover:bg-emerald-900 disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
                  >
                    Next <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Right Question Palette */}
              <div className="lg:col-span-4 bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4 h-fit">
                <div>
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Question Matrix</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                    Answered: <strong className="text-emerald-700">{answeredCount}</strong> / {questions.length}
                  </p>
                  {tabSwitchCount > 0 && (
                    <p className="text-[11px] text-amber-700 font-semibold mt-1 tabular-nums">
                      Focus switches logged: {tabSwitchCount}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {questions.map((q, idx) => {
                    const ans = selectedAnswers[q.id];
                    const isAnswered = typeof ans === 'number' || (typeof ans === 'string' && ans.trim().length > 0);
                    const isCurrent = currentIdx === idx;
                    const navBlocked =
                      (settings.navigationRule === 'no_backtrack' && idx < currentIdx) ||
                      (settings.navigationRule === 'sequential' && idx > currentIdx + 1);

                    return (
                      <button
                        type="button"
                        key={q.id}
                        disabled={navBlocked}
                        onClick={() => handleNavigate(idx)}
                        className={`h-8 rounded-lg text-xs font-bold transition-all tabular-nums ${
                          isCurrent
                            ? 'ring-2 ring-emerald-700 bg-slate-900 text-white'
                            : isAnswered
                              ? 'bg-emerald-700 text-white'
                              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                        } disabled:opacity-40 cursor-pointer`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-slate-200 space-y-1.5 text-[11px] text-slate-600">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-emerald-700" />
                    <span>Answered & Auto-saved</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-white border border-slate-300" />
                    <span>Unanswered Question</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-slate-900 ring-2 ring-emerald-700" />
                    <span>Current Active Question</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Result Summary Screen */
          <div className="p-8 space-y-6 text-center max-w-lg mx-auto">
            {examResult && (
              <>
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
                  <Award className="w-8 h-8 text-emerald-700" />
                </div>

                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3 py-1 rounded border border-emerald-200">
                    Examination Submitted Successfully
                  </span>
                  <h2 className="text-2xl font-bold text-slate-900 mt-2">
                    {examResult.score === null
                      ? 'Submission Recorded for Official Release'
                      : examResult.passed
                        ? 'Examination Passed'
                        : 'Assessment Completed'}
                  </h2>
                </div>

                {examResult.score !== null && typeof examResult.percentage === 'number' ? (
                  <div className="p-6 rounded-2xl bg-[#062E22] text-white space-y-2">
                    <p className="text-xs text-emerald-200 font-semibold uppercase">Official Computed Score</p>
                    <p className="text-4xl font-bold text-emerald-300 tabular-nums">
                      {examResult.score} / {examResult.totalMarks}
                    </p>
                    <p className="text-xs text-emerald-100 tabular-nums">
                      Percentage: <strong className="text-white">{examResult.percentage.toFixed(1)}%</strong> • Pass Mark: {passPct}%
                    </p>
                  </div>
                ) : (
                  <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                    Your responses have been securely saved on the examination server. Scores will be published according to the examination release policy ({examResult.resultVisibility || 'after review'}).
                  </div>
                )}

                <div className="pt-2 flex justify-center">
                  <button
                    type="button"
                    onClick={onClose}
                    className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Return to Student Dashboard
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Confirmation Dialog before final submit */}
      {confirmSubmitOpen && (
        <div className="fixed inset-0 z-60 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-5 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">Confirm Examination Submission</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              You have answered <strong className="text-slate-900">{answeredCount}</strong> of{' '}
              <strong className="text-slate-900">{questions.length}</strong> questions. Once submitted, you cannot alter your responses.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmSubmitOpen(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Continue Writing
              </button>
              <button
                type="button"
                onClick={() => handleSubmitExam(true)}
                className="px-4 py-2 rounded-lg bg-[#062E22] text-white text-xs font-semibold hover:bg-emerald-900 cursor-pointer"
              >
                Yes, Submit Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
