import React, { useState, useEffect, useRef } from 'react';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Plus,
  Trash2,
  Volume2,
  VolumeX,
  Sparkles,
  BarChart2,
  Calendar,
  Layers,
  Award
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Student } from '../../types';

export interface StudySessionLog {
  id: string;
  courseCode: string;
  courseTitle: string;
  durationMinutes: number;
  timestamp: string;
  sessionType: 'focus' | 'manual';
  notes?: string;
}

interface StudySessionTimerWidgetProps {
  student: Student;
  portalData?: any;
}

type PomodoroMode = 'focus' | 'short_break' | 'long_break';

const MODE_DEFAULTS: Record<PomodoroMode, { label: string; minutes: number; color: string }> = {
  focus: { label: 'Focus Study', minutes: 25, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  short_break: { label: 'Short Break', minutes: 5, color: 'text-teal-600 bg-teal-50 border-teal-200' },
  long_break: { label: 'Long Break', minutes: 15, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' }
};

const DEFAULT_COURSES = [
  { code: 'NUR 213', title: 'Medical-Surgical Nursing I' },
  { code: 'PCO 215', title: 'Clinical Pharmacology for Health Sciences' },
  { code: 'MLS 217', title: 'Diagnostic Medical Microbiology' },
  { code: 'CHE 219', title: 'Community Health Epidemiology & Fieldwork' },
  { code: 'GNS 201', title: 'Nigerian Peoples and Culture' }
];

const INITIAL_LOGS: StudySessionLog[] = [
  {
    id: 'log-1',
    courseCode: 'NUR 213',
    courseTitle: 'Medical-Surgical Nursing I',
    durationMinutes: 50,
    timestamp: 'Yesterday, 16:30',
    sessionType: 'focus',
    notes: 'DKA insulin calculation equations and bedside telemetry'
  },
  {
    id: 'log-2',
    courseCode: 'PCO 215',
    courseTitle: 'Clinical Pharmacology for Health Sciences',
    durationMinutes: 45,
    timestamp: 'Yesterday, 19:15',
    sessionType: 'focus',
    notes: 'Aminoglycoside clearance graphs and nephrotoxicity markers'
  },
  {
    id: 'log-3',
    courseCode: 'MLS 217',
    courseTitle: 'Diagnostic Medical Microbiology',
    durationMinutes: 30,
    timestamp: '2 days ago',
    sessionType: 'manual',
    notes: 'Library textbook reading: Gram stain differential steps'
  },
  {
    id: 'log-4',
    courseCode: 'NUR 213',
    courseTitle: 'Medical-Surgical Nursing I',
    durationMinutes: 25,
    timestamp: '3 days ago',
    sessionType: 'focus',
    notes: 'NANDA-I nursing care plan framework review'
  }
];

export const StudySessionTimerWidget: React.FC<StudySessionTimerWidgetProps> = ({
  student,
  portalData
}) => {
  // Course selection
  const [selectedCourse, setSelectedCourse] = useState(DEFAULT_COURSES[0].code);

  // Timer state
  const [mode, setMode] = useState<PomodoroMode>('focus');
  const [customFocusMinutes, setCustomFocusMinutes] = useState(25);
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [pomodoroCount, setPomodoroCount] = useState(0);

  // Study log history
  const [logs, setLogs] = useState<StudySessionLog[]>(() => {
    try {
      const saved = localStorage.getItem(`study_timer_logs_${student.id || 'default'}`);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_LOGS;
  });

  // Manual Log Modal
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [manualCourse, setManualCourse] = useState(DEFAULT_COURSES[0].code);
  const [manualMinutes, setManualMinutes] = useState(45);
  const [manualNotes, setManualNotes] = useState('');

  // Persist logs
  useEffect(() => {
    try {
      localStorage.setItem(`study_timer_logs_${student.id || 'default'}`, JSON.stringify(logs));
    } catch (e) {
      console.error(e);
    }
  }, [logs, student.id]);

  // Audio Chime via Web Audio API
  const playChime = () => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      // Pleasant multi-tone chime (E5, G#5, B5, E6)
      const notes = [659.25, 830.61, 987.77, 1318.51];
      notes.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.15, ctx.currentTime + index * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + index * 0.12 + 0.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + index * 0.12);
        osc.stop(ctx.currentTime + index * 0.12 + 0.6);
      });
    } catch (e) {
      console.log('Audio chime not permitted or supported', e);
    }
  };

  // Timer Tick Interval
  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeftSeconds > 0) {
      interval = setInterval(() => {
        setTimeLeftSeconds(prev => prev - 1);
      }, 1000);
    } else if (timeLeftSeconds === 0 && isActive) {
      setIsActive(false);
      handleTimerComplete();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeftSeconds]);

  const handleTimerComplete = () => {
    playChime();

    if (mode === 'focus') {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      const currentCourseObj = DEFAULT_COURSES.find(c => c.code === selectedCourse);
      const newLog: StudySessionLog = {
        id: `log-${Date.now()}`,
        courseCode: selectedCourse,
        courseTitle: currentCourseObj?.title || 'Academic Coursework',
        durationMinutes: customFocusMinutes,
        timestamp: 'Just now',
        sessionType: 'focus',
        notes: `Pomodoro Focus Session #${pomodoroCount + 1}`
      };

      setLogs(prev => [newLog, ...prev]);
      setPomodoroCount(c => c + 1);

      // Auto-switch to short break
      setMode('short_break');
      setTimeLeftSeconds(MODE_DEFAULTS.short_break.minutes * 60);
    } else {
      // Switch back to focus
      setMode('focus');
      setTimeLeftSeconds(customFocusMinutes * 60);
    }
  };

  const handleSwitchMode = (newMode: PomodoroMode) => {
    setIsActive(false);
    setMode(newMode);
    if (newMode === 'focus') {
      setTimeLeftSeconds(customFocusMinutes * 60);
    } else {
      setTimeLeftSeconds(MODE_DEFAULTS[newMode].minutes * 60);
    }
  };

  const handleDurationChange = (mins: number) => {
    setCustomFocusMinutes(mins);
    if (mode === 'focus') {
      setIsActive(false);
      setTimeLeftSeconds(mins * 60);
    }
  };

  const handleReset = () => {
    setIsActive(false);
    if (mode === 'focus') {
      setTimeLeftSeconds(customFocusMinutes * 60);
    } else {
      setTimeLeftSeconds(MODE_DEFAULTS[mode].minutes * 60);
    }
  };

  const handleAddManualLog = (e: React.FormEvent) => {
    e.preventDefault();
    const courseObj = DEFAULT_COURSES.find(c => c.code === manualCourse);
    const newLog: StudySessionLog = {
      id: `log-${Date.now()}`,
      courseCode: manualCourse,
      courseTitle: courseObj?.title || 'Coursework',
      durationMinutes: manualMinutes,
      timestamp: 'Today (Manual)',
      sessionType: 'manual',
      notes: manualNotes.trim() || 'Offline Study / Clinical Reading'
    };
    setLogs(prev => [newLog, ...prev]);
    setManualNotes('');
    setIsManualModalOpen(false);
  };

  const handleDeleteLog = (logId: string) => {
    setLogs(prev => prev.filter(l => l.id !== logId));
  };

  // Format MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Calculate Course Total Study Hours Breakdown
  const courseStudyBreakdown = DEFAULT_COURSES.map(course => {
    const courseLogs = logs.filter(l => l.courseCode === course.code);
    const totalMinutes = courseLogs.reduce((acc, l) => acc + l.durationMinutes, 0);
    const hours = (totalMinutes / 60).toFixed(1);
    return {
      ...course,
      totalMinutes,
      hours: parseFloat(hours),
      sessionCount: courseLogs.length
    };
  });

  const grandTotalMinutes = logs.reduce((acc, l) => acc + l.durationMinutes, 0);
  const grandTotalHours = (grandTotalMinutes / 60).toFixed(1);

  // Total timer length for progress ring
  const totalDurationForMode =
    mode === 'focus' ? customFocusMinutes * 60 : MODE_DEFAULTS[mode].minutes * 60;
  const progressRatio = (totalDurationForMode - timeLeftSeconds) / totalDurationForMode;

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-emerald-600" /> Pomodoro Timer
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Time Management & Course Tracking
            </span>
          </div>
          <h3 className="text-lg font-black text-slate-900 flex items-center gap-2 mt-0.5">
            <Timer className="w-5 h-5 text-emerald-600" />
            Study Session Timer & Course Hours Log
          </h3>
          <p className="text-xs text-slate-500">
            Structure your revision with interval focus blocks and track cumulative hours spent on each course.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              soundEnabled
                ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                : 'bg-rose-50 border-rose-200 text-rose-600'
            }`}
            title={soundEnabled ? 'Chime sound enabled' : 'Sound muted'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setIsManualModalOpen(true)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Offline Hours</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Layout: Timer on Left, Course Breakdown on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Pomodoro Active Timer Block */}
        <div className="lg:col-span-6 bg-slate-50/80 rounded-2xl p-5 border border-slate-200 flex flex-col justify-between gap-5">
          {/* Top Controls: Mode switcher & Course Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
                {(['focus', 'short_break', 'long_break'] as PomodoroMode[]).map(m => (
                  <button
                    key={m}
                    onClick={() => handleSwitchMode(m)}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                      mode === m
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {MODE_DEFAULTS[m].label}
                  </button>
                ))}
              </div>

              <span className="text-xs font-bold text-slate-500 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                🍅 #{pomodoroCount} Done
              </span>
            </div>

            {/* Course Selector Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700 shrink-0">Subject:</span>
              <select
                value={selectedCourse}
                onChange={e => setSelectedCourse(e.target.value)}
                className="w-full text-xs font-mono font-bold px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-emerald-600"
              >
                {DEFAULT_COURSES.map(c => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Radial / Countdown Display */}
          <div className="flex flex-col items-center justify-center py-4">
            <div className="relative w-48 h-48 flex items-center justify-center">
              {/* SVG Circular Progress Bar */}
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
                <circle
                  cx="80"
                  cy="80"
                  r="68"
                  className="stroke-slate-200"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="68"
                  className={`${
                    mode === 'focus'
                      ? 'stroke-emerald-600'
                      : mode === 'short_break'
                      ? 'stroke-teal-500'
                      : 'stroke-indigo-500'
                  } transition-all duration-300 ease-linear`}
                  strokeWidth="8"
                  strokeDasharray={2 * Math.PI * 68}
                  strokeDashoffset={(2 * Math.PI * 68) * (1 - progressRatio)}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>

              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-4xl font-mono font-black text-slate-900 tracking-tight">
                  {formatTime(timeLeftSeconds)}
                </span>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">
                  {MODE_DEFAULTS[mode].label}
                </span>
                <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded mt-1 border border-emerald-200">
                  {selectedCourse}
                </span>
              </div>
            </div>

            {/* Quick Duration Preset Pills for Focus */}
            {mode === 'focus' && (
              <div className="flex items-center gap-1.5 mt-2">
                {[15, 25, 45, 60].map(mins => (
                  <button
                    key={mins}
                    onClick={() => handleDurationChange(mins)}
                    disabled={isActive}
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border transition-colors cursor-pointer ${
                      customFocusMinutes === mins
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100 disabled:opacity-50'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons: Play/Pause, Reset, Skip */}
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={handleReset}
              className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
              title="Reset Timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsActive(!isActive)}
              className={`px-6 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 text-white shadow-md transition-all cursor-pointer ${
                isActive
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-emerald-600 hover:bg-emerald-700 scale-105'
              }`}
            >
              {isActive ? (
                <>
                  <Pause className="w-4 h-4 fill-white" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" /> Start Session
                </>
              )}
            </button>

            <button
              onClick={handleTimerComplete}
              className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
              title="Skip / Finish interval now"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Course Hours Breakdown & History */}
        <div className="lg:col-span-6 space-y-4 flex flex-col justify-between">
          {/* Overview Stat Ribbon */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-200 text-center">
              <span className="text-[10px] text-emerald-800 uppercase font-bold block">Total Studied</span>
              <span className="text-lg font-black text-emerald-950 font-mono">{grandTotalHours} hrs</span>
            </div>
            <div className="bg-teal-50/70 p-3 rounded-xl border border-teal-200 text-center">
              <span className="text-[10px] text-teal-800 uppercase font-bold block">Completed Blocks</span>
              <span className="text-lg font-black text-teal-950 font-mono">{logs.length} Sessions</span>
            </div>
            <div className="bg-indigo-50/70 p-3 rounded-xl border border-indigo-200 text-center">
              <span className="text-[10px] text-indigo-800 uppercase font-bold block">Active Focus</span>
              <span className="text-lg font-black text-indigo-950 font-mono">{selectedCourse}</span>
            </div>
          </div>

          {/* Cumulative Hours Per Course Progress Bars */}
          <div className="bg-slate-50/60 p-4 rounded-xl border border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-slate-900 flex items-center justify-between">
              <span>Study Hours Distribution by Course</span>
              <span className="text-slate-500 font-normal text-[11px]">Cumulative</span>
            </h4>

            <div className="space-y-2.5">
              {courseStudyBreakdown.map(c => {
                const maxHours = Math.max(...courseStudyBreakdown.map(x => x.hours), 1);
                const percent = Math.min(100, Math.round((c.hours / maxHours) * 100));

                return (
                  <div key={c.code} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-slate-800">
                        {c.code} <span className="text-slate-500 font-normal text-[11px] truncate max-w-[140px] inline-block align-bottom">({c.title})</span>
                      </span>
                      <span className="font-mono font-bold text-emerald-700">
                        {c.hours} hrs ({c.sessionCount})
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent History Logs List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Recent Session Logs
              </h4>
              <span className="text-[11px] text-slate-500">{logs.length} logged</span>
            </div>

            <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1 divide-y divide-slate-100">
              {logs.slice(0, 5).map(log => (
                <div
                  key={log.id}
                  className="pt-1.5 first:pt-0 flex items-center justify-between text-xs gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-slate-900 bg-slate-100 px-1.5 py-0.2 rounded text-[11px]">
                        {log.courseCode}
                      </span>
                      <span className="text-slate-600 truncate max-w-[200px] text-[11px]">
                        {log.notes || log.courseTitle}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 block">{log.timestamp}</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono font-bold text-emerald-800 text-xs">
                      +{log.durationMinutes}m
                    </span>
                    <button
                      onClick={() => handleDeleteLog(log.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 transition-colors"
                      title="Delete log entry"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Manual Study Log Modal */}
      {isManualModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Log Offline Study Hours
                </h3>
                <p className="text-xs text-slate-500">
                  Record study completed in the medical library, ward rounds, or offline revision.
                </p>
              </div>
              <button
                onClick={() => setIsManualModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddManualLog} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Enrolled Course
                </label>
                <select
                  value={manualCourse}
                  onChange={e => setManualCourse(e.target.value)}
                  className="w-full text-xs font-mono font-bold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                >
                  {DEFAULT_COURSES.map(c => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Duration (Minutes)
                </label>
                <input
                  type="number"
                  min={5}
                  max={600}
                  step={5}
                  value={manualMinutes}
                  onChange={e => setManualMinutes(parseInt(e.target.value) || 30)}
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  Equivalent to {(manualMinutes / 60).toFixed(1)} study hours
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Topics Covered / Study Notes
                </label>
                <textarea
                  rows={2}
                  value={manualNotes}
                  onChange={e => setManualNotes(e.target.value)}
                  placeholder="e.g., Read Harrison's Principles of Internal Medicine Chapter 12..."
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsManualModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Save to History</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
