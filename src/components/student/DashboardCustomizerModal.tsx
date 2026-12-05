import React, { useState } from 'react';
import {
  SlidersHorizontal,
  GripVertical,
  Eye,
  EyeOff,
  RotateCcw,
  Check,
  X,
  ArrowUp,
  ArrowDown,
  Layout,
  Sparkles,
  Layers
} from 'lucide-react';

export interface DashboardWidgetConfig {
  id: string;
  name: string;
  description: string;
  category: 'core' | 'academic' | 'engagement' | 'tools';
  visible: boolean;
}

export const DEFAULT_DASHBOARD_WIDGETS: DashboardWidgetConfig[] = [
  {
    id: 'gpa_hero',
    name: 'Current Semester GPA & Standing Hero',
    description: 'Radial score gauge, CGPA tracking, honor roll classification and credits cleared.',
    category: 'core',
    visible: true
  },
  {
    id: 'milestones',
    name: 'Student Milestones & Gamified Badges',
    description: 'Attendance awards, high GPA semester honors, library user badges and XP levels.',
    category: 'engagement',
    visible: true
  },
  {
    id: 'study_timer',
    name: 'Study Session Timer & Course Hours Log',
    description: 'Pomodoro focus timer, interval breaks, chime alerts and course revision hours tracker.',
    category: 'tools',
    visible: true
  },
  {
    id: 'course_discussions',
    name: 'Course Discussion Forums',
    description: 'Latest unread course threads, lecturer clarifications and peer Q&A.',
    category: 'engagement',
    visible: true
  },
  {
    id: 'credit_tracker',
    name: 'Semester Credit Load Visual Tracker',
    description: 'Core didactic vs practical credit distributions and CRF status.',
    category: 'academic',
    visible: true
  },
  {
    id: 'gpa_chart',
    name: 'GPA Progression Career Line Chart',
    description: 'Historical semester-by-semester trend comparison against distinction benchmark.',
    category: 'academic',
    visible: true
  },
  {
    id: 'gpa_calculator',
    name: 'GPA Projection Calculator',
    description: 'Interactive grade simulator forecasting end-of-semester quality points and CGPA.',
    category: 'tools',
    visible: true
  },
  {
    id: 'assignment_calendar',
    name: 'Assignment Due Dates Calendar',
    description: 'Interactive month and timeline calendar displaying CA submission deadlines.',
    category: 'academic',
    visible: true
  },
  {
    id: 'assignments_list',
    name: 'Upcoming Continuous Assessment Coursework',
    description: 'Filterable assignments, clinical case submissions and lecturer rubrics.',
    category: 'academic',
    visible: true
  },
  {
    id: 'materials_quick_access',
    name: 'E-Class Portal Course Materials',
    description: 'Direct downloads of lecture slides, clinical protocols and syllabi.',
    category: 'academic',
    visible: true
  },
  {
    id: 'graduation_planner',
    name: 'Academic Advisor & Graduation Pathway Planner',
    description: 'Interactive elective pathway planner and graduation credit checker.',
    category: 'academic',
    visible: true
  },
  {
    id: 'announcements',
    name: 'Course Announcements & Academic Circulars',
    description: 'Faculty notices, exam hall schedules and urgent institutional memos.',
    category: 'core',
    visible: true
  },
  {
    id: 'student_wellbeing',
    name: 'Student Wellbeing & Study Load Balancer',
    description: 'Daily stress, sleep recovery, and physical activity logs with health sciences tips and guided box breathing.',
    category: 'tools',
    visible: true
  },
  {
    id: 'peer_study_matching',
    name: 'Peer Study Matching & Collaborative Pods',
    description: 'Connect with enrolled course classmates, discover study buddies and launch collaborative virtual study pods.',
    category: 'engagement',
    visible: true
  },
  {
    id: 'ai_degree_advisor',
    name: 'AI Degree Progress Advisor',
    description: 'Automatic calculation of remaining degree credits and AI-optimized semester sequencing with licensing readiness.',
    category: 'academic',
    visible: true
  }
];

interface DashboardCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  widgets: DashboardWidgetConfig[];
  onSaveWidgets: (newWidgets: DashboardWidgetConfig[]) => void;
  onResetWidgets: () => void;
}

export const DashboardCustomizerModal: React.FC<DashboardCustomizerModalProps> = ({
  isOpen,
  onClose,
  widgets,
  onSaveWidgets,
  onResetWidgets
}) => {
  const [currentWidgets, setCurrentWidgets] = useState<DashboardWidgetConfig[]>(widgets);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  if (!isOpen) return null;

  // Toggle Visibility
  const toggleVisibility = (index: number) => {
    setCurrentWidgets(prev => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        visible: !updated[index].visible
      };
      return updated;
    });
  };

  // Move Up
  const moveWidgetUp = (index: number) => {
    if (index === 0) return;
    setCurrentWidgets(prev => {
      const updated = [...prev];
      const temp = updated[index - 1];
      updated[index - 1] = updated[index];
      updated[index] = temp;
      return updated;
    });
  };

  // Move Down
  const moveWidgetDown = (index: number) => {
    if (index === currentWidgets.length - 1) return;
    setCurrentWidgets(prev => {
      const updated = [...prev];
      const temp = updated[index + 1];
      updated[index + 1] = updated[index];
      updated[index] = temp;
      return updated;
    });
  };

  // HTML5 Drag and Drop handlers
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (dropIndex: number) => {
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    setCurrentWidgets(prev => {
      const updated = [...prev];
      const [draggedItem] = updated.splice(draggedIndex, 1);
      updated.splice(dropIndex, 0, draggedItem);
      return updated;
    });

    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleSave = () => {
    onSaveWidgets(currentWidgets);
    onClose();
  };

  const handleReset = () => {
    onResetWidgets();
    setCurrentWidgets(DEFAULT_DASHBOARD_WIDGETS);
    onClose();
  };

  const visibleCount = currentWidgets.filter(w => w.visible).length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4 shrink-0">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                Personalized Workspace
              </span>
              <span className="text-xs text-slate-500 font-medium">
                {visibleCount} of {currentWidgets.length} visible
              </span>
            </div>
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-emerald-600" />
              Customize Student Dashboard Layout
            </h3>
            <p className="text-xs text-slate-500">
              Drag and drop widgets to reorder your preferred priority view, or toggle widgets on/off.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Widget Reordering List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 divide-y divide-slate-100">
          {currentWidgets.map((widget, index) => {
            const isDragging = draggedIndex === index;
            const isOver = dragOverIndex === index;

            return (
              <div
                key={widget.id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={e => handleDragOver(e, index)}
                onDrop={() => handleDrop(index)}
                className={`pt-2 first:pt-0 p-3 rounded-xl border transition-all flex items-center justify-between gap-3 select-none ${
                  isDragging
                    ? 'opacity-40 bg-emerald-50 border-emerald-300 scale-98'
                    : isOver
                    ? 'border-emerald-500 bg-emerald-50/50 shadow-xs'
                    : widget.visible
                    ? 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                    : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                {/* Drag Handle & Info */}
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-700 p-1 rounded hover:bg-slate-100"
                    title="Drag to reposition widget"
                  >
                    <GripVertical className="w-4 h-4" />
                  </button>

                  <div className="w-6 text-center font-mono font-bold text-xs text-slate-400">
                    #{index + 1}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-xs truncate">
                        {widget.name}
                      </span>
                      <span className={`text-[9px] uppercase font-bold px-1.5 py-0.2 rounded ${
                        widget.category === 'core'
                          ? 'bg-emerald-100 text-emerald-800'
                          : widget.category === 'engagement'
                          ? 'bg-indigo-100 text-indigo-800'
                          : widget.category === 'tools'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {widget.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                      {widget.description}
                    </p>
                  </div>
                </div>

                {/* Right controls: Up/Down Buttons and Visibility toggle */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveWidgetUp(index)}
                    disabled={index === 0}
                    className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Move higher"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveWidgetDown(index)}
                    disabled={index === currentWidgets.length - 1}
                    className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Move lower"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleVisibility(index)}
                    className={`p-1.5 rounded-lg border ml-1 transition-colors cursor-pointer ${
                      widget.visible
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-slate-100 border-slate-200 text-slate-400 hover:text-slate-600'
                    }`}
                    title={widget.visible ? 'Hide widget from dashboard' : 'Show widget on dashboard'}
                  >
                    {widget.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-3 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="text-xs text-slate-500 hover:text-slate-800 font-bold flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Default</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Apply Custom Layout</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
