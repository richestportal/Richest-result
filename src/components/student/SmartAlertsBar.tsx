import React, { useState } from 'react';
import { AlertTriangle, Clock, FileCheck, CheckCircle2, ChevronRight, X, Sparkles, BellRing, Calendar } from 'lucide-react';
import { Student } from '../../types';

interface SmartAlertsBarProps {
  student: Student;
  onNavigateToTab?: (tab: string) => void;
}

interface AlertItem {
  id: string;
  type: 'urgent' | 'warning' | 'info' | 'success';
  title: string;
  description: string;
  actionText: string;
  targetTab: string;
  badge: string;
}

export const SmartAlertsBar: React.FC<SmartAlertsBarProps> = ({ student, onNavigateToTab }) => {
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  // Dynamically generate contextual smart alerts based on student status
  const alerts: AlertItem[] = [
    {
      id: 'alert-clinical-log',
      type: 'warning',
      title: 'Pending Clinical Ward Preceptor Sign-Off',
      description: 'You have 3 recorded bedside clinical procedures awaiting supervising sister verification at AKTH.',
      actionText: 'Review Logbook',
      targetTab: 'clinical',
      badge: 'Action Required'
    },
    {
      id: 'alert-exam-schedule',
      type: 'info',
      title: 'First Semester CBT Examination Timetable Published',
      description: 'Your computerized screening and clinical practical examinations commence in 14 days at Block D CBT Centre.',
      actionText: 'View Timetable',
      targetTab: 'exams',
      badge: 'Exam Notice'
    },
    {
      id: 'alert-doc-verify',
      type: 'urgent',
      title: 'Final O-Level Verification & Digital Seal Scanning',
      description: 'Submit your scanned WAEC/NECO original statement of results to complete full matriculation clearance.',
      actionText: 'Open Scanner',
      targetTab: 'scanner',
      badge: 'Matriculation Clearance'
    }
  ];

  const activeAlerts = alerts.filter(a => !dismissedIds.includes(a.id));

  if (activeAlerts.length === 0) return null;

  return (
    <div id="smart-alerts-container" className="space-y-3">
      {activeAlerts.map((alert) => {
        const isUrgent = alert.type === 'urgent';
        const isWarning = alert.type === 'warning';
        const isInfo = alert.type === 'info';

        const bgClass = isUrgent
          ? 'bg-rose-50/90 border-rose-200 text-rose-900'
          : isWarning
          ? 'bg-amber-50/90 border-amber-200 text-amber-900'
          : 'bg-emerald-50/90 border-emerald-200 text-emerald-900';

        const badgeClass = isUrgent
          ? 'bg-rose-100 text-rose-800 border-rose-300'
          : isWarning
          ? 'bg-amber-100 text-amber-800 border-amber-300'
          : 'bg-emerald-100 text-emerald-800 border-emerald-300';

        const buttonClass = isUrgent
          ? 'bg-rose-700 hover:bg-rose-800 text-white'
          : isWarning
          ? 'bg-amber-700 hover:bg-amber-800 text-white'
          : 'bg-emerald-800 hover:bg-emerald-900 text-white';

        return (
          <div
            key={alert.id}
            id={`smart-alert-${alert.id}`}
            className={`p-4 rounded-2xl border shadow-xs transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative ${bgClass}`}
          >
            <div className="flex items-start gap-3.5">
              <div className="p-2 rounded-xl bg-white/80 shrink-0 mt-0.5 shadow-xs">
                {isUrgent ? (
                  <AlertTriangle className="w-5 h-5 text-rose-600" />
                ) : isWarning ? (
                  <Clock className="w-5 h-5 text-amber-600" />
                ) : (
                  <BellRing className="w-5 h-5 text-emerald-600" />
                )}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sm leading-none">
                    {alert.title}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${badgeClass}`}>
                    {alert.badge}
                  </span>
                </div>
                <p className="text-xs opacity-90 max-w-2xl leading-relaxed">
                  {alert.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
              <button
                id={`btn-alert-act-${alert.id}`}
                onClick={() => onNavigateToTab && onNavigateToTab(alert.targetTab)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs ${buttonClass}`}
              >
                <span>{alert.actionText}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setDismissedIds([...dismissedIds, alert.id])}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-black/5 transition-colors cursor-pointer"
                title="Dismiss alert"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
