import React, { useState } from 'react';
import {
  Award,
  Star,
  Flame,
  CheckCircle2,
  Lock,
  Sparkles,
  Trophy,
  BookOpen,
  Calendar,
  Clock,
  MessageSquare,
  Zap,
  Target,
  ChevronRight,
  TrendingUp,
  ShieldCheck,
  GraduationCap
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Student } from '../../types';

export interface MilestoneBadge {
  id: string;
  title: string;
  description: string;
  category: 'academic' | 'attendance' | 'library' | 'clinical' | 'engagement';
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  icon: string;
  status: 'earned' | 'in_progress' | 'locked';
  progress: number; // 0 to 100
  currentVal: number;
  targetVal: number;
  unit: string;
  earnedDate?: string;
  points: number;
  perk: string;
}

const DEFAULT_BADGES: MilestoneBadge[] = [
  {
    id: 'badge-perfect-attendance',
    title: 'Perfect Attendance',
    description: 'Attended 100% of all registered didactic lectures and mandatory lab modules this semester.',
    category: 'attendance',
    tier: 'gold',
    icon: 'Calendar',
    status: 'earned',
    progress: 100,
    currentVal: 48,
    targetVal: 48,
    unit: 'lectures',
    earnedDate: '10 Sept 2026',
    points: 150,
    perk: 'Dean’s Attendance Commendation & 5% CA Grace'
  },
  {
    id: 'badge-high-gpa',
    title: 'High GPA Semester',
    description: 'Maintained a semester GPA of 4.50 or above, placing in the First Class / Distinction honor roll.',
    category: 'academic',
    tier: 'platinum',
    icon: 'Trophy',
    status: 'earned',
    progress: 100,
    currentVal: 4.62,
    targetVal: 4.50,
    unit: 'GPA',
    earnedDate: '01 Sept 2026',
    points: 250,
    perk: 'Provost Scholar Honor Roll & Priority Elective Enrollment'
  },
  {
    id: 'badge-library-power-user',
    title: 'Library Power User',
    description: 'Checked out or referenced 15+ digital textbooks, research journals, and medical databases.',
    category: 'library',
    tier: 'silver',
    icon: 'BookOpen',
    status: 'earned',
    progress: 100,
    currentVal: 18,
    targetVal: 15,
    unit: 'resources',
    earnedDate: '05 Sept 2026',
    points: 100,
    perk: 'Extended 30-Day Digital Library Loans'
  },
  {
    id: 'badge-clinical-prodigy',
    title: 'Clinical Prodigy',
    description: 'Logged and verified 25 clinical procedures in ward postings with supervisor sign-off.',
    category: 'clinical',
    tier: 'gold',
    icon: 'ShieldCheck',
    status: 'in_progress',
    progress: 84,
    currentVal: 21,
    targetVal: 25,
    unit: 'procedures',
    points: 200,
    perk: 'Senior Preceptor Mentorship Recommendation'
  },
  {
    id: 'badge-study-streak',
    title: 'Focus Marathoner',
    description: 'Logged 20+ completed Pomodoro focus study sessions across clinical and basic sciences.',
    category: 'academic',
    tier: 'bronze',
    icon: 'Clock',
    status: 'in_progress',
    progress: 65,
    currentVal: 13,
    targetVal: 20,
    unit: 'sessions',
    points: 80,
    perk: 'Access to Study Lounge Reserve Cubicles'
  },
  {
    id: 'badge-discussion-leader',
    title: 'Peer Discussion Helper',
    description: 'Contributed 10+ verified peer solutions and helpful notes in course discussion forums.',
    category: 'engagement',
    tier: 'silver',
    icon: 'MessageSquare',
    status: 'in_progress',
    progress: 70,
    currentVal: 7,
    targetVal: 10,
    unit: 'replies',
    points: 120,
    perk: 'Verified Peer Tutor Badge in Student Directory'
  },
  {
    id: 'badge-ca-completionist',
    title: 'CA Master',
    description: 'Submitted all Continuous Assessment coursework and lab reports 24 hours before deadline.',
    category: 'academic',
    tier: 'gold',
    icon: 'CheckCircle2',
    status: 'locked',
    progress: 40,
    currentVal: 2,
    targetVal: 5,
    unit: 'submissions',
    points: 150,
    perk: 'Early Exam Hall Admission Fast-Track'
  },
  {
    id: 'badge-deans-roll',
    title: 'Dean’s Triple Crown',
    description: 'Achieve Distinction standing across three consecutive semesters.',
    category: 'academic',
    tier: 'platinum',
    icon: 'GraduationCap',
    status: 'locked',
    progress: 66,
    currentVal: 2,
    targetVal: 3,
    unit: 'semesters',
    points: 300,
    perk: 'College Merit Scholarship Citation'
  }
];

interface StudentMilestonesWidgetProps {
  student: Student;
  onNavigateTab?: (tab: string) => void;
}

export const StudentMilestonesWidget: React.FC<StudentMilestonesWidgetProps> = ({
  student,
  onNavigateTab
}) => {
  const [filter, setFilter] = useState<'all' | 'earned' | 'in_progress' | 'locked'>('all');
  const [selectedBadge, setSelectedBadge] = useState<MilestoneBadge | null>(null);

  // Compute stats
  const earnedCount = DEFAULT_BADGES.filter(b => b.status === 'earned').length;
  const inProgressCount = DEFAULT_BADGES.filter(b => b.status === 'in_progress').length;
  const totalPoints = DEFAULT_BADGES
    .filter(b => b.status === 'earned')
    .reduce((acc, b) => acc + b.points, 0);

  // Gamification level calculation
  const level = Math.floor(totalPoints / 150) + 1;
  const pointsToNext = ((level * 150) - totalPoints);
  const levelProgress = Math.min(100, Math.round(((totalPoints % 150) / 150) * 100));

  const filteredBadges = DEFAULT_BADGES.filter(b => {
    if (filter === 'all') return true;
    return b.status === filter;
  });

  const triggerCelebration = (badge: MilestoneBadge) => {
    setSelectedBadge(badge);
    if (badge.status === 'earned') {
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  const getTierBadgeStyle = (tier: MilestoneBadge['tier']) => {
    switch (tier) {
      case 'platinum':
        return {
          bg: 'bg-purple-50 text-purple-800 border-purple-200',
          gradient: 'from-purple-600 to-indigo-600',
          border: 'border-purple-200 hover:border-purple-300'
        };
      case 'gold':
        return {
          bg: 'bg-amber-50 text-amber-900 border-amber-200',
          gradient: 'from-amber-500 to-amber-600',
          border: 'border-amber-200 hover:border-amber-300'
        };
      case 'silver':
        return {
          bg: 'bg-slate-100 text-slate-800 border-slate-300',
          gradient: 'from-slate-500 to-slate-700',
          border: 'border-slate-200 hover:border-slate-300'
        };
      case 'bronze':
      default:
        return {
          bg: 'bg-orange-50 text-orange-800 border-orange-200',
          gradient: 'from-orange-600 to-amber-700',
          border: 'border-orange-200 hover:border-orange-300'
        };
    }
  };

  const renderBadgeIcon = (iconName: string, className = 'w-6 h-6') => {
    switch (iconName) {
      case 'Trophy':
        return <Trophy className={className} />;
      case 'Calendar':
        return <Calendar className={className} />;
      case 'BookOpen':
        return <BookOpen className={className} />;
      case 'ShieldCheck':
        return <ShieldCheck className={className} />;
      case 'Clock':
        return <Clock className={className} />;
      case 'MessageSquare':
        return <MessageSquare className={className} />;
      case 'GraduationCap':
        return <GraduationCap className={className} />;
      case 'CheckCircle2':
      default:
        return <Award className={className} />;
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
      {/* Header with Level and XP Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-200 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              Gamified Achievements
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Academic & Clinical Milestones
            </span>
          </div>
          <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            Student Milestones & Honors Badges
          </h3>
          <p className="text-xs text-slate-600 max-w-xl">
            Earn recognized collegiate badges for distinguished academic standing, perfect clinical attendance, and active peer engagement.
          </p>
        </div>

        {/* Level & Points Card */}
        <div className="flex items-center gap-4 bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-teal-500/10 p-3.5 rounded-2xl border border-amber-200/60 shrink-0">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 text-white flex flex-col items-center justify-center shadow-xs">
            <span className="text-[9px] uppercase font-black tracking-wider leading-none">Level</span>
            <span className="text-xl font-black font-mono leading-none">{level}</span>
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-4 text-xs font-bold text-slate-800">
              <span>{totalPoints} Total XP</span>
              <span className="text-amber-800 text-[11px] font-semibold">{pointsToNext} XP to Lvl {level + 1}</span>
            </div>
            <div className="w-36 bg-slate-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-amber-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${levelProgress}%` }}
              />
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
              <span>{earnedCount} Badges Unlocked</span>
              <span>•</span>
              <span className="text-emerald-700 font-bold">{inProgressCount} In Progress</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'all', label: 'All Badges', count: DEFAULT_BADGES.length },
            { id: 'earned', label: 'Unlocked', count: earnedCount },
            { id: 'in_progress', label: 'In Progress', count: inProgressCount },
            { id: 'locked', label: 'Locked', count: DEFAULT_BADGES.length - earnedCount - inProgressCount }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                filter === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                filter === tab.id ? 'bg-slate-800 text-slate-200' : 'bg-slate-200 text-slate-700'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-500 hidden sm:inline">
          Click any badge to view criteria & collegiate perks
        </span>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredBadges.map(badge => {
          const tierStyle = getTierBadgeStyle(badge.tier);
          const isEarned = badge.status === 'earned';
          const isInProgress = badge.status === 'in_progress';

          return (
            <div
              key={badge.id}
              onClick={() => triggerCelebration(badge)}
              className={`relative rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between group ${
                isEarned
                  ? `bg-white shadow-xs ${tierStyle.border} hover:shadow-md hover:-translate-y-0.5`
                  : isInProgress
                  ? 'bg-slate-50/70 border-slate-200 hover:bg-white hover:border-slate-300'
                  : 'bg-slate-50/40 border-slate-200/80 opacity-70 hover:opacity-100'
              }`}
            >
              {/* Top Row: Tier badge & status */}
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded-full border ${tierStyle.bg}`}>
                  {badge.tier}
                </span>

                {isEarned ? (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Unlocked
                  </span>
                ) : isInProgress ? (
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    {badge.progress}%
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-slate-400 flex items-center gap-0.5">
                    <Lock className="w-3 h-3" /> Locked
                  </span>
                )}
              </div>

              {/* Icon & Title */}
              <div className="my-3 flex items-start gap-3">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-xs transition-transform group-hover:scale-105 ${
                    isEarned
                      ? `bg-gradient-to-br ${tierStyle.gradient} text-white`
                      : isInProgress
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {renderBadgeIcon(badge.icon)}
                </div>

                <div className="min-w-0">
                  <h4 className="text-sm font-black text-slate-900 leading-snug group-hover:text-emerald-700 transition-colors">
                    {badge.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                    {badge.description}
                  </p>
                </div>
              </div>

              {/* Progress Bar / Earned Info */}
              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                {isEarned ? (
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-emerald-800 font-semibold">Earned on {badge.earnedDate}</span>
                    <span className="font-mono font-bold text-emerald-700">+{badge.points} XP</span>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                      <span>Progress: {badge.currentVal} / {badge.targetVal} {badge.unit}</span>
                      <span className="font-mono font-bold">+{badge.points} XP</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${badge.progress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Badge Details Modal */}
      {selectedBadge && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-md ${
                    selectedBadge.status === 'earned'
                      ? 'bg-gradient-to-br from-amber-500 to-amber-600 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {renderBadgeIcon(selectedBadge.icon, 'w-8 h-8')}
                </div>
                <div>
                  <span className="text-[10px] uppercase font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    {selectedBadge.tier} Tier Milestone
                  </span>
                  <h3 className="text-lg font-black text-slate-900 mt-0.5">
                    {selectedBadge.title}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedBadge(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                  Description & Criteria
                </span>
                <p className="text-slate-600 mt-1 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
                  {selectedBadge.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Status</span>
                  <span className="font-black text-slate-800 capitalize">
                    {selectedBadge.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">XP Value</span>
                  <span className="font-mono font-black text-emerald-700">+{selectedBadge.points} XP Points</span>
                </div>
              </div>

              {selectedBadge.perk && (
                <div className="bg-amber-50/70 p-3 rounded-xl border border-amber-200 text-amber-950 space-y-0.5">
                  <span className="font-black text-[11px] flex items-center gap-1 text-amber-900">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Academic & College Perk:
                  </span>
                  <p className="text-xs text-amber-900 font-medium">
                    {selectedBadge.perk}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedBadge(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
              {selectedBadge.status === 'earned' && (
                <button
                  onClick={() => {
                    confetti({ particleCount: 75, spread: 80, origin: { y: 0.6 } });
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Celebrate Honor
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
