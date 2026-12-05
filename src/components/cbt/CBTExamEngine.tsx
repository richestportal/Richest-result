import React, { useState, useEffect } from 'react';
import { CBTExam, CBTQuestion, CBTResult } from '../../types';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  ArrowLeft,
  Award,
  RotateCcw,
  Sparkles,
  ShieldAlert
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CBTExamEngineProps {
  exam: CBTExam;
  studentId: string;
  onFinish: (result: CBTResult) => void;
  onClose: () => void;
}

export const CBTExamEngine: React.FC<CBTExamEngineProps> = ({ exam, studentId, onFinish, onClose }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [qId: string]: number }>({});
  const [timeLeft, setTimeLeft] = useState(exam.durationMinutes * 60);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [examResult, setExamResult] = useState<CBTResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Timer countdown
  useEffect(() => {
    if (isSubmitted) return;
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isSubmitted]);

  const handleSelectOption = (qId: string, optionIndex: number) => {
    if (isSubmitted) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [qId]: optionIndex
    }));
  };

  const handleSubmitExam = async () => {
    if (isSubmitted || isSubmitting) return;
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/cbt/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examId: exam.id,
          studentId: studentId,
          answers: selectedAnswers
        })
      });

      if (res.ok) {
        const result: CBTResult = await res.json();
        setExamResult(result);
        setIsSubmitted(true);
        if (result.passed) {
          confetti({ particleCount: 90, spread: 60, origin: { y: 0.6 } });
        }
        onFinish(result);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const currentQ = exam.questions[currentIdx];
  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* CBT Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase bg-emerald-900 text-emerald-300 px-2 py-0.5 rounded border border-emerald-700 font-mono">
                {exam.courseCode}
              </span>
              <span className="text-xs font-semibold text-slate-300">
                {exam.courseTitle}
              </span>
            </div>
            <h2 className="text-base font-bold text-white mt-0.5">{exam.title}</h2>
          </div>

          {!isSubmitted && (
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-sm font-mono font-bold ${timeLeft < 180 ? 'bg-rose-950 text-rose-300 border-rose-800 animate-pulse' : 'bg-slate-800 text-emerald-400 border-slate-700'}`}>
                <Clock className="w-4 h-4" />
                <span>Time Remaining: {formatTime(timeLeft)}</span>
              </div>

              <button
                onClick={handleSubmitExam}
                disabled={isSubmitting}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors shadow-xs"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Test'}
              </button>
            </div>
          )}
        </div>

        {/* Exam Body */}
        {!isSubmitted ? (
          <div className="grow overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Main Question Area */}
            <div className="lg:col-span-8 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Question {currentIdx + 1} of {exam.questions.length}
                </span>
                <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  {currentQ.marks} Mark{currentQ.marks > 1 ? 's' : ''}
                </span>
              </div>

              <div className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
                {currentQ.questionText}
              </div>

              {/* Options */}
              <div className="space-y-3 pt-2">
                {currentQ.options.map((opt, optIdx) => {
                  const isSelected = selectedAnswers[currentQ.id] === optIdx;
                  return (
                    <div
                      key={optIdx}
                      onClick={() => handleSelectOption(currentQ.id, optIdx)}
                      className={`p-3.5 rounded-xl border cursor-pointer text-xs sm:text-sm font-medium transition-all flex items-center gap-3 ${isSelected ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold shadow-xs' : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-slate-50/50'}`}
                    >
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isSelected ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-700'}`}>
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{opt}</span>
                    </div>
                  );
                })}
              </div>

              {/* Prev / Next controls */}
              <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Previous
                </button>

                <button
                  type="button"
                  disabled={currentIdx === exam.questions.length - 1}
                  onClick={() => setCurrentIdx(prev => Math.min(exam.questions.length - 1, prev + 1))}
                  className="px-5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-40 flex items-center gap-1.5"
                >
                  Next <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Right Question Palette */}
            <div className="lg:col-span-4 bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Question Matrix</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Answered: <strong className="text-emerald-700">{answeredCount}</strong> / {exam.questions.length}
                </p>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {exam.questions.map((q, idx) => {
                  const isAnswered = selectedAnswers[q.id] !== undefined;
                  const isCurrent = currentIdx === idx;
                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIdx(idx)}
                      className={`h-8 rounded-lg text-xs font-bold transition-all ${isCurrent ? 'ring-2 ring-emerald-600 bg-slate-900 text-white' : isAnswered ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-slate-200 space-y-1.5 text-[11px] text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-emerald-600"></span>
                  <span>Answered Question</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-white border border-slate-300"></span>
                  <span>Unanswered Question</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-slate-900 ring-2 ring-emerald-600"></span>
                  <span>Current Active Question</span>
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
                  <Award className="w-8 h-8 text-emerald-600" />
                </div>

                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                    Examination Completed & Graded
                  </span>
                  <h2 className="text-2xl font-black text-slate-900 mt-2">
                    {examResult.passed ? 'Congratulations! Examination Passed' : 'Assessment Result Recorded'}
                  </h2>
                </div>

                {/* Score badge */}
                <div className="p-6 rounded-2xl bg-slate-900 text-white space-y-2">
                  <p className="text-xs text-slate-400 font-semibold uppercase">Official Computed Score</p>
                  <p className="text-4xl font-black text-emerald-400">
                    {examResult.score} / {examResult.totalMarks}
                  </p>
                  <p className="text-xs text-slate-300">
                    Percentage: <strong className="text-white">{examResult.percentage.toFixed(1)}%</strong> • Pass Mark: {exam.passPercentage}%
                  </p>
                </div>

                <div className="pt-2 flex justify-center gap-3">
                  <button
                    onClick={onClose}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-xs transition-colors"
                  >
                    Return to Student Dashboard
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
