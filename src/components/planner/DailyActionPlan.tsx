// ============================================================
// src/components/planner/DailyActionPlan.tsx
// Time-slotted Morning, Afternoon, and Evening personalized household plan view
// ============================================================

'use client';

import React, { useState } from 'react';
import { DailyHouseholdPlan, WindowKey } from '@/lib/planner/types';
import { Language, Translations } from '@/lib/i18n';
import { CloudSun, Compass, Info, Moon, Shield, Sun, UserCheck } from 'lucide-react';
import { PlannerActionCard } from './PlannerActionCard';

interface DailyActionPlanProps {
  plan: DailyHouseholdPlan;
  lang: Language;
  t: Translations;
}

function renderWindowIcon(windowKey: WindowKey, isActive: boolean) {
  const cls = `w-4 h-4 ${isActive ? 'text-[#14D4BD]' : 'text-slate-500'}`;
  if (windowKey === 'morning') return <Sun className={cls} />;
  if (windowKey === 'afternoon') return <CloudSun className={cls} />;
  return <Moon className={cls} />;
}

/**
 * Interactive Morning / Afternoon / Evening action planner grounded in live forecasts.
 */
export const DailyActionPlan: React.FC<DailyActionPlanProps> = ({ plan, lang: _lang, t }) => {
  const [activeWindow, setActiveWindow] = useState<WindowKey>('morning');

  const windows: { key: WindowKey; label: string; count: number }[] = [
    { key: 'morning', label: t.actionPlan.morning, count: plan.items.morning.length },
    { key: 'afternoon', label: t.actionPlan.afternoon, count: plan.items.afternoon.length },
    { key: 'evening', label: t.actionPlan.evening, count: plan.items.evening.length },
  ];

  const currentItems = plan.items[activeWindow];

  return (
    <section aria-label="Daily Action Plan" className="atmo-card p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E8F1F5] gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#071B2B] text-[#14D4BD] shrink-0 mt-0.5">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#071B2B]">{t.actionPlan.title}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{t.actionPlan.subtitle}</p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs bg-[#ECFDF5] border border-[#10B981]/30 rounded-xl px-3.5 py-2 self-start sm:self-auto text-[#065F46] shrink-0">
          <UserCheck className="w-3.5 h-3.5 text-[#10B981]" />
          <span>
            Tailored for: <strong>{plan.householdName}</strong>
          </span>
        </div>
      </div>

      <div className="mt-5 p-4 rounded-xl bg-gradient-to-r from-[#071B2B] to-[#0D2838] text-white flex items-start gap-3 shadow-sm border border-cyan-500/20">
        <div className="p-1.5 rounded-lg bg-[#14D4BD]/15 text-[#14D4BD] shrink-0">
          <Shield className="w-4 h-4" />
        </div>
        <div className="text-xs leading-relaxed">
          <span className="font-bold text-[#14D4BD] uppercase tracking-wider text-[10px] block mb-0.5">
            Action Protocol
          </span>
          <span className="text-slate-100">{plan.overallAdvisory}</span>
        </div>
      </div>

      <div className="mt-3 p-3.5 rounded-xl bg-[#F6FAFC] border border-[#DCE8EE] flex items-start gap-2.5 text-xs text-slate-700">
        <Info className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-bold text-[#071B2B]">
            {plan.forecastBasis === 'cams-hourly-forecast'
              ? 'Hourly Model Basis (CAMS Global ~45 km): '
              : plan.forecastBasis === 'general-schedule-guidance'
              ? 'General Diurnal Guidance (No Hourly Forecast): '
              : 'Unavailable Telemetry Notice: '}
          </span>
          <span>{plan.forecastBasisNote}</span>
        </div>
      </div>

      <div className="mt-6">
        <div
          role="tablist"
          aria-label="Diurnal time window selector"
          className="inline-flex flex-wrap w-full sm:w-auto gap-1.5 p-1.5 rounded-xl bg-[#EEF5F8] border border-[#DCE8EE]"
        >
          {windows.map((w) => {
            const isActive = activeWindow === w.key;
            return (
              <button
                key={w.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveWindow(w.key)}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  isActive ? 'bg-[#071B2B] text-white shadow-sm' : 'text-slate-600 hover:text-[#071B2B] hover:bg-white/70'
                }`}
              >
                {renderWindowIcon(w.key, isActive)}
                <span className="whitespace-nowrap">{w.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full tabular-nums ${
                    isActive ? 'bg-[#14D4BD]/20 text-[#14D4BD]' : 'bg-slate-200/80 text-slate-700'
                  }`}
                >
                  {w.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {currentItems.map((item) => (
          <PlannerActionCard key={item.id} item={item} t={t} />
        ))}
      </div>
    </section>
  );
};
