import React, { useState, useMemo } from 'react';
import {
  Bell,
  X,
  CheckCheck,
  Calendar,
  CreditCard,
  AlertTriangle,
  Info,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldAlert,
  Zap,
  Trash2,
  Filter
} from 'lucide-react';
import { Student } from '../../types';

export interface DashboardNotificationItem {
  id: string;
  category: 'system' | 'exam' | 'payment';
  title: string;
  message: string;
  timestamp: string;
  priority: 'urgent' | 'high' | 'normal';
  isRead: boolean;
  actionTab?: string;
  actionLabel?: string;
  referenceNo?: string;
}

interface StudentNotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student;
  onNavigateTab?: (tab: string) => void;
  notifications?: DashboardNotificationItem[];
  onMarkAllRead?: () => void;
}

const SEED_NOTIFICATIONS: DashboardNotificationItem[] = [
  {
    id: 'notif-exam-01',
    category: 'exam',
    title: 'Harmattan Semester CBT Examination Timetable Published',
    message: 'The College Directorate of Examinations has published the definitive 2025/2026 First Semester CBT schedule. Candidates are required to print their Exam Clearance Slips 48 hours prior.',
    timestamp: '25 mins ago',
    priority: 'urgent',
    isRead: false,
    actionTab: 'exams',
    actionLabel: 'View Exam Timetable',
    referenceNo: 'EXM/2026/041'
  },
  {
    id: 'notif-pay-01',
    category: 'payment',
    title: 'Remita Tuition & Clinical Fee Clearance Verified',
    message: 'Payment of ₦145,000 for 2025/2026 Academic Session (Semester 1) has been verified by the College Bursary. Official digital receipt is now generated.',
    timestamp: '2 hours ago',
    priority: 'high',
    isRead: false,
    actionTab: 'payments',
    actionLabel: 'Download Receipt',
    referenceNo: 'RRR-2904-8192-3849'
  },
  {
    id: 'notif-sys-01',
    category: 'system',
    title: 'Mandatory Biometric Iris & Fingerprint Re-Verification',
    message: 'All students are scheduled for biometric attendance token enrollment at the ICT Center, Danbatta Campus, in compliance with NMCN regulatory accreditation standards.',
    timestamp: '5 hours ago',
    priority: 'high',
    isRead: false,
    actionTab: 'biometric',
    actionLabel: 'Verify Status',
    referenceNo: 'ICT/BIO/992'
  },
  {
    id: 'notif-exam-02',
    category: 'exam',
    title: 'Clinical OSCE Station Allocation: Aminu Kano Teaching Hospital',
    message: 'Your practical ward OSCE station for NUR 213 (Aseptic Wound Care & Tracheostomy Suctioning) has been assigned to Ward 3B, AKTH. Arrive by 07:30 AM in certified college scrubs.',
    timestamp: 'Yesterday',
    priority: 'normal',
    isRead: true,
    actionTab: 'clinicals',
    actionLabel: 'View OSCE Station'
  },
  {
    id: 'notif-sys-02',
    category: 'system',
    title: 'Portal Scheduled Maintenance Notice',
    message: 'RGCHEST cloud portal will undergo scheduled security patch updates on Sunday from 02:00 AM to 04:00 AM. E-Class and assignment submissions will remain operational.',
    timestamp: '2 days ago',
    priority: 'normal',
    isRead: true
  }
];

export const StudentNotificationsDrawer: React.FC<StudentNotificationsDrawerProps> = ({
  isOpen,
  onClose,
  student,
  onNavigateTab
}) => {
  const [items, setItems] = useState<DashboardNotificationItem[]>(SEED_NOTIFICATIONS);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'system' | 'exam' | 'payment'>('all');

  const unreadCount = useMemo(() => {
    return items.filter(i => !i.isRead).length;
  }, [items]);

  const filteredItems = useMemo(() => {
    if (selectedFilter === 'all') return items;
    return items.filter(i => i.category === selectedFilter);
  }, [items, selectedFilter]);

  const handleMarkAllRead = () => {
    setItems(prev => prev.map(i => ({ ...i, isRead: true })));
  };

  const handleMarkAsRead = (id: string) => {
    setItems(prev => prev.map(i => (i.id === id ? { ...i, isRead: true } : i)));
  };

  const handleDeleteItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300"
      />

      {/* Slide-out Drawer Panel */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-300">
          {/* Drawer Header */}
          <div className="p-5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 relative">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-slate-900" />
                )}
              </div>
              <div>
                <h3 className="text-base font-black text-white flex items-center gap-2">
                  System Alerts & Notices
                  {unreadCount > 0 && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500 text-white">
                      {unreadCount} New
                    </span>
                  )}
                </h3>
                <p className="text-[11px] text-slate-400">
                  Real-time exam schedules, Remita billing, and institutional circulars
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Filter Tabs & Quick Mark-All-Read */}
          <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1 overflow-x-auto">
              <button
                onClick={() => setSelectedFilter('all')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer shrink-0 ${
                  selectedFilter === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                All ({items.length})
              </button>
              <button
                onClick={() => setSelectedFilter('exam')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                  selectedFilter === 'exam'
                    ? 'bg-purple-700 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Calendar className="w-3 h-3 text-purple-600" />
                Exams
              </button>
              <button
                onClick={() => setSelectedFilter('payment')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                  selectedFilter === 'payment'
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <CreditCard className="w-3 h-3 text-emerald-600" />
                Payments
              </button>
              <button
                onClick={() => setSelectedFilter('system')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                  selectedFilter === 'system'
                    ? 'bg-blue-700 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Info className="w-3 h-3 text-blue-600" />
                System
              </button>
            </div>

            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-[11px] font-bold text-emerald-800 hover:text-emerald-900 flex items-center gap-1 hover:underline cursor-pointer shrink-0"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark read</span>
              </button>
            )}
          </div>

          {/* Notifications Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {filteredItems.length === 0 ? (
              <div className="py-16 text-center text-slate-400 space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                <p className="text-sm font-bold text-slate-700">No alerts in this category</p>
                <p className="text-xs text-slate-400">You are all caught up with your college notifications.</p>
              </div>
            ) : (
              filteredItems.map(item => {
                const getCategoryStyle = () => {
                  switch (item.category) {
                    case 'exam':
                      return {
                        badge: 'bg-purple-50 text-purple-800 border-purple-200',
                        icon: <Calendar className="w-4 h-4 text-purple-600" />,
                        label: 'Exam Schedule'
                      };
                    case 'payment':
                      return {
                        badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                        icon: <CreditCard className="w-4 h-4 text-emerald-600" />,
                        label: 'Payment Verified'
                      };
                    default:
                      return {
                        badge: 'bg-blue-50 text-blue-800 border-blue-200',
                        icon: <ShieldAlert className="w-4 h-4 text-blue-600" />,
                        label: 'System Alert'
                      };
                  }
                };

                const cat = getCategoryStyle();

                return (
                  <div
                    key={item.id}
                    onClick={() => handleMarkAsRead(item.id)}
                    className={`p-4 rounded-xl border transition-all space-y-2.5 relative ${
                      !item.isRead
                        ? 'bg-slate-50/90 border-slate-300 shadow-xs'
                        : 'bg-white border-slate-200 opacity-80 hover:opacity-100'
                    }`}
                  >
                    {!item.isRead && (
                      <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-emerald-600" />
                    )}

                    {/* Top Row: Category & Priority */}
                    <div className="flex items-center justify-between pr-4">
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${cat.badge}`}>
                          {cat.icon}
                          {cat.label}
                        </span>
                        {item.priority === 'urgent' && (
                          <span className="text-[10px] font-black uppercase px-1.5 py-0.2 rounded bg-rose-100 text-rose-800 border border-rose-200">
                            Urgent
                          </span>
                        )}
                      </div>

                      <span className="text-[10px] text-slate-400 font-mono">
                        {item.timestamp}
                      </span>
                    </div>

                    {/* Notification Title & Body */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                        {item.message}
                      </p>
                    </div>

                    {item.referenceNo && (
                      <div className="text-[10px] text-slate-400 font-mono">
                        Ref: {item.referenceNo}
                      </div>
                    )}

                    {/* Action & Dismiss Controls */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                      {item.actionTab && onNavigateTab ? (
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            handleMarkAsRead(item.id);
                            onClose();
                            onNavigateTab(item.actionTab!);
                          }}
                          className="text-emerald-800 hover:text-emerald-900 font-bold flex items-center gap-1 hover:underline cursor-pointer text-xs"
                        >
                          <span>{item.actionLabel || 'View Details'}</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      ) : (
                        <span />
                      )}

                      <button
                        onClick={e => {
                          e.stopPropagation();
                          handleDeleteItem(item.id);
                        }}
                        className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Dismiss notification"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Drawer Footer */}
          <div className="p-3 bg-slate-50 border-t border-slate-200 text-center text-[11px] text-slate-500">
            Push alerts connected to College Gateway • {student.matricNumber}
          </div>
        </div>
      </div>
    </div>
  );
};
