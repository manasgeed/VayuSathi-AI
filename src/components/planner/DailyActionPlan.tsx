'use client';

import React, { useState } from 'react';
import { DailyHouseholdPlan, ActionPlanItem, WindowKey } from '@/lib/planner/types';
import { Translations, Language } from '@/lib/i18n';
import {
  Sun,
  CloudSun,
  Moon,
  AlertTriangle,
  Info,
  Users,
  Compass,
  Shield,
  Layers,
  UserCheck,
} from 'lucide-react';

interface DailyActionPlanProps {
  plan: DailyHouseholdPlan;
  lang: Language;
  t: Translations;
}

export const DailyActionPlan: React.FC<DailyActionPlanProps> = ({ plan, lang: _lang, t }) => {
  const [activeWindow, setActiveWindow] = useState<WindowKey>('morning');

  const windows: { key: WindowKey; label: string; icon: React.ElementType; count: number }[] = [
    {
      key: 'morning',
      label: t.actionPlan.morning,
      icon: Sun,
      count: plan.items.morning.length,
    },
    {
      key: 'afternoon',
      label: t.actionPlan.afternoon,
      icon: CloudSun,
      count: plan.items.afternoon.length,
    },
    {
      key: 'evening',
      label: t.actionPlan.evening,
      icon: Moon,
      count: plan.items.evening.length,
    },
  ];

  const getUrgencyStyle = (urgency: ActionPlanItem['urgency']) => {
    switch (urgency) {
      case 'critical':
        return {
          badge: 'bg-red-50 text-red-900 border-red-300',
          bar: '#EF4444',
        };
      case 'high':
        return {
          badge: 'bg-amber-50 text-amber-900 border-amber-300',
          bar: '#F59E0B',
        };
      case 'moderate':
        return {
          badge: 'bg-sky-50 text-sky-900 border-sky-300',
          bar: '#0EA5E9',
        };
      case 'low':
        return {
          badge: 'bg-emerald-50 text-emerald-900 border-emerald-300',
          bar: '#10B981',
        };
    }
  };

  const currentItems = plan.items[activeWindow];

  return (
    <section aria-label="Daily Action Plan" className="atmo-card p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E8F1F5] gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#071B2B] text-[#14D4BD] shrink-0 mt-0.5">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#071B2B]">
              {t.actionPlan.title}
            </h2>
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

      {/* Advisory Protocol Hero Banner */}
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

      {/* Forecast vs Snapshot Honesty Banner */}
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

      {/* Segmented Diurnal Window Control */}
      <div className="mt-6">
        <div
          role="tablist"
          aria-label="Diurnal time window selector"
          className="inline-flex flex-wrap w-full sm:w-auto gap-1.5 p-1.5 rounded-xl bg-[#EEF5F8] border border-[#DCE8EE]"
        >
          {windows.map((w) => {
            const Icon = w.icon;
            const isActive = activeWindow === w.key;
            return (
              <button
                key={w.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveWindow(w.key)}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-[#071B2B] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#071B2B] hover:bg-white/70'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#14D4BD]' : 'text-slate-500'}`} />
                <span className="whitespace-nowrap">{w.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full tabular-nums ${
                    isActive
                      ? 'bg-[#14D4BD]/20 text-[#14D4BD]'
                      : 'bg-slate-200/80 text-slate-700'
                  }`}
                >
                  {w.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Cards */}
      <div className="mt-5 space-y-4">
        {currentItems.map((item) => {
          const style = getUrgencyStyle(item.urgency);
          return (
            <article
              key={item.id}
              className="relative overflow-hidden p-5 rounded-xl border border-[#DCE8EE] bg-white hover:border-[#9EC0CF] hover:shadow-md transition-all shadow-sm"
            >
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-1"
                style={{ backgroundColor: style.bar }}
              />

              {/* Card Header: Title & Urgency */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pl-2">
                <h3 className="text-sm font-extrabold text-[#071B2B]">{item.title}</h3>
                <span
                  className={`self-start sm:self-auto text-[10px] font-extrabold uppercase tracking-wide px-2.5 py-0.5 rounded-full border ${style.badge}`}
                >
                  {item.urgency} Urgency
                </span>
              </div>

              {/* Action Recommendation */}
              <div className="mt-3 ml-2 text-xs font-semibold text-[#071B2B] leading-relaxed bg-[#F6FAFC] p-3.5 rounded-xl border border-[#E2ECF1]">
                {item.action}
              </div>

              {/* Explanatory Details Grid */}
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
                  <p className="text-[11px] leading-relaxed text-slate-600">
                    {item.environmentalTrigger}
                  </p>
                </div>
              </div>

              {/* Target Members & Limitations Footer */}
              <div className="mt-3.5 ml-2 pt-3 border-t border-[#F1F7F9] flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-500 gap-2">
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>
                    {t.actionPlan.affectedMembers}:{' '}
                    <strong className="text-[#071B2B]">{item.relevantMembers}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-amber-800">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>{item.limitationNote}</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
