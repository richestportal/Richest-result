import React, { useState, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  FileText,
  UploadCloud,
  Eye,
  CheckSquare,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { DashboardAssignment } from './StudentDashboard';

interface AssignmentCalendarViewProps {
  assignments: DashboardAssignment[];
  onOpenRubric: (assignment: DashboardAssignment) => void;
  onOpenSubmit: (assignment: DashboardAssignment) => void;
}

export const AssignmentCalendarView: React.FC<AssignmentCalendarViewProps> = ({
  assignments,
  onOpenRubric,
  onOpenSubmit
}) => {
  // Calendar current view date
  const [currentDate, setCurrentDate] = useState(() => {
    // If there is an upcoming pending assignment, center around its month
    const firstPending = assignments.find(a => a.status === 'pending');
    if (firstPending) {
      return new Date(firstPending.dueDate);
    }
    return new Date();
  });

  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => {
    const firstPending = assignments.find(a => a.status === 'pending');
    if (firstPending) {
      return new Date(firstPending.dueDate).toISOString().split('T')[0];
    }
    return new Date().toISOString().split('T')[0];
  });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Map assignments by 'YYYY-MM-DD'
  const assignmentsByDate = useMemo(() => {
    const map = new Map<string, DashboardAssignment[]>();
    assignments.forEach(asg => {
      try {
        const d = new Date(asg.dueDate);
        const dateKey = d.toISOString().split('T')[0];
        if (!map.has(dateKey)) {
          map.set(dateKey, []);
        }
        map.get(dateKey)!.push(asg);
      } catch (e) {
        // Skip invalid dates
      }
    });
    return map;
  }, [assignments]);

  // Compute calendar days
  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0=Sun, 1=Mon, etc.
    // Convert to Monday-first (0=Mon, 6=Sun)
    const startDayOffset = (firstDayIndex + 6) % 7;

    const daysInCurrentMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const days = [];

    // Previous month padding
    for (let i = startDayOffset - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const prevDate = new Date(year, month - 1, dayNum);
      const dateKey = prevDate.toISOString().split('T')[0];
      days.push({
        dayNum,
        dateKey,
        isCurrentMonth: false,
        assignments: assignmentsByDate.get(dateKey) || []
      });
    }

    // Current month days
    for (let i = 1; i <= daysInCurrentMonth; i++) {
      const thisDate = new Date(year, month, i);
      const dateKey = thisDate.toISOString().split('T')[0];
      days.push({
        dayNum: i,
        dateKey,
        isCurrentMonth: true,
        assignments: assignmentsByDate.get(dateKey) || []
      });
    }

    // Next month padding to fill complete weeks (multiples of 7)
    const remainingDays = (7 - (days.length % 7)) % 7;
    for (let i = 1; i <= remainingDays; i++) {
      const nextDate = new Date(year, month + 1, i);
      const dateKey = nextDate.toISOString().split('T')[0];
      days.push({
        dayNum: i,
        dateKey,
        isCurrentMonth: false,
        assignments: assignmentsByDate.get(dateKey) || []
      });
    }

    return days;
  }, [year, month, assignmentsByDate]);

  // Navigation handlers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDateStr(today.toISOString().split('T')[0]);
  };

  const selectedAssignments = useMemo(() => {
    return assignmentsByDate.get(selectedDateStr) || [];
  }, [assignmentsByDate, selectedDateStr]);

  const todayStr = new Date().toISOString().split('T')[0];

  // Upcoming deadlines sorted
  const sortedUpcoming = useMemo(() => {
    return [...assignments].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  }, [assignments]);

  const getRelativeDeadline = (dueDateStr: string, status: string) => {
    if (status === 'graded') return { label: 'Graded', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    if (status === 'submitted') return { label: 'Submitted', color: 'text-indigo-700 bg-indigo-50 border-indigo-200' };

    const due = new Date(dueDateStr).getTime();
    const now = new Date().getTime();
    const diffDays = Math.ceil((due - now) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { label: `${Math.abs(diffDays)}d Overdue`, color: 'text-rose-700 bg-rose-50 border-rose-200' };
    if (diffDays === 0) return { label: 'Due Today', color: 'text-rose-700 bg-rose-50 border-rose-300 font-black' };
    if (diffDays === 1) return { label: 'Due Tomorrow', color: 'text-amber-800 bg-amber-50 border-amber-300' };
    return { label: `Due in ${diffDays} days`, color: 'text-amber-800 bg-amber-50 border-amber-200' };
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-800">
              <CalendarIcon className="w-4 h-4" />
            </span>
            <h3 className="text-base sm:text-lg font-black text-slate-900">
              Assignment Deadlines Calendar
            </h3>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              {assignments.length} Coursework Milestones
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Interactive schedule showing continuous assessment deadlines, lab reports, and clinical case presentations.
          </p>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleToday}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
          >
            Today
          </button>
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={handlePrevMonth}
              className="p-1 rounded-lg hover:bg-white text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              title="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-black text-slate-900 px-2 min-w-[120px] text-center">
              {monthNames[month]} {year}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1 rounded-lg hover:bg-white text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              title="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout: Calendar Grid & Selected Day / Upcoming Agenda */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Monthly Calendar Grid */}
        <div className="lg:col-span-7 space-y-3">
          {/* Day of week headers */}
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-slate-400 uppercase tracking-wider pb-1">
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div className="text-slate-400">Sat</div>
            <div className="text-slate-400">Sun</div>
          </div>

          {/* Calendar Day Cells */}
          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((d, index) => {
              const isSelected = d.dateKey === selectedDateStr;
              const isToday = d.dateKey === todayStr;
              const hasDeadlines = d.assignments.length > 0;
              const hasPending = d.assignments.some(a => a.status === 'pending');
              const hasSubmitted = d.assignments.some(a => a.status === 'submitted');
              const hasGraded = d.assignments.some(a => a.status === 'graded');

              return (
                <button
                  key={`${d.dateKey}-${index}`}
                  onClick={() => setSelectedDateStr(d.dateKey)}
                  className={`min-h-[64px] sm:min-h-[72px] p-1.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-500/20 shadow-xs'
                      : isToday
                      ? 'border-slate-400 bg-slate-100/70'
                      : d.isCurrentMonth
                      ? hasDeadlines
                        ? 'border-amber-200 bg-amber-50/30 hover:border-amber-400'
                        : 'border-slate-100 bg-slate-50/50 hover:bg-slate-100/70'
                      : 'border-transparent text-slate-300 bg-transparent hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-mono font-bold leading-none ${
                        isToday
                          ? 'w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center'
                          : isSelected
                          ? 'text-emerald-900 font-black'
                          : d.isCurrentMonth
                          ? 'text-slate-700'
                          : 'text-slate-300'
                      }`}
                    >
                      {d.dayNum}
                    </span>

                    {hasDeadlines && (
                      <span className="text-[9px] font-mono font-bold text-amber-900 bg-amber-200/80 px-1 py-0.2 rounded-full">
                        {d.assignments.length}
                      </span>
                    )}
                  </div>

                  {/* Badges / dots inside day cell */}
                  <div className="space-y-1 mt-1">
                    {d.assignments.slice(0, 2).map(asg => (
                      <div
                        key={asg.id}
                        className={`text-[9px] font-bold px-1 py-0.5 rounded truncate font-mono ${
                          asg.status === 'graded'
                            ? 'bg-emerald-100 text-emerald-900'
                            : asg.status === 'submitted'
                            ? 'bg-indigo-100 text-indigo-900'
                            : 'bg-rose-100 text-rose-900'
                        }`}
                        title={`${asg.courseCode}: ${asg.title}`}
                      >
                        {asg.courseCode}
                      </div>
                    ))}
                    {d.assignments.length > 2 && (
                      <span className="text-[8px] text-slate-500 font-bold block">
                        +{d.assignments.length - 2} more
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Calendar Status Legend */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span>Pending Due Date</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
              <span>Submitted / In Review</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Graded</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-900" />
              <span>Today's Date</span>
            </div>
          </div>
        </div>

        {/* Right: Selected Date Detail & Agenda */}
        <div className="lg:col-span-5 space-y-4">
          {/* Selected Date Focus Card */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Date Focus
                </span>
                <h4 className="text-sm font-black text-slate-900">
                  {new Date(selectedDateStr).toLocaleDateString('en-GB', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </h4>
              </div>

              <span className="text-xs font-bold text-slate-600 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                {selectedAssignments.length} {selectedAssignments.length === 1 ? 'Deadline' : 'Deadlines'}
              </span>
            </div>

            {selectedAssignments.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500 space-y-1">
                <CheckSquare className="w-6 h-6 text-slate-300 mx-auto" />
                <p className="font-semibold text-slate-700">No deadlines scheduled on this date</p>
                <p className="text-[11px] text-slate-400">Select another date with marker badges to view coursework.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedAssignments.map(asg => {
                  const rel = getRelativeDeadline(asg.dueDate, asg.status);
                  return (
                    <div
                      key={asg.id}
                      className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                          {asg.courseCode}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${rel.color}`}>
                          {rel.label}
                        </span>
                      </div>

                      <h5 className="font-bold text-xs text-slate-900 leading-snug">
                        {asg.title}
                      </h5>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                        <span>Preceptor: {asg.lecturerName}</span>
                        <span className="font-black text-slate-700">{asg.points} Pts</span>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          onClick={() => onOpenRubric(asg)}
                          className="text-xs text-slate-600 hover:text-slate-900 font-semibold px-2 py-1 rounded hover:bg-slate-100 cursor-pointer"
                        >
                          View Rubric
                        </button>
                        {asg.status === 'pending' && (
                          <button
                            onClick={() => onOpenSubmit(asg)}
                            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer shadow-xs"
                          >
                            <UploadCloud className="w-3.5 h-3.5" />
                            <span>Submit Solution</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Upcoming Agenda Feed */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-600" />
                Upcoming Deadlines Agenda
              </span>
              <span className="text-[11px] text-slate-500 font-medium">Chronological</span>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {sortedUpcoming.map(asg => {
                const rel = getRelativeDeadline(asg.dueDate, asg.status);
                return (
                  <div
                    key={`agenda-${asg.id}`}
                    onClick={() => setSelectedDateStr(new Date(asg.dueDate).toISOString().split('T')[0])}
                    className="p-2.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-300 transition-colors cursor-pointer flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5 truncate">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-[10px] text-emerald-800">{asg.courseCode}</span>
                        <span className="text-slate-400 text-[10px]">•</span>
                        <span className="text-slate-500 text-[10px]">
                          {new Date(asg.dueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>
                      <p className="font-bold text-slate-800 truncate text-[11px]">{asg.title}</p>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${rel.color}`}>
                      {rel.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
