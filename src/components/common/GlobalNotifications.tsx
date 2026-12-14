import React, { useState } from 'react';
import {
  Bell,
  X,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Calendar,
  Sparkles,
  Info,
  ChevronRight,
  Filter,
  CheckCheck,
  Megaphone,
  AlertCircle,
  FileCheck,
  ShieldCheck,
  CreditCard,
  BookOpen,
  GraduationCap,
  Search,
  ExternalLink,
  Volume2,
  VolumeX,
  Building2,
  Download,
  Printer
} from 'lucide-react';
import { NotificationItem } from '../../types';
import { OfficialSealLogo } from './OfficialSealLogo';

interface GlobalNotificationsProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: string, subTab?: string) => void;
}

const INSTITUTIONAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-urgent-1',
    title: '2025/2026 First Semester Examination Timetable Published',
    message: 'The College Examination Board has published the official First Semester CBT and Practical OSCE timetables. All students in Nursing, Community Health, and Med Lab must verify their exam hall allocations and print their clearance passes.',
    type: 'announcement',
    category: 'exam',
    date: '2026-03-02',
    timeAgo: '15 mins ago',
    isRead: false,
    priority: 'urgent',
    targetRole: 'students',
    actionLabel: 'View Exam Schedule',
    actionView: 'academic_calendar'
  },
  {
    id: 'notif-fee-1',
    title: 'Bursary Clearance & 2nd Tranche Tuition Cutoff',
    message: 'Students with outstanding tuition or clinical hospital levy balances are reminded that Bursary audit clearance must be completed before examination docket generation.',
    type: 'deadline',
    category: 'finance',
    date: '2026-03-18',
    dueDate: 'March 18, 2026 (In 16 Days)',
    timeAgo: '1 hour ago',
    isRead: false,
    priority: 'high',
    targetRole: 'students',
    actionLabel: 'View Tuition & Fees Info',
    actionView: 'admission_portal'
  },
  {
    id: 'notif-reg-1',
    title: 'Online Course Registration & Advisor Approval Deadline',
    message: 'The portal for semester course selection, elective units confirmation, and Academic Advisor endorsement will strictly close on Friday, March 14, 2026. Late registration incurs a statutory surcharge.',
    type: 'deadline',
    category: 'academic',
    date: '2026-03-14',
    dueDate: 'March 14, 2026 (In 12 Days)',
    timeAgo: '3 hours ago',
    isRead: false,
    priority: 'urgent',
    targetRole: 'students',
    actionLabel: 'View Academic Calendar',
    actionView: 'academic_calendar'
  },
  {
    id: 'notif-adm-1',
    title: '2025/2026 Batch 2 Supplementary Admission List Released',
    message: 'The Academic Board and Registrar have approved the second batch of admitted candidates for ND Nursing Sciences, Medical Laboratory Technician, and Pharmacy Tech. Candidates must complete verification before the acceptance window closes.',
    type: 'announcement',
    category: 'admission',
    date: '2026-03-01',
    timeAgo: '1 day ago',
    isRead: false,
    priority: 'normal',
    targetRole: 'all',
    actionLabel: 'Check Admission Portal',
    actionView: 'admission_portal'
  },
  {
    id: 'notif-clin-1',
    title: 'AKTH & MMSH Hospital Clinical Ward Rotation Posting',
    message: 'The Directorate of Clinical Training has uploaded the March/April hospital posting schedules for 200L & 300L students at Aminu Kano Teaching Hospital and Murtala Muhammad Specialist Hospital.',
    type: 'portal_alert',
    category: 'clinical',
    date: '2026-02-28',
    timeAgo: '2 days ago',
    isRead: true,
    priority: 'normal',
    targetRole: 'students',
    actionLabel: 'Download Posting Guidelines',
    actionView: 'download_center'
  },
  {
    id: 'notif-transcript-1',
    title: 'Digital E-Transcript Verification Gateway Live',
    message: 'Students and alumni can now order certified electronic transcripts dispatched directly to NMCN, WES Canada, CGFNS USA, and overseas licensing boards with real-time cryptographic tracking.',
    type: 'announcement',
    category: 'academic',
    date: '2026-02-25',
    timeAgo: '4 days ago',
    isRead: true,
    priority: 'normal',
    targetRole: 'all',
    actionLabel: 'Verify Official Credential',
    actionView: 'verify_portal'
  },
  {
    id: 'notif-fac-1',
    title: 'Anatomy Simulation & Wet Lab Maintenance Schedule',
    message: 'The Main Anatomical Simulation Lab will undergo routine sterilization and calibration on Saturday, March 7th. Alternative study cubicles in the E-Library remain open 24/7.',
    type: 'announcement',
    category: 'facilities',
    date: '2026-02-24',
    timeAgo: '5 days ago',
    isRead: true,
    priority: 'low',
    targetRole: 'all',
    actionLabel: 'Reserve Facility',
    actionView: 'facility_reservation'
  }
];

export const GlobalNotifications: React.FC<GlobalNotificationsProps> = ({
  isOpen,
  onClose,
  onNavigate
}) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>(INSTITUTIONAL_NOTIFICATIONS);
  const [activeCategory, setActiveCategory] = useState<'all' | 'exam' | 'finance' | 'academic' | 'announcement'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNotif, setSelectedNotif] = useState<NotificationItem | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  if (!isOpen) return null;

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const filteredNotifications = notifications.filter(n => {
    // Category match
    const categoryMatch =
      activeCategory === 'all'
        ? true
        : activeCategory === 'exam'
        ? n.category === 'exam' || n.title.toLowerCase().includes('exam')
        : activeCategory === 'finance'
        ? n.category === 'finance' || n.title.toLowerCase().includes('fee') || n.title.toLowerCase().includes('bursary')
        : activeCategory === 'academic'
        ? n.category === 'academic' || n.category === 'clinical'
        : n.type === 'announcement' || n.category === 'admission' || n.category === 'facilities';

    // Search query match
    const searchMatch =
      searchQuery.trim() === ''
        ? true
        : n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.category.toLowerCase().includes(searchQuery.toLowerCase());

    return categoryMatch && searchMatch;
  });

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleNotificationClick = (item: NotificationItem) => {
    markAsRead(item.id);
    setSelectedNotif(item);
  };

  const handleAction = (item: NotificationItem) => {
    if (item.actionView) {
      onNavigate(item.actionView);
      onClose();
    }
  };

  const getCategoryBadge = (item: NotificationItem) => {
    if (item.category === 'exam' || item.title.toLowerCase().includes('exam')) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
          <Calendar className="w-3 h-3 text-amber-700" /> Exam Alert
        </span>
      );
    }
    if (item.category === 'finance' || item.title.toLowerCase().includes('fee')) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
          <CreditCard className="w-3 h-3 text-emerald-700" /> Fee Reminder
        </span>
      );
    }
    if (item.category === 'academic') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 border border-sky-300">
          <BookOpen className="w-3 h-3 text-sky-700" /> Academic & Course
        </span>
      );
    }
    if (item.priority === 'urgent') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-100 text-rose-900 border border-rose-300 animate-pulse">
          <AlertCircle className="w-3 h-3 text-rose-700" /> Urgent Notice
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-800 border border-slate-300">
        <Megaphone className="w-3 h-3 text-slate-600" /> Institutional
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" id="global-notification-center">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Container */}
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <div className="w-screen max-w-lg bg-white shadow-2xl flex flex-col border-l border-slate-200">
          {/* Header */}
          <div className="p-5 bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 text-white flex items-center justify-between border-b border-emerald-800/40">
            <div className="flex items-center gap-3">
              <OfficialSealLogo size="sm" showBorder={true} />
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-base text-white tracking-tight">Institutional Notification Center</h3>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black uppercase">
                      {unreadCount} New
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-emerald-300 font-medium">
                  Official alerts, exam schedules, fee reminders & registry notices
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                title={soundEnabled ? 'Mute Chimes' : 'Enable Chimes'}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="p-3 bg-slate-50 border-b border-slate-200">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search alerts (e.g. exams, tuition, registration, clinicals)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-white border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent text-slate-800 placeholder-slate-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="px-3 py-2 border-b border-slate-200 bg-white flex items-center justify-between gap-2 overflow-x-auto text-xs">
            <div className="flex gap-1.5 shrink-0">
              {[
                { id: 'all', label: `All (${notifications.length})` },
                { id: 'exam', label: 'Exam Dates' },
                { id: 'finance', label: 'Fee Reminders' },
                { id: 'academic', label: 'Academics & Courses' },
                { id: 'announcement', label: 'Announcements' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveCategory(tab.id as any)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                    activeCategory === tab.id
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-[11px] text-emerald-800 font-bold hover:underline flex items-center gap-1 shrink-0 px-2 py-1 rounded bg-emerald-50 border border-emerald-200"
              >
                <CheckCheck className="w-3.5 h-3.5" /> Mark all read
              </button>
            )}
          </div>

          {/* Notifications Scroll Area */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-slate-100/70">
            {filteredNotifications.length === 0 ? (
              <div className="p-10 text-center text-slate-500 space-y-3 bg-white rounded-2xl border border-slate-200 mt-4">
                <Bell className="w-10 h-10 text-slate-300 mx-auto stroke-1" />
                <h4 className="text-sm font-bold text-slate-800">No matching notifications found</h4>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  There are no alerts matching your current category filter or search query.
                </p>
                <button
                  onClick={() => { setActiveCategory('all'); setSearchQuery(''); }}
                  className="text-xs font-bold text-emerald-700 hover:underline"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              filteredNotifications.map((item) => {
                return (
                  <div
                    key={item.id}
                    onClick={() => handleNotificationClick(item)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                      !item.isRead
                        ? 'bg-white border-emerald-400/80 shadow-xs ring-1 ring-emerald-500/10'
                        : 'bg-white/90 border-slate-200 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {getCategoryBadge(item)}
                        {!item.isRead && (
                          <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 font-medium shrink-0">
                        {item.timeAgo}
                      </span>
                    </div>

                    <h4 className={`text-xs sm:text-sm mt-2 leading-snug ${!item.isRead ? 'text-slate-950 font-extrabold' : 'text-slate-800 font-bold'}`}>
                      {item.title}
                    </h4>

                    <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                      {item.message}
                    </p>

                    {item.dueDate && (
                      <div className="mt-2.5 p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-[11px] font-bold flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span>Cutoff / Deadline: {item.dueDate}</span>
                      </div>
                    )}

                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-[11px] font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1">
                        <span>{item.actionLabel || 'View Details'}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono uppercase">
                        {item.date}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Active Detail Modal Box (when notification clicked) */}
          {selectedNotif && (
            <div className="p-4 bg-slate-900 text-white border-t border-slate-800 space-y-3 shrink-0">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Official Notice Memo
                </span>
                <button
                  onClick={() => setSelectedNotif(null)}
                  className="text-slate-400 hover:text-white text-xs px-2 py-0.5 rounded bg-white/10"
                >
                  Close Detail
                </button>
              </div>

              <div>
                <h4 className="text-sm font-extrabold text-white leading-snug">{selectedNotif.title}</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Issued by Registry & Academic Affairs • Date: {selectedNotif.date} ({selectedNotif.timeAgo})
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-xs text-slate-200 leading-relaxed max-h-32 overflow-y-auto">
                {selectedNotif.message}
              </div>

              {selectedNotif.actionView && (
                <button
                  onClick={() => handleAction(selectedNotif)}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md active:scale-98 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-emerald-200" />
                  <span>{selectedNotif.actionLabel || 'Proceed to Portal'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
