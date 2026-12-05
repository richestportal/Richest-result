import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Filter,
  Download,
  Printer,
  Clock,
  MapPin,
  Users,
  Sparkles,
  BookOpen,
  GraduationCap,
  Stethoscope,
  Info,
  CheckCircle2,
  CalendarDays,
  ListFilter
} from 'lucide-react';
import { CalendarEventDetail } from '../../types';

interface AcademicCalendarViewProps {
  onNavigate?: (view: string) => void;
}

const ACADEMIC_EVENTS: CalendarEventDetail[] = [
  // August 2026
  {
    id: 'ev-1',
    title: 'Resumption & 2026/2027 Academic Session Registration Commences',
    session: '2026/2027',
    semester: 1,
    category: 'Registration',
    startDate: '2026-08-10',
    endDate: '2026-08-24',
    time: '8:00 AM – 4:00 PM Daily',
    venue: 'College SIMS Portal & Academic Registry',
    description: 'Online registration and course form verification for all returning students (ND II, HND II, 200L & 300L).',
    targetAudience: 'All Returning Students',
    color: 'emerald'
  },
  {
    id: 'ev-2',
    title: 'Commencement of First Semester Lectures (All Programmes)',
    session: '2026/2027',
    semester: 1,
    category: 'Lectures',
    startDate: '2026-08-17',
    endDate: '2026-11-06',
    time: '8:00 AM – 5:00 PM Daily',
    venue: 'College Lecture Halls & Skills Center',
    description: 'Intensive 12-week didactic lecture series across Nursing Sciences, Midwifery, MLS, and CHEW departments.',
    targetAudience: 'All Enrolled Students',
    color: 'sky'
  },
  {
    id: 'ev-3',
    title: 'Orientation Week for Fresh Students (2026/2027 Intake)',
    session: '2026/2027',
    semester: 1,
    category: 'Ceremonies',
    startDate: '2026-08-24',
    endDate: '2026-08-28',
    time: '9:00 AM – 2:00 PM',
    venue: 'College Main Auditorium',
    description: 'Institutional induction, library orientation, clinical ethics workshop, and ICT SIMS onboarding.',
    targetAudience: 'Fresh 100L / ND I Students',
    color: 'purple'
  },

  // September 2026
  {
    id: 'ev-4',
    title: 'Maulud Nabiyyi (Islamic Public Holiday)',
    session: '2026/2027',
    semester: 1,
    category: 'Holidays',
    startDate: '2026-09-04',
    endDate: '2026-09-04',
    description: 'Federal and Kano State public holiday observing the birth of the Holy Prophet (PBUH). No lectures.',
    targetAudience: 'College Community',
    isHoliday: true,
    color: 'rose'
  },
  {
    id: 'ev-5',
    title: 'Hospital Clinical Rotation I (Murtala Specialist & AKTH)',
    session: '2026/2027',
    semester: 1,
    category: 'Clinicals',
    startDate: '2026-09-07',
    endDate: '2026-10-16',
    time: '7:00 AM – 2:00 PM / 2:00 PM – 9:00 PM',
    venue: 'Designated Teaching & Specialist Hospitals',
    description: 'Compulsory clinical ward postings for ND II & HND Nursing and Midwifery students.',
    targetAudience: 'Nursing & Midwifery Clinical Students',
    color: 'teal'
  },
  {
    id: 'ev-6',
    title: 'Official Matriculation Ceremony (2026/2027 Fresh Students)',
    session: '2026/2027',
    semester: 1,
    category: 'Ceremonies',
    startDate: '2026-09-19',
    endDate: '2026-09-19',
    time: '10:00 AM Prompt',
    venue: 'College Convocation Arena',
    description: 'Statutory matriculation oath administration presided over by the Provost and Registrar.',
    targetAudience: 'All Fresh Matriculants & Parents',
    color: 'purple'
  },
  {
    id: 'ev-7',
    title: 'First Continuous Assessment Test (CA 1) Week',
    session: '2026/2027',
    semester: 1,
    category: 'Exams',
    startDate: '2026-09-28',
    endDate: '2026-10-02',
    time: 'Scheduled Timetable Hours',
    venue: 'College CBT Center & Lecture Halls',
    description: 'First centralized Continuous Assessment (20% weighting) for all enrolled modules.',
    targetAudience: 'All Students',
    color: 'amber'
  },

  // October 2026
  {
    id: 'ev-8',
    title: 'Nigeria National Independence Day (Public Holiday)',
    session: '2026/2027',
    semester: 1,
    category: 'Holidays',
    startDate: '2026-10-01',
    endDate: '2026-10-01',
    description: 'National public holiday commemorating Nigeria Independence. Campus offices closed.',
    targetAudience: 'College Community',
    isHoliday: true,
    color: 'rose'
  },
  {
    id: 'ev-9',
    title: 'Second Continuous Assessment Test (CA 2) & Skills OSCE',
    session: '2026/2027',
    semester: 1,
    category: 'Exams',
    startDate: '2026-10-26',
    endDate: '2026-10-30',
    time: '8:30 AM – 4:30 PM',
    venue: 'Skills Simulation Lab & CBT Suites',
    description: 'Practical OSCE evaluation and second continuous assessment (20% weighting).',
    targetAudience: 'All Students',
    color: 'amber'
  },

  // November 2026
  {
    id: 'ev-10',
    title: 'Lectures End & Comprehensive Revision Week',
    session: '2026/2027',
    semester: 1,
    category: 'Lectures',
    startDate: '2026-11-02',
    endDate: '2026-11-06',
    venue: 'Departmental Revision Rooms',
    description: 'Final syllabus consolidation and exam hall pass clearance with Bursary.',
    targetAudience: 'All Students & Faculty',
    color: 'sky'
  },
  {
    id: 'ev-11',
    title: 'First Semester Examination Period (CBT & Written Theory)',
    session: '2026/2027',
    semester: 1,
    category: 'Exams',
    startDate: '2026-11-09',
    endDate: '2026-11-27',
    time: '8:00 AM – 5:00 PM (Daily Shifts)',
    venue: 'Main CBT Hall & Exam Halls A-D',
    description: 'Standardized First Semester Examinations. Hall passes with QR codes mandatory for admission.',
    targetAudience: 'All Registered Students',
    color: 'amber'
  },

  // December 2026
  {
    id: 'ev-12',
    title: 'First Semester Break & Result Compilation',
    session: '2026/2027',
    semester: 1,
    category: 'Lectures',
    startDate: '2026-11-30',
    endDate: '2026-12-18',
    description: 'Semester break for students; Academic Board moderation and Senate consideration of results.',
    targetAudience: 'Faculty & Academic Board',
    color: 'slate'
  },
  {
    id: 'ev-13',
    title: 'Christmas & Boxing Day Holidays',
    session: '2026/2027',
    semester: 1,
    category: 'Holidays',
    startDate: '2026-12-25',
    endDate: '2026-12-26',
    description: 'National Christian holidays observed.',
    targetAudience: 'College Community',
    isHoliday: true,
    color: 'rose'
  }
];

const CATEGORIES = [
  'All Events',
  'Lectures',
  'Registration',
  'Exams',
  'Clinicals',
  'Ceremonies',
  'Holidays'
];

export const AcademicCalendarView: React.FC<AcademicCalendarViewProps> = ({ onNavigate }) => {
  const [selectedMonth, setSelectedMonth] = useState<number>(7); // 7 is August (0-indexed)
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedCategory, setSelectedCategory] = useState<string>('All Events');
  const [viewMode, setViewMode] = useState<'grid' | 'timeline'>('grid');
  const [selectedEvent, setSelectedEvent] = useState<CalendarEventDetail | null>(null);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  // Days in month calculation
  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
  const firstDayIndex = new Date(selectedYear, selectedMonth, 1).getDay(); // 0 is Sunday

  // Events filtered by category
  const filteredEvents = ACADEMIC_EVENTS.filter((e) => {
    if (selectedCategory === 'All Events') return true;
    return e.category === selectedCategory;
  });

  // Events for selected month
  const monthEvents = filteredEvents.filter((e) => {
    const start = new Date(e.startDate);
    const end = new Date(e.endDate);
    const currentMonthStart = new Date(selectedYear, selectedMonth, 1);
    const currentMonthEnd = new Date(selectedYear, selectedMonth, daysInMonth);

    return start <= currentMonthEnd && end >= currentMonthStart;
  });

  // Get events on a specific day of the month
  const getEventsForDay = (day: number) => {
    const dayStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const targetDate = new Date(dayStr);

    return monthEvents.filter((e) => {
      const start = new Date(e.startDate);
      const end = new Date(e.endDate);
      return targetDate >= start && targetDate <= end;
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportICS = () => {
    alert('Academic Calendar synced to iCal / Google Calendar format (.ics download initialized).');
  };

  return (
    <div id="academic-calendar-view" className="bg-slate-100 min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header Hero Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-950 p-8 sm:p-12 rounded-3xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
              <CalendarIcon className="w-3.5 h-3.5" /> 2026/2027 Academic Session
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
              Institutional Academic Calendar
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Official schedule approved by the College Academic Board for semester resumption, lecture periods, continuous assessment, clinical rotations, and examination intervals.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto shrink-0">
            <button
              onClick={handlePrint}
              className="bg-white/10 hover:bg-white/20 text-white font-bold text-xs px-4 py-2.5 rounded-xl border border-white/20 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Schedule</span>
            </button>

            <button
              onClick={handleExportICS}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export Calendar</span>
            </button>
          </div>
        </div>

        {/* View Switcher & Month Navigation Bar */}
        <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Month Stepper */}
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-slate-100 rounded-xl p-1 border border-slate-200">
              <button
                onClick={handlePrevMonth}
                className="p-2 rounded-lg hover:bg-white text-slate-700 hover:text-slate-900 transition-colors"
                title="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-4 text-sm font-black text-slate-900 min-w-[140px] text-center">
                {months[selectedMonth]} {selectedYear}
              </span>
              <button
                onClick={handleNextMonth}
                className="p-2 rounded-lg hover:bg-white text-slate-700 hover:text-slate-900 transition-colors"
                title="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => {
                setSelectedMonth(7);
                setSelectedYear(2026);
              }}
              className="text-xs font-bold text-emerald-800 hover:underline px-2 py-1"
            >
              Jump to Current (August 2026)
            </button>
          </div>

          {/* Category Filter & View Mode */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Category Dropdown */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl p-2 focus:ring-2 focus:ring-emerald-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  viewMode === 'grid'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Month Grid</span>
              </button>
              <button
                onClick={() => setViewMode('timeline')}
                className={`p-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  viewMode === 'timeline'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <ListFilter className="w-3.5 h-3.5" />
                <span>Timeline List</span>
              </button>
            </div>
          </div>
        </div>

        {/* VIEW 1: MONTH-VIEW GRID LAYOUT */}
        {viewMode === 'grid' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-4">
            {/* Weekday Column Headers */}
            <div className="grid grid-cols-7 gap-2 text-center text-xs font-black uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-3">
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>

            {/* Month Day Cells Grid */}
            <div className="grid grid-cols-7 gap-2">
              {/* Empty leading offset cells */}
              {Array.from({ length: firstDayIndex }).map((_, idx) => (
                <div
                  key={`empty-${idx}`}
                  className="min-h-[100px] sm:min-h-[120px] p-2 bg-slate-50/50 rounded-2xl border border-slate-100/50 opacity-40"
                />
              ))}

              {/* Real month days */}
              {Array.from({ length: daysInMonth }).map((_, dayIdx) => {
                const dayNumber = dayIdx + 1;
                const dayEvents = getEventsForDay(dayNumber);
                const isToday =
                  selectedYear === 2026 && selectedMonth === 7 && dayNumber === 27;

                return (
                  <div
                    key={`day-${dayNumber}`}
                    className={`min-h-[100px] sm:min-h-[120px] p-2 sm:p-2.5 rounded-2xl border transition-all flex flex-col justify-between ${
                      isToday
                        ? 'border-emerald-600 bg-emerald-50/30 ring-2 ring-emerald-500/20'
                        : dayEvents.length > 0
                        ? 'border-slate-200 bg-white hover:border-emerald-300 hover:shadow-md'
                        : 'border-slate-100 bg-slate-50/30'
                    }`}
                  >
                    {/* Day number header */}
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-black w-6 h-6 rounded-full flex items-center justify-center ${
                          isToday
                            ? 'bg-emerald-600 text-white'
                            : 'text-slate-700'
                        }`}
                      >
                        {dayNumber}
                      </span>
                      {isToday && (
                        <span className="text-[9px] font-black uppercase text-emerald-800 hidden sm:inline">
                          Today
                        </span>
                      )}
                    </div>

                    {/* Event Badges in cell */}
                    <div className="space-y-1 mt-1 grow overflow-y-auto max-h-[70px] scrollbar-none">
                      {dayEvents.map((ev) => (
                        <button
                          key={ev.id}
                          onClick={() => setSelectedEvent(ev)}
                          className={`w-full text-left p-1 rounded-md text-[10px] font-bold truncate block transition-transform hover:scale-102 ${
                            ev.color === 'emerald'
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                              : ev.color === 'sky'
                              ? 'bg-sky-100 text-sky-900 border border-sky-300'
                              : ev.color === 'amber'
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : ev.color === 'purple'
                              ? 'bg-purple-100 text-purple-900 border border-purple-300'
                              : ev.color === 'teal'
                              ? 'bg-teal-100 text-teal-900 border border-teal-300'
                              : 'bg-rose-100 text-rose-900 border border-rose-300'
                          }`}
                          title={ev.title}
                        >
                          {ev.title}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* VIEW 2: CHRONOLOGICAL TIMELINE LIST */}
        {viewMode === 'timeline' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-base">
                Chronological Semester Timeline (2026/2027)
              </h3>
              <span className="text-xs text-slate-500 font-semibold">
                {filteredEvents.length} scheduled events
              </span>
            </div>

            <div className="space-y-4">
              {filteredEvents.map((ev) => (
                <div
                  key={ev.id}
                  onClick={() => setSelectedEvent(ev)}
                  className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-emerald-300 hover:shadow-md transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    {/* Date Block */}
                    <div className="w-16 h-16 rounded-2xl bg-emerald-800 text-white flex flex-col items-center justify-center shrink-0 shadow-sm p-1 text-center">
                      <span className="text-[10px] uppercase font-bold text-emerald-200 leading-tight">
                        {new Date(ev.startDate).toLocaleString('default', { month: 'short' })}
                      </span>
                      <span className="text-lg font-black font-mono leading-none">
                        {new Date(ev.startDate).getDate()}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          ev.color === 'emerald' ? 'bg-emerald-100 text-emerald-800' :
                          ev.color === 'amber' ? 'bg-amber-100 text-amber-800' :
                          ev.color === 'purple' ? 'bg-purple-100 text-purple-800' :
                          ev.color === 'sky' ? 'bg-sky-100 text-sky-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {ev.category}
                        </span>
                        <span className="text-[11px] text-slate-400 font-medium">
                          {ev.startDate} {ev.endDate !== ev.startDate && `to ${ev.endDate}`}
                        </span>
                      </div>

                      <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">
                        {ev.title}
                      </h4>

                      <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                        {ev.description}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 self-end sm:self-center text-xs">
                    <span className="text-slate-400 block text-[11px]">Target Group</span>
                    <span className="font-bold text-slate-800">{ev.targetAudience}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EVENT DETAIL MODAL */}
        {selectedEvent && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-slate-200">
              <div className="flex items-start justify-between border-b pb-4 border-slate-200">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                    {selectedEvent.category} • {selectedEvent.session}
                  </span>
                  <h3 className="font-black text-slate-900 text-lg">
                    {selectedEvent.title}
                  </h3>
                </div>

                <button
                  onClick={() => setSelectedEvent(null)}
                  className="text-slate-400 hover:text-slate-700 font-bold p-1 text-lg"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <p className="text-slate-700 leading-relaxed">
                  {selectedEvent.description}
                </p>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-[11px]">
                  <div className="flex items-center gap-2 text-slate-700">
                    <CalendarIcon className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span><strong>Duration:</strong> {selectedEvent.startDate} to {selectedEvent.endDate}</span>
                  </div>

                  {selectedEvent.time && (
                    <div className="flex items-center gap-2 text-slate-700">
                      <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                      <span><strong>Timing:</strong> {selectedEvent.time}</span>
                    </div>
                  )}

                  {selectedEvent.venue && (
                    <div className="flex items-center gap-2 text-slate-700">
                      <MapPin className="w-4 h-4 text-sky-700 shrink-0" />
                      <span><strong>Venue:</strong> {selectedEvent.venue}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-slate-700">
                    <Users className="w-4 h-4 text-purple-700 shrink-0" />
                    <span><strong>Target Audience:</strong> {selectedEvent.targetAudience}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
