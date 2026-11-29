// ============================================================
// src/components/indoor/IaqHacksGrid.tsx
// Evidence-based IAQ guidance covering coils, tadka exhaust, DIY HEPA & plants
// ============================================================

'use client';

import React, { memo } from 'react';
import { Translations } from '@/lib/i18n';
import { Fan, Flame, Layers, Leaf, Sparkles } from 'lucide-react';

interface IaqHacksGridProps {
  t: Translations;
}

/**
 * Evidence-based indoor source control and affordable clean-air intervention cards.
 */
export const IaqHacksGrid: React.FC<IaqHacksGridProps> = memo(function IaqHacksGrid({ t }) {
  return (
    <section aria-label="Evidence-Based IAQ Hacks" className="atmo-card p-5 sm:p-6">
      <div className="flex items-start gap-3 pb-4 border-b border-[#E8F1F5]">
        <div className="p-2 rounded-xl bg-[#071B2B] text-[#38BDF8] shrink-0 mt-0.5">
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base font-bold text-[#071B2B]">{t.indoor.practicalHacks}</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Scientifically validated source reductions and affordable air interventions for Indian homes.
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50">
          <div className="flex items-center gap-2 font-extrabold text-amber-950 mb-1.5">
            <Flame className="w-4 h-4 text-amber-600 shrink-0" />
            Source Reduction: Incense & Mosquito Coils
          </div>
          <p className="text-slate-700 leading-relaxed">
            In controlled chamber tests (Liu et al., 2003), burning smoldering mosquito coils emitted fine particulate
            (PM2.5) mass equivalent to dozens of burning cigarettes on a mass-output basis. Particulate mass equivalence
            does not imply identical chemical carcinogenesis to tobacco smoke, yet indoor burning still creates heavy PM2.5
            buildup in unventilated rooms. Substitute burning coils with electric vaporizers or window mesh, and burn dhoop
            or incense only outdoors.
          </p>
        </div>

        <div className="p-4 rounded-xl border border-sky-200 bg-sky-50/50">
          <div className="flex items-center gap-2 font-extrabold text-[#0D2838] mb-1.5">
            <Leaf className="w-4 h-4 text-[#0284C7] shrink-0" />
            Scientific Fact: Indoor Plants vs PM2.5
          </div>
          <p className="text-slate-700 leading-relaxed">
            <strong>Plants do NOT filter fine particulate matter (PM2.5).</strong> While the 1989 NASA study (Wolverton
            et al.) examined VOC reduction in sealed chambers, atmospheric engineering reviews (Cummings & Waring, 2020)
            show standard home air exchange dilutes gases orders of magnitude faster than potted houseplants. Plants remain
            great decor, not mechanical air cleaners.
          </p>
        </div>

        <div className="p-4 rounded-xl border border-[#DCE8EE] bg-[#F6FAFC]">
          <div className="flex items-center gap-2 font-extrabold text-[#071B2B] mb-1.5">
            <Layers className="w-4 h-4 text-[#10B981] shrink-0" />
            Kitchen Exhaust Discipline During Tadka
          </div>
          <p className="text-slate-700 leading-relaxed">
            High-heat Indian frying and spice tempering (tadka) generates intense, short-duration ultrafine cooking
            aerosol plumes indoors. Turn on kitchen exhaust fans or chimneys shortly before heating oil to establish
            directional extraction, and keep the kitchen door closed to limit smoke drift into living rooms.
          </p>
        </div>

        <div className="p-4 rounded-xl border border-[#DCE8EE] bg-[#F6FAFC]">
          <div className="flex items-center gap-2 font-extrabold text-[#071B2B] mb-1.5">
            <Fan className="w-4 h-4 text-[#10B981] shrink-0" />
            Affordable DIY Air Cleaner (Corsi-Rosenthal Style)
          </div>
          <p className="text-slate-700 leading-relaxed">
            When commercial purifiers exceed household budgets, securely taping MERV-13 pleated furnace filters to an
            intake box fan (Corsi-Rosenthal style) creates an affordable mechanical particulate cleaner. Delivered CADR
            varies substantially with fan airflow rate, filter pressure drop, and airtight perimeter sealing.
          </p>
        </div>
      </div>
    </section>
  );
});
