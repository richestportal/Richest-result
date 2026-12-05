import React, { useState, useEffect } from 'react';
import {
  Heart,
  Moon,
  Activity,
  Droplets,
  Sparkles,
  Smile,
  Meh,
  Frown,
  AlertCircle,
  CheckCircle2,
  Play,
  Pause,
  RotateCcw,
  BookOpen,
  Stethoscope,
  ChevronRight,
  TrendingUp,
  Info,
  Flame,
  PhoneCall
} from 'lucide-react';
import { Student } from '../../types';

interface WellbeingLog {
  date: string;
  stressLevel: number; // 1 to 5
  sleepHours: number;
  sleepQuality: 'Restorative' | 'Average' | 'Fragmented' | 'Post-Call Exhaustion';
  activityMinutes: number;
  waterGlasses: number;
  reflection?: string;
}

interface StudentWellbeingWidgetProps {
  student: Student;
  onNavigateTab?: (tab: string) => void;
}

const DEFAULT_RECENT_LOGS: WellbeingLog[] = [
  { date: 'Mon', stressLevel: 2, sleepHours: 7.5, sleepQuality: 'Restorative', activityMinutes: 45, waterGlasses: 8 },
  { date: 'Tue', stressLevel: 3, sleepHours: 6.5, sleepQuality: 'Average', activityMinutes: 30, waterGlasses: 7 },
  { date: 'Wed', stressLevel: 4, sleepHours: 5.5, sleepQuality: 'Fragmented', activityMinutes: 20, waterGlasses: 5 },
  { date: 'Thu', stressLevel: 3, sleepHours: 7.0, sleepQuality: 'Average', activityMinutes: 40, waterGlasses: 8 },
  { date: 'Fri', stressLevel: 2, sleepHours: 8.0, sleepQuality: 'Restorative', activityMinutes: 50, waterGlasses: 9 },
  { date: 'Sat', stressLevel: 2, sleepHours: 7.5, sleepQuality: 'Restorative', activityMinutes: 35, waterGlasses: 8 },
  { date: 'Today', stressLevel: 2, sleepHours: 7.0, sleepQuality: 'Restorative', activityMinutes: 30, waterGlasses: 6 }
];

export const StudentWellbeingWidget: React.FC<StudentWellbeingWidgetProps> = ({ student }) => {
  const storageKey = `student_wellbeing_logs_${student.id || 'std-1'}`;

  const [logs, setLogs] = useState<WellbeingLog[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return DEFAULT_RECENT_LOGS;
  });

  // Current today's logging form state
  const [stressLevel, setStressLevel] = useState<number>(2);
  const [sleepHours, setSleepHours] = useState<number>(7.0);
  const [sleepQuality, setSleepQuality] = useState<'Restorative' | 'Average' | 'Fragmented' | 'Post-Call Exhaustion'>('Restorative');
  const [activityMinutes, setActivityMinutes] = useState<number>(35);
  const [waterGlasses, setWaterGlasses] = useState<number>(7);
  const [reflection, setReflection] = useState<string>('');
  const [isSavedRecently, setIsSavedRecently] = useState<boolean>(false);

  // Guided Breathing Exercise State
  const [isBreathingActive, setIsBreathingActive] = useState<boolean>(false);
  const [breathingPhase, setBreathingPhase] = useState<'Inhale (4s)' | 'Hold (4s)' | 'Exhale (4s)' | 'Hold (4s)'>('Inhale (4s)');
  const [breathTimer, setBreathTimer] = useState<number>(4);

  useEffect(() => {
    let interval: any = null;
    if (isBreathingActive) {
      interval = setInterval(() => {
        setBreathTimer(prev => {
          if (prev <= 1) {
            setBreathingPhase(currPhase => {
              if (currPhase === 'Inhale (4s)') return 'Hold (4s)';
              if (currPhase === 'Hold (4s)') return 'Exhale (4s)';
              if (currPhase === 'Exhale (4s)') return 'Hold (4s)';
              return 'Inhale (4s)';
            });
            return 4;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isBreathingActive]);

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    const newLog: WellbeingLog = {
      date: 'Today',
      stressLevel,
      sleepHours,
      sleepQuality,
      activityMinutes,
      waterGlasses,
      reflection
    };

    const updated = [...logs.slice(1), newLog];
    setLogs(updated);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }

    setIsSavedRecently(true);
    setTimeout(() => setIsSavedRecently(false), 3500);
  };

  // Generate personalized tips tailored to health sciences students
  const getPersonalizedTips = () => {
    if (stressLevel >= 4) {
      return [
        {
          title: 'High Clinical Stress Intervention',
          desc: 'High ward strain and exam deadlines increase cortisol. Switch from cramming to 25-minute Pomodoro intervals. Step away from patient charts and take 5 minutes of mindful box breathing.',
          tag: 'Urgent Reset'
        },
        {
          title: 'Pharmacology Dose-Calculation Safety',
          desc: 'When fatigued, double-check all clinical drug dosages with a study partner or preceptor. Cognitive accuracy drops 30% under severe sleep deficit.',
          tag: 'Clinical Safety'
        }
      ];
    } else if (sleepHours < 6.0) {
      return [
        {
          title: 'Post-Call Sleep Hygiene',
          desc: 'You logged under 6 hours of sleep. Health sciences memory consolidation requires at least one 90-minute REM cycle before afternoon anatomy and clinical tutorials.',
          tag: 'Sleep Recovery'
        },
        {
          title: 'Hydration During Ward Rounds',
          desc: 'Increase fluid intake by at least 500ml before entering surgical theatre or prolonged hospital ward postings to prevent vasovagal syncope.',
          tag: 'Ward Endurance'
        }
      ];
    } else {
      return [
        {
          title: 'Optimal Cognitive Rhythm',
          desc: 'Your balanced sleep and mild stress scores indicate peak retention. Use today to tackle high-yield concepts like autonomic pharmacology and electrolyte imbalances.',
          tag: 'Peak Focus'
        },
        {
          title: 'Active Ward Ergonomics',
          desc: 'Maintain upright spinal alignment when charting at nurses’ stations or bent over microscope slides in histology labs.',
          tag: 'Ergonomics'
        }
      ];
    }
  };

  const tips = getPersonalizedTips();

  return (
    <div
      id="student-wellbeing-widget"
      className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
    >
      {/* Widget Header */}
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-rose-50/40 via-teal-50/20 to-white">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-100 text-rose-700 shadow-2xs">
            <Heart className="w-5 h-5 text-rose-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">Student Wellbeing & Study Load Balancer</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                Health Sciences Care
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Track daily stress, sleep recovery, and hospital ward stamina with tailored medical study tips
            </p>
          </div>
        </div>

        {/* Quick Emergency / Counseling Help */}
        <a
          href="tel:+2348030007890"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-rose-200 hover:bg-rose-50 text-rose-700 text-xs font-bold transition-colors shadow-2xs"
          title="Direct line to RGCHEST Student Support & Wellness Center"
        >
          <PhoneCall className="w-3.5 h-3.5 text-rose-600" />
          <span>Counseling Helpline</span>
        </a>
      </div>

      <div className="p-5 space-y-6">
        {/* Main Grid: Logger on Left, Personalized Tips & Guided Breathing on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Daily Check-In Logger */}
          <div className="lg:col-span-7 space-y-5">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-emerald-600" />
                  Today's Daily Wellbeing Check-In
                </span>
                {isSavedRecently && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 animate-in fade-in">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Saved Successfully!
                  </span>
                )}
              </div>

              <form onSubmit={handleSaveLog} className="space-y-4">
                {/* Stress Level Picker */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                      <span>Stress / Burnout Level:</span>
                      <strong className="text-emerald-800 font-mono">
                        {stressLevel === 1 && '1 - Calm & Energized'}
                        {stressLevel === 2 && '2 - Mild / Routine'}
                        {stressLevel === 3 && '3 - Moderate Load'}
                        {stressLevel === 4 && '4 - High Clinical Strain'}
                        {stressLevel === 5 && '5 - Severe Burnout Warning'}
                      </strong>
                    </label>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {[
                      { lvl: 1, label: 'Calm', icon: Smile, color: 'hover:bg-emerald-50 text-emerald-700' },
                      { lvl: 2, label: 'Mild', icon: Smile, color: 'hover:bg-teal-50 text-teal-700' },
                      { lvl: 3, label: 'Mod', icon: Meh, color: 'hover:bg-amber-50 text-amber-700' },
                      { lvl: 4, label: 'High', icon: Frown, color: 'hover:bg-orange-50 text-orange-700' },
                      { lvl: 5, label: 'Burnout', icon: AlertCircle, color: 'hover:bg-rose-50 text-rose-700' }
                    ].map(item => {
                      const Icon = item.icon;
                      const isSelected = stressLevel === item.lvl;
                      return (
                        <button
                          key={item.lvl}
                          type="button"
                          onClick={() => setStressLevel(item.lvl)}
                          className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-white border-slate-900 shadow-xs ring-2 ring-slate-900/10'
                              : 'bg-white/80 border-slate-200 text-slate-500'
                          } ${item.color}`}
                        >
                          <Icon className="w-5 h-5" />
                          <span className="text-[10px] font-bold">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sleep Patterns */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Moon className="w-3.5 h-3.5 text-indigo-600" />
                        Sleep Duration:
                      </span>
                      <span className="font-mono text-indigo-700 font-bold">{sleepHours.toFixed(1)} hrs</span>
                    </label>
                    <input
                      type="range"
                      min="3.0"
                      max="11.0"
                      step="0.5"
                      value={sleepHours}
                      onChange={e => setSleepHours(parseFloat(e.target.value))}
                      className="w-full accent-indigo-600 cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Sleep Quality</label>
                    <select
                      value={sleepQuality}
                      onChange={e => setSleepQuality(e.target.value as any)}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-hidden"
                    >
                      <option value="Restorative">Restorative (Deep Sleep)</option>
                      <option value="Average">Average / Normal</option>
                      <option value="Fragmented">Fragmented (Woke up repeatedly)</option>
                      <option value="Post-Call Exhaustion">Post-Call Hospital Exhaustion</option>
                    </select>
                  </div>
                </div>

                {/* Physical Activity & Hydration */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 text-orange-600" />
                        Ward Walking / Exercise:
                      </span>
                      <span className="font-mono text-orange-700 font-bold">{activityMinutes} mins</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="120"
                      step="5"
                      value={activityMinutes}
                      onChange={e => setActivityMinutes(parseInt(e.target.value))}
                      className="w-full accent-orange-600 cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Droplets className="w-3.5 h-3.5 text-teal-600" />
                        Hydration (Water Glasses):
                      </span>
                      <span className="font-mono text-teal-700 font-bold">{waterGlasses} Glasses (~{(waterGlasses * 0.25).toFixed(1)}L)</span>
                    </label>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(glass => (
                        <button
                          key={glass}
                          type="button"
                          onClick={() => setWaterGlasses(glass)}
                          className={`w-6 h-7 rounded-md border flex items-center justify-center transition-colors cursor-pointer text-[10px] font-bold ${
                            glass <= waterGlasses
                              ? 'bg-teal-500 border-teal-600 text-white'
                              : 'bg-white border-slate-200 text-slate-400'
                          }`}
                        >
                          {glass}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Reflection Note */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Daily Reflection / Clinical Shift Notes (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Managed 3 catheter procedures today. Felt confident on drug pharmacology."
                    value={reflection}
                    onChange={e => setReflection(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium focus:ring-2 focus:ring-rose-500 outline-hidden"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Save Today's Wellbeing Log</span>
                  </button>
                </div>
              </form>
            </div>

            {/* 7-Day Trend Visualizer */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-indigo-600" />
                7-Day Wellbeing History (Stress vs Sleep)
              </span>
              <div className="grid grid-cols-7 gap-2 pt-2">
                {logs.map((log, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <div className="h-20 w-full bg-slate-50 rounded-lg relative flex flex-col justify-end p-1 border border-slate-100">
                      <div
                        className="w-full bg-indigo-500 rounded-md transition-all"
                        style={{ height: `${Math.min(100, (log.sleepHours / 10) * 100)}%` }}
                        title={`${log.sleepHours} hrs sleep`}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-slate-600">{log.date}</span>
                    <span
                      className={`text-[9px] font-bold px-1 rounded ${
                        log.stressLevel >= 4
                          ? 'bg-rose-100 text-rose-800'
                          : log.stressLevel === 3
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      Lvl {log.stressLevel}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                <span>Purple bar = Sleep Duration</span>
                <span>Badge = Stress Level (1-5)</span>
              </div>
            </div>
          </div>

          {/* Right Column: Health Sciences Personalized Tips & Guided Breathing */}
          <div className="lg:col-span-5 space-y-5">
            {/* Personalized Tips Card */}
            <div className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-200/70 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-700" />
                <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-wider">
                  Personalized Health Sciences Tips
                </h4>
              </div>

              <div className="space-y-3">
                {tips.map((tip, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-white border border-emerald-100 shadow-2xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{tip.title}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {tip.tag}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{tip.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive 2-Minute Guided Breathing Exercise */}
            <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-4 shadow-md relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300">
                    <Heart className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                      2-Minute Box Breathing
                    </h4>
                    <p className="text-[11px] text-slate-400">Clinical Anxiety & Ward Fatigue Grounding</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsBreathingActive(!isBreathingActive)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  {isBreathingActive ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Start</span>
                    </>
                  )}
                </button>
              </div>

              {/* Animated Visual Box Breathing Circle */}
              <div className="flex flex-col items-center justify-center py-4 space-y-3">
                <div
                  className={`w-28 h-28 rounded-full border-4 border-emerald-400/40 flex flex-col items-center justify-center transition-all duration-1000 ${
                    isBreathingActive
                      ? breathingPhase.startsWith('Inhale')
                        ? 'scale-110 bg-emerald-500/30 border-emerald-400'
                        : breathingPhase.startsWith('Exhale')
                        ? 'scale-90 bg-emerald-950/40 border-emerald-600'
                        : 'scale-100 bg-emerald-500/20 border-emerald-400/70'
                      : 'bg-white/5'
                  }`}
                >
                  <span className="text-3xl font-black font-mono text-emerald-300">
                    {isBreathingActive ? breathTimer : '4'}
                  </span>
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tight text-center px-2">
                    {isBreathingActive ? breathingPhase : 'Ready'}
                  </span>
                </div>

                <p className="text-xs text-slate-400 text-center max-w-xs">
                  {isBreathingActive
                    ? 'Inhale deep into the diaphragm for 4s, hold for 4s, exhale slowly for 4s, hold empty for 4s.'
                    : 'Click Start before beginning long drug pharmacology revision or difficult clinical ward rounds.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
