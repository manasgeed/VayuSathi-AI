'use client';

import React from 'react';
import { JUDGE_PERSONAS, HouseholdProfile } from '@/lib/store/household';
import { Translations } from '@/lib/i18n';
import { Users, ShieldCheck, Briefcase } from 'lucide-react';

interface PersonaSwitcherProps {
  currentProfile: HouseholdProfile;
  onSelectPersona: (profile: HouseholdProfile) => void;
  t: Translations;
}

export const PersonaSwitcher: React.FC<PersonaSwitcherProps> = ({
  currentProfile,
  onSelectPersona,
  t,
}) => {
  const personas = [
    {
      key: 'scenarioA',
      title: t.personas.scenarioA,
      subtitle: 'Delhi • 4 Members • School Sports',
      icon: Users,
      data: JUDGE_PERSONAS.scenarioA,
    },
    {
      key: 'scenarioB',
      title: t.personas.scenarioB,
      subtitle: 'Lucknow • Asthma Care • Purifier On',
      icon: ShieldCheck,
      data: JUDGE_PERSONAS.scenarioB,
    },
    {
      key: 'scenarioC',
      title: t.personas.scenarioC,
      subtitle: 'Mumbai • Solo Bike • High Roadside',
      icon: Briefcase,
      data: JUDGE_PERSONAS.scenarioC,
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-xs">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {t.switchPersona}
        </span>
        <span className="text-[11px] text-slate-400">Evaluator / Judge Quick-Switch</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        {personas.map((p) => {
          const Icon = p.icon;
          const isActive = currentProfile.id === p.data.id;
          return (
            <button
              key={p.key}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectPersona(p.data)}
              className={`flex items-start text-left p-2.5 rounded-lg border transition-all ${
                isActive
                  ? 'border-emerald-500 bg-emerald-50/50 text-emerald-950 ring-1 ring-emerald-500'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700'
              }`}
            >
              <div
                className={`p-1.5 rounded-md mr-2.5 shrink-0 ${
                  isActive ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold truncate">{p.title}</div>
                <div className="text-[11px] text-slate-500 truncate">{p.subtitle}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
