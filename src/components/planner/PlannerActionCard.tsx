// ============================================================
// src/components/planner/PlannerActionCard.tsx
// Explainable action recommendation card with trigger & limitation disclosure
// ============================================================

'use client';

import React, { memo } from 'react';
import { ActionPlanItem } from '@/lib/planner/types';
import { Translations } from '@/lib/i18n';
import { AlertTriangle, Info, Layers, Users } from 'lucide-react';

const URGENCY_STYLES: Record<ActionPlanItem['urgency'], { badge: string; bar: string }> = {
  critical: { badge: 'bg-red-50 text-red-900 border-red-300', bar: '#EF4444' },
  high: { badge: 'bg-amber-50 text-amber-900 border-amber-300', bar: '#F59E0B' },
  moderate: { badge: 'bg-sky-50 text-sky-900 border-sky-300', bar: '#0EA5E9' },
  low: { badge: 'bg-emerald-50 text-emerald-900 border-emerald-300', bar: '#10B981' },
};

interface PlannerActionCardProps {
  item: ActionPlanItem;
  t: Translations;
}

/**
 * Displays a single personalized action card with physiological rationale and telemetry triggers.
 */
export const PlannerActionCard: React.FC<PlannerActionCardProps> = memo(function PlannerActionCard({
  item,
  t,
}) {
  const style = URGENCY_STYLES[item.urgency];

  return (
    <article className="relative overflow-hidden p-5 rounded-xl border border-[#DCE8EE] bg-white hover:border-[#9EC0CF] hover:shadow-md transition-all shadow-sm">
      <div aria-hidden="true" className="absolute inset-y-0 left-0 w-1" style={{ backgroundColor: style.bar }} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pl-2">
        <h3 className="text-sm font-extrabold text-[#071B2B]">{item.title}</h3>
        <span className={`self-start sm:self-auto text-[10px] font-extrabold uppercase tracking-wide px-2.5 py-0.5 rounded-full border ${style.badge}`}>
          {item.urgency} Urgency
        </span>
      </div>

      <div className="mt-3 ml-2 text-xs font-semibold text-[#071B2B] leading-relaxed bg-[#F6FAFC] p-3.5 rounded-xl border border-[#E2ECF1]">
        {item.action}
      </div>

      <div className="mt-4 ml-2 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="p-3.5 rounded-xl bg-[#ECFDF5]/60 border border-[#10B981]/20 text-slate-700">
          <div className="font-bold text-[#065F46] mb-1 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-[#10B981]" />
            {t.actionPlan.whySuggested}
          </div>
          <p className="text-[11px] leading-relaxed text-slate-600">{item.whySuggested}</p>
        </div>

        <div className="p-3.5 rounded-xl bg-sky-50/60 border border-sky-200/70 text-slate-700">
          <div className="font-bold text-[#0D2838] mb-1 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#0284C7]" />
            Influenced By Environmental Data:
          </div>
          <p className="text-[11px] leading-relaxed text-slate-600">{item.environmentalTrigger}</p>
        </div>
      </div>

      <div className="mt-3.5 ml-2 pt-3 border-t border-[#F1F7F9] flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-500 gap-2">
        <div className="flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>
            {t.actionPlan.affectedMembers}: <strong className="text-[#071B2B]">{item.relevantMembers}</strong>
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-amber-800">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>{item.limitationNote}</span>
        </div>
      </div>
    </article>
  );
});
