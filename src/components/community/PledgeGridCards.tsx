// ============================================================
// src/components/community/PledgeGridCards.tsx
// Collective emission pledge toggle cards grid
// ============================================================

'use client';

import React, { memo } from 'react';
import { CommunityActionCategory, CommunityImpactSummary, CommunityPledge } from '@/lib/calculators/community';
import { Language } from '@/lib/i18n';
import { CheckCircle2, Info, Leaf, Trees, Wind } from 'lucide-react';

interface PledgeGridCardsProps {
  pledges: CommunityPledge[];
  impact: CommunityImpactSummary;
  lang: Language;
  onTogglePledge: (id: CommunityActionCategory) => void;
}

/**
 * Renders modeled community CO2/PM2.5 KPIs and toggleable local neighborhood pledges.
 */
export const PledgeGridCards: React.FC<PledgeGridCardsProps> = memo(function PledgeGridCards({
  pledges,
  impact,
  lang,
  onTogglePledge,
}) {
  return (
    <>
      <div className="mt-4 p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-[11px] text-amber-950 flex items-start gap-2.5 leading-relaxed">
        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <span>
          <strong>Simulation Disclosure:</strong> Interactive metrics below are browser-local modeled estimates stored
          only in your device&apos;s <code>localStorage</code>. VayuSathi AI does not connect to a shared RWA database or
          track measured real-world neighborhood emissions.
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 sm:p-5 rounded-xl bg-[#ECFDF5]/70 border border-[#10B981]/30">
          <div className="text-xs font-bold text-[#065F46] flex items-center gap-1.5">
            <Leaf className="w-4 h-4 text-[#10B981]" />
            {lang === 'hi' ? 'अनुमानित मासिक CO₂ बचाव' : 'Modeled Est. CO₂ Averted'}
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#071B2B] mt-1.5 tabular-nums">
            {impact.monthlyCo2SavedKg} <span className="text-xs font-semibold text-[#047857]">kg / month (est.)</span>
          </div>
          <div className="text-[11px] text-[#065F46] mt-1 font-medium tabular-nums">
            ~{impact.weeklyCo2SavedKg} kg modeled CO₂/week across {impact.participatingHomes} simulated homes
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-sky-50/80 border border-sky-200">
          <div className="text-xs font-bold text-[#0D2838] flex items-center gap-1.5">
            <Wind className="w-4 h-4 text-[#0284C7]" />
            {lang === 'hi' ? 'अनुमानित PM₂.₅ कमी' : 'Est. Local PM₂.₅ Curbed'}
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#071B2B] mt-1.5 tabular-nums">
            {impact.weeklyPm25AvertedGrams} <span className="text-xs font-semibold text-[#0284C7]">g / week</span>
          </div>
          <div className="text-[11px] text-sky-900 mt-1 font-medium">
            Illustrative biomass & dust suppression estimate
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-teal-50/70 border border-teal-200">
          <div className="text-xs font-bold text-teal-900 flex items-center gap-1.5">
            <Trees className="w-4 h-4 text-teal-600" />
            {lang === 'hi' ? 'वार्षिक वृक्ष समतुल्य' : 'Annual Tree Equivalent'}
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#071B2B] mt-1.5 tabular-nums">
            {impact.annualEquivalentTrees} <span className="text-xs font-semibold text-teal-700">Mature Trees</span>
          </div>
          <div className="text-[11px] text-teal-800 mt-1 font-semibold tabular-nums">
            {impact.activeInitiativesCount} active community pledges joined
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {pledges.map((pledge) => {
          const isJoined = pledge.userJoined;
          return (
            <div
              key={pledge.id}
              className={`p-4 sm:p-5 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                isJoined
                  ? 'bg-gradient-to-br from-[#ECFDF5]/80 via-white to-[#F0FDFA]/50 border-[#10B981] ring-1 ring-[#14D4BD]/40 shadow-atmo-glow'
                  : 'bg-[#F8FBFD] border-[#DCE8EE] hover:border-[#9EC0CF] hover:bg-white'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-[#071B2B]">
                    {lang === 'hi' ? pledge.titleHi : pledge.title}
                  </h3>
                  <button
                    type="button"
                    aria-pressed={isJoined}
                    onClick={() => onTogglePledge(pledge.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                      isJoined
                        ? 'bg-[#059669] text-white hover:bg-[#047857] shadow-sm'
                        : 'bg-white text-[#071B2B] border border-[#C8DBE4] hover:border-[#10B981] hover:bg-[#ECFDF5]/50'
                    }`}
                  >
                    {isJoined && <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>{isJoined ? 'Joined' : 'Join Pledge'}</span>
                  </button>
                </div>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {lang === 'hi' ? pledge.descriptionHi : pledge.description}
                </p>
              </div>

              <div className="pt-2.5 border-t border-[#E8F1F5] text-[11px] text-slate-500 flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>{pledge.benchmarkBasis}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 pt-4 border-t border-[#E8F1F5] text-[11px] text-slate-500 space-y-0.5">
        {impact.assumptions.map((a, idx) => (
          <div key={idx}>• {a}</div>
        ))}
      </div>
    </>
  );
});
