'use client';

import React, { useState } from 'react';
import { calculateRoomCadr, RoomDimensions } from '@/lib/calculators/cadr';
import { AirQualityData } from '@/lib/aqi/types';
import { Translations, Language } from '@/lib/i18n';
import {
  Fan,
  Calculator,
  DoorOpen,
  DoorClosed,
  AlertOctagon,
  Sparkles,
  CheckCircle2,
  Clock,
  Layers,
  Flame,
  Leaf,
} from 'lucide-react';

interface IndoorAirHubProps {
  aqData: AirQualityData;
  lang: Language;
  t: Translations;
}

export const IndoorAirHub: React.FC<IndoorAirHubProps> = ({ aqData, lang, t }) => {
  const [dimensions, setDimensions] = useState<RoomDimensions>({
    lengthFt: 14,
    widthFt: 12,
    heightFt: 10,
    targetAch: 4,
    purifierCadrCmh: 280,
  });

  const cadrResult = calculateRoomCadr(dimensions);
  const outdoorAqi = aqData.calculatedAqi.officialAqi ?? aqData.calculatedAqi.indicativeIndex ?? aqData.calculatedAqi.aqi ?? aqData.calculatedAqi.provisionalAqi ?? 100;

  // Window opening decision based on live outdoor AQI
  const getWindowAdvice = () => {
    if (outdoorAqi <= 100) {
      return {
        allowed: true,
        status: 'Safe for Natural Ventilation',
        badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        icon: DoorOpen,
        recommendation:
          'Open opposing windows for 20 to 30 minutes to create a fresh cross-breeze. Outdoor air is clean enough to flush indoor carbon dioxide and stale moisture.',
        bestHours: 'Anytime between 09:00 AM and 05:00 PM.',
      };
    } else if (outdoorAqi <= 200) {
      return {
        allowed: true,
        status: 'Limited / Cautionary Ventilation',
        badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
        icon: DoorOpen,
        recommendation:
          'Limit window opening to a single 15-minute window strictly between 12:30 PM and 03:00 PM when solar heating mixes atmospheric layers. Reseal immediately and run filtration.',
        bestHours: '12:30 PM to 03:00 PM only. Avoid morning and evening rush hours.',
      };
    } else {
      return {
        allowed: false,
        status: 'Keep All Windows Sealed',
        badgeColor: 'bg-red-100 text-red-800 border-red-300',
        icon: DoorClosed,
        recommendation:
          'Outdoor air is hazardous. Opening windows will flood your home with toxic particulates within 8 minutes. Keep windows tightly latched and rely on mechanical indoor filtration.',
        bestHours: 'Do not ventilate with outdoor air until ambient AQI drops below 150.',
      };
    }
  };

  const windowAdvice = getWindowAdvice();
  const WindowIcon = windowAdvice.icon;

  return (
    <div className="space-y-6">
      {/* Section 1: CADR Room Calculator */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-emerald-600" />
              {t.indoor.roomCalculator}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Deterministic room volume and clean air delivery rate (CADR) requirements.
            </p>
          </div>
          <span className="text-xs bg-slate-50 border border-slate-200 px-3 py-1 rounded-md text-slate-600 self-start sm:self-auto font-medium">
            ANSI / AHAM AC-1 Formula
          </span>
        </div>

        {/* Inputs */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.indoor.roomLength}
            </label>
            <input
              type="number"
              min="5"
              max="50"
              value={dimensions.lengthFt}
              onChange={(e) =>
                setDimensions({ ...dimensions, lengthFt: parseFloat(e.target.value) || 0 })
              }
              className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.indoor.roomWidth}
            </label>
            <input
              type="number"
              min="5"
              max="50"
              value={dimensions.widthFt}
              onChange={(e) =>
                setDimensions({ ...dimensions, widthFt: parseFloat(e.target.value) || 0 })
              }
              className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.indoor.ceilingHeight}
            </label>
            <input
              type="number"
              min="7"
              max="20"
              value={dimensions.heightFt}
              onChange={(e) =>
                setDimensions({ ...dimensions, heightFt: parseFloat(e.target.value) || 0 })
              }
              className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.indoor.targetAch}
            </label>
            <select
              value={dimensions.targetAch}
              onChange={(e) =>
                setDimensions({ ...dimensions, targetAch: parseInt(e.target.value) || 4 })
              }
              className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="3">3 ACH (Normal air / bedroom)</option>
              <option value="4">4 ACH (Recommended standard)</option>
              <option value="5">5 ACH (Severe winter smog)</option>
              <option value="6">6 ACH (Asthma / vulnerable care)</option>
            </select>
          </div>
        </div>

        {/* Optional Purifier Capacity Test */}
        <div className="mt-4 p-3 bg-slate-50 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Fan className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold text-slate-800">
              Test Existing / Prospective Air Purifier CADR:
            </span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="e.g. 280"
              value={dimensions.purifierCadrCmh ?? ''}
              onChange={(e) =>
                setDimensions({
                  ...dimensions,
                  purifierCadrCmh: e.target.value ? parseFloat(e.target.value) : undefined,
                })
              }
              className="w-28 text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <span className="text-slate-500 font-medium">m³/h CADR</span>
          </div>
        </div>

        {/* Calculated Results Grid */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500 font-medium">Room Volume</div>
            <div className="text-xl font-bold text-slate-900 mt-1">
              {cadrResult.volumeCuM} <span className="text-xs font-normal text-slate-500">m³</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {cadrResult.floorAreaSqFt} sq ft • {cadrResult.volumeCuFt} cu ft
            </div>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200">
            <div className="text-xs text-emerald-800 font-bold">{t.indoor.requiredCadr}</div>
            <div className="text-xl font-bold text-emerald-950 mt-1">
              {cadrResult.requiredCadrCmh}{' '}
              <span className="text-xs font-normal text-emerald-700">m³/h</span>
            </div>
            <div className="text-[11px] text-emerald-700 mt-0.5">
              Equivalent to ~{cadrResult.requiredCadrCfm} CFM
            </div>
          </div>

          <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-200">
            <div className="text-xs text-blue-800 font-bold">
              {t.indoor.estimatedCleaningTime}
            </div>
            <div className="text-xl font-bold text-blue-950 mt-1 flex items-baseline gap-1">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>{cadrResult.estCleanDownMinutes} mins</span>
            </div>
            <div className="text-[11px] text-blue-700 mt-0.5">
              For 80% indoor PM2.5 drawdown
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500 font-medium">Purifier Capacity Status</div>
            <div className="text-sm font-bold text-slate-900 mt-1">
              {cadrResult.isPurifierAdequate === undefined ? (
                <span className="text-slate-500">Specify CADR above</span>
              ) : cadrResult.isPurifierAdequate ? (
                <span className="text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Fully Adequate
                </span>
              ) : (
                <span className="text-amber-700 flex items-center gap-1">
                  <AlertOctagon className="w-4 h-4" /> Underpowered
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {cadrResult.achievedAch !== undefined
                ? `Delivers ${cadrResult.achievedAch} ACH`
                : 'Enter model CADR'}
            </div>
          </div>
        </div>

        {/* Assessment Statement & Assumptions */}
        <div className="mt-4 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 leading-relaxed">
          <p className="font-semibold text-slate-900 mb-1">{cadrResult.suitabilityAssessment}</p>
          <div className="text-[11px] text-slate-500 space-y-0.5">
            {cadrResult.assumptions.map((a, i) => (
              <div key={i}>• {a}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 2: Smart Window Opening Guidance */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <WindowIcon className="w-5 h-5 text-emerald-600" />
              {t.indoor.windowGuidance}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Real-time ventilation decisions grounded in current outdoor telemetry ({outdoorAqi} -{' '}
              {aqData.calculatedAqi.officialCategory || aqData.calculatedAqi.indicativeCategory || aqData.calculatedAqi.category || aqData.calculatedAqi.provisionalCategory || 'Moderate'}).
            </p>
          </div>
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full border ${windowAdvice.badgeColor}`}
          >
            {windowAdvice.status}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs font-bold text-slate-900 mb-1">Recommended Protocol</div>
            <p className="text-xs leading-relaxed text-slate-700">
              {windowAdvice.recommendation}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs font-bold text-slate-900 mb-1">Optimal Timing Window</div>
            <p className="text-xs leading-relaxed text-slate-700">{windowAdvice.bestHours}</p>
            <div className="mt-2 text-[11px] text-slate-500">
              *Never open windows during early morning (05:00–09:00 AM) or evening rush hours (06:00–09:00 PM) when ground-level thermal inversion is peak.
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Evidence-Based IAQ Interventions & Myth-Busting */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="pb-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-600" />
            {t.indoor.practicalHacks}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Scientifically validated source reductions and affordable air interventions for Indian homes.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Hack 1: Agarbatti & Mosquito Coils */}
          <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40">
            <div className="flex items-center gap-2 font-bold text-amber-900 mb-1.5">
              <Flame className="w-4 h-4 text-amber-600" />
              Source Reduction: Incense & Mosquito Coils
            </div>
            <p className="text-slate-700 leading-relaxed">
              In particulate mass terms, burning a single mosquito coil or fragrant agarbatti emits fine particulate matter (PM2.5) mass comparable to 75–100 burning cigarettes (Liu et al., 2003). While particulate mass emission does not equal the identical chemical or carcinogenic damage of tobacco smoke, it represents severe, hazardous fine particulate inhalation in closed rooms. Substitute burning coils with electric liquid vaporizers or mechanical window netting. For prayer rituals, switch to electric LED diyas or burn dhoop only outdoors.
            </p>
          </div>

          {/* Hack 2: NASA Plant Myth Busted */}
          <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40">
            <div className="flex items-center gap-2 font-bold text-blue-900 mb-1.5">
              <Leaf className="w-4 h-4 text-blue-600" />
              Scientific Fact: Indoor Plants vs PM2.5
            </div>
            <p className="text-slate-700 leading-relaxed">
              <strong>Plants do NOT filter fine particulate matter (PM2.5).</strong> While the 1989 NASA study (Wolverton et al.) examined VOC reduction in sealed 0.5 m³ Plexiglas chambers over 72 hours, real-world atmospheric reviews (Cummings & Waring, 2020) prove natural building air exchange dilutes pollutants hundreds of times faster than potted plants. Plants provide psychological wellness, but have zero measurable impact on particulate PM2.5.
            </p>
          </div>

          {/* Hack 3: Kitchen Tadka & Exhaust */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
            <div className="flex items-center gap-2 font-bold text-slate-900 mb-1.5">
              <Layers className="w-4 h-4 text-emerald-600" />
              Kitchen Exhaust Discipline During Tadka
            </div>
            <p className="text-slate-700 leading-relaxed">
              Indian frying and spice tempering (tadka) generates ultrafine organic aerosol plumes exceeding 800 µg/m³. Always switch on kitchen exhaust fans or chimneys <strong>2 minutes prior</strong> to heating oil to establish negative directional airflow, and keep the kitchen door closed to prevent smoke migration into living areas.
            </p>
          </div>

          {/* Hack 4: DIY Affordable Box Fan Filter */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
            <div className="flex items-center gap-2 font-bold text-slate-900 mb-1.5">
              <Fan className="w-4 h-4 text-emerald-600" />
              Affordable DIY Air Cleaner (Corsi-Rosenthal)
            </div>
            <p className="text-slate-700 leading-relaxed">
              If commercial purifiers are cost-prohibitive, taping a MERV 13 (or True HEPA replacement) furnace filter to the intake side of a standard box fan provides over <strong>200 m³/h CADR</strong> at less than one-fourth the cost of brand-name purifiers. Thoroughly tested by atmospheric researchers worldwide.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
