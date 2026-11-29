// ============================================================
// src/components/household/PersonaSwitcher.tsx
// Preset judge scenario selector buttons with aria-pressed state
// ============================================================

'use client';

import React from 'react';
import { JUDGE_PERSONAS, HouseholdProfile } from '@/lib/store/household';
import { Translations } from '@/lib/i18n';
import { GraduationCap, HeartPulse, Bike, CheckCircle2, Sparkles } from 'lucide-react';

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
      tags: ['Delhi NCR', '4 Members', 'School Sports'],
      icon: GraduationCap,
      accentBg: 'bg-sky-500/10 text-sky-700',
      data: JUDGE_PERSONAS.scenarioA,
    },
    {
      key: 'scenarioB',
      title: t.personas.scenarioB,
      tags: ['Lucknow', 'Asthma Care', 'Purifier On'],
      icon: HeartPulse,
      accentBg: 'bg-emerald-500/10 text-emerald-700',
      data: JUDGE_PERSONAS.scenarioB,
    },
    {
      key: 'scenarioC',
      title: t.personas.scenarioC,
      tags: ['Mumbai', '16 km Bike', 'Roadside'],
      icon: Bike,
      accentBg: 'bg-teal-500/10 text-teal-700',
      data: JUDGE_PERSONAS.scenarioC,
    },
  ];

  return (
    <section
      aria-label="Household Demo Personas"
      className="bg-white rounded-2xl border border-[#DCE8EE] p-3.5 sm:p-4 shadow-atmo-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#071B2B] text-[#14D4BD]">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-[#071B2B]">
            {t.switchPersona}
          </span>
        </div>
        <span className="text-[11px] font-medium text-slate-500">
          Evaluator Quick-Switch • Tailors AQI guidance automatically
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {personas.map((p) => {
          const Icon = p.icon;
          const isActive = currentProfile.id === p.data.id;
          return (
            <button
              key={p.key}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectPersona(p.data)}
              className={`group relative flex items-start gap-3 text-left p-3 rounded-xl border transition-all duration-200 ${
                isActive
                  ? 'border-[#10B981] bg-gradient-to-br from-[#ECFDF5]/80 via-white to-[#F0FDFA]/60 text-[#071B2B] ring-1 ring-[#14D4BD]/50 shadow-atmo-glow'
                  : 'border-[#DCE8EE] bg-[#F8FBFD] hover:bg-white hover:border-[#9EC0CF] text-slate-700'
              }`}
            >
              <div
                className={`p-2 rounded-xl shrink-0 transition-colors ${
                  isActive
                    ? 'bg-gradient-to-br from-[#059669] to-[#14D4BD] text-white shadow-sm'
                    : `${p.accentBg} group-hover:scale-105 transition-transform`
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-1.5">
                  <span className="text-xs font-bold leading-snug text-[#071B2B]">
                    {p.title}
                  </span>
                  {isActive && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5" />
                  )}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {p.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`text-[10px] font-medium px-1.5 py-0.5 rounded-md ${
                        isActive
                          ? 'bg-[#10B981]/15 text-[#065F46]'
                          : 'bg-slate-200/70 text-slate-600'
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
