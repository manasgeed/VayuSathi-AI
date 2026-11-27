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

  const getUrgencyBadge = (urgency: ActionPlanItem['urgency']) => {
    switch (urgency) {
      case 'critical':
        return 'bg-red-100 text-red-900 border-red-300';
      case 'high':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'moderate':
        return 'bg-blue-100 text-blue-900 border-blue-300';
      case 'low':
        return 'bg-emerald-100 text-emerald-900 border-emerald-300';
    }
  };

  const currentItems = plan.items[activeWindow];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Compass className="w-5 h-5 text-emerald-600" />
            {t.actionPlan.title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{t.actionPlan.subtitle}</p>
        </div>
        <div className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 self-start sm:self-auto text-slate-700">
          Tailored for: <strong className="text-emerald-700">{plan.householdName}</strong>
        </div>
      </div>

      {/* Advisory Banner */}
      <div className="mt-4 p-3.5 rounded-xl bg-slate-900 text-white flex items-start gap-3">
        <Shield className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed">
          <span className="font-bold text-emerald-300 mr-1.5">Action Protocol:</span>
          {plan.overallAdvisory}
        </div>
      </div>

      {/* Forecast vs Snapshot Honesty Banner */}
      <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-xs text-slate-700">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-slate-900">
            {plan.forecastBasis === 'cams-hourly-forecast'
              ? 'Hourly Model Basis (CAMS Global ~45 km): '
              : plan.forecastBasis === 'general-schedule-guidance'
              ? 'General Diurnal Guidance (No Hourly Forecast): '
              : 'Unavailable Telemetry Notice: '}
          </span>
          <span>{plan.forecastBasisNote}</span>
        </div>
      </div>

      {/* Window Switcher Tabs */}
      <div
        role="tablist"
        aria-label="Diurnal time window selector"
        className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3"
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
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{w.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isActive ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {w.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Action Cards */}
      <div className="mt-6 space-y-4">
        {currentItems.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-shadow shadow-xs"
          >
            {/* Card Header: Title & Urgency */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
              <span
                className={`self-start sm:self-auto text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md border ${getUrgencyBadge(
                  item.urgency
                )}`}
              >
                {item.urgency} Urgency
              </span>
            </div>

            {/* Action text */}
            <div className="mt-2 text-xs font-semibold text-slate-800 leading-relaxed bg-slate-50 p-3 rounded-lg border-l-4 border-emerald-600">
              {item.action}
            </div>

            {/* Explanatory Details Grid */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {/* Why Suggested */}
              <div className="p-3 rounded-lg bg-emerald-50/50 border border-emerald-100 text-slate-700">
                <div className="font-bold text-emerald-900 mb-1 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-emerald-600" />
                  {t.actionPlan.whySuggested}
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600">{item.whySuggested}</p>
              </div>

              {/* Environmental Trigger */}
              <div className="p-3 rounded-lg bg-blue-50/50 border border-blue-100 text-slate-700">
                <div className="font-bold text-blue-900 mb-1 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-blue-600" />
                  Influenced By Environmental Data:
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600">
                  {item.environmentalTrigger}
                </p>
              </div>
            </div>

            {/* Target Members & Limitations Footer */}
            <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-500 gap-2">
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                <span>
                  {t.actionPlan.affectedMembers}:{' '}
                  <strong className="text-slate-700">{item.relevantMembers}</strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-amber-700">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>{item.limitationNote}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
