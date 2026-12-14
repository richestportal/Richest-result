import React from 'react';
import { Clock, Lock, ArrowLeft } from 'lucide-react';
import { SuperAdminNavItem } from './types';

interface ComingSoonModuleViewProps {
  moduleItem: SuperAdminNavItem;
  onReturnToOverview: () => void;
}

export const ComingSoonModuleView: React.FC<ComingSoonModuleViewProps> = ({
  moduleItem,
  onReturnToOverview
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 max-w-2xl">
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800">
          <Clock className="w-4 h-4" />
          <span>Coming Soon — Planned Implementation Batch</span>
        </div>

        <h2 className="text-xl font-bold text-slate-900">
          {moduleItem.label}
        </h2>

        <p className="text-sm text-slate-600 leading-relaxed">
          {moduleItem.description}
        </p>

        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3 text-xs text-slate-600">
          <Lock className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            This control module is registered in the Super Admin navigation shell and will be activated in its designated development batch. No placeholder controls or simulated records are displayed.
          </p>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onReturnToOverview}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Overview</span>
          </button>
        </div>
      </div>
    </div>
  );
};
