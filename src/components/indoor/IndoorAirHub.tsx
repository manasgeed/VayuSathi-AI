'use client';

import React, { useState } from 'react';
import { calculateRoomCadr, RoomDimensions } from '@/lib/calculators/cadr';
import { AirQualityData } from '@/lib/aqi/types';
import { extractSafeAqiMetric } from '@/lib/aqi/cpcb';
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

export const IndoorAirHub: React.FC<IndoorAirHubProps> = ({ aqData, lang: _lang, t }) => {
  const [dimensions, setDimensions] = useState<RoomDimensions>({
    lengthFt: 14,
    widthFt: 12,
    heightFt: 10,
    targetAch: 4,
    purifierCadrCmh: 280,
  });

  const cadrResult = calculateRoomCadr(dimensions);
  const safeMetric = extractSafeAqiMetric(aqData);
  const outdoorAqi = safeMetric.aqi;
  const outdoorCategory = safeMetric.category;

  // Window opening decision based on verified outdoor telemetry (never fake 100/Good defaults)
  const getWindowAdvice = () => {
    if (!safeMetric.isAvailable || outdoorAqi === null || outdoorCategory === null) {
      return {
        allowed: false,
        status: 'Telemetry Unavailable — Exercise Caution',
        badgeColor: 'bg-slate-100 text-slate-800 border-slate-300',
        icon: AlertOctagon,
        recommendation:
          'Outdoor air quality measurements could not be verified for this location. Do NOT assume outdoor air is clean. Keep windows closed if haze, smoke, or road dust is visible, and check official CPCB feeds before ventilating.',
        bestHours: 'Verify current readings on official CPCB Sameer app before opening windows.',
      };
    }

    if (aqData.freshnessStatus === 'stale') {
      return {
        allowed: false,
        status: 'Stale Reading — Verify Before Opening',
        badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
        icon: AlertOctagon,
        recommendation:
          `Latest recorded index is ${outdoorAqi} (${outdoorCategory}), but telemetry is stale. Inspect visible local haze and refresh data before leaving windows open for cross-ventilation.`,
        bestHours: 'Wait for a fresh reading or keep windows latched during morning/evening rush.',
      };
    }

    if (outdoorAqi <= 100) {
      return {
        allowed: true,
        status: 'Safe for Natural Ventilation',
        badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        icon: DoorOpen,
        recommendation:
          'Open opposing windows for 20 to 30 minutes to create a fresh cross-breeze. Outdoor particulate load is within low-risk bounds to flush indoor CO2 and moisture.',
        bestHours: 'Anytime between 09:00 AM and 05:00 PM away from roadside traffic plumes.',
      };
    } else if (outdoorAqi <= 200) {
      return {
        allowed: true,
        status: 'Limited / Cautionary Ventilation',
        badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
        icon: DoorOpen,
        recommendation:
          'Limit window opening to a single 15-minute window around 12:30 PM to 03:00 PM when afternoon daytime mixing peaks. Close windows afterward and run indoor filtration if available.',
        bestHours: '12:30 PM to 03:00 PM only. Avoid morning and evening traffic/inversion hours.',
      };
    } else {
      return {
        allowed: false,
        status: 'Keep All Windows Sealed',
        badgeColor: 'bg-red-100 text-red-800 border-red-300',
        icon: DoorClosed,
        recommendation:
          'Outdoor air is severely polluted. Open windows allow fine particulates to infiltrate rapidly indoors. Keep windows tightly latched and rely on mechanical indoor filtration.',
        bestHours: 'Do not ventilate continuously with outdoor air while elevated smog persists.',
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
              {outdoorAqi !== null && outdoorCategory !== null
                ? `Ventilation decisions grounded in current outdoor telemetry (${outdoorAqi} — ${outdoorCategory}).`
                : `Outdoor telemetry currently unavailable (${aqData.freshnessStatus}); displaying precautionary guidance.`}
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
              In controlled chamber tests (Liu et al., 2003), burning smoldering mosquito coils emitted fine particulate (PM2.5) mass equivalent to dozens of burning cigarettes on a mass-output basis. Particulate mass equivalence does not imply identical chemical carcinogenesis to tobacco smoke, yet indoor burning still creates heavy PM2.5 buildup in unventilated rooms. Substitute burning coils with electric vaporizers or window mesh, and burn dhoop or incense only outdoors.
            </p>
          </div>

          {/* Hack 2: NASA Plant Myth Busted */}
          <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40">
            <div className="flex items-center gap-2 font-bold text-blue-900 mb-1.5">
              <Leaf className="w-4 h-4 text-blue-600" />
              Scientific Fact: Indoor Plants vs PM2.5
            </div>
            <p className="text-slate-700 leading-relaxed">
              <strong>Plants do NOT filter fine particulate matter (PM2.5).</strong> While the 1989 NASA study (Wolverton et al.) examined VOC reduction in sealed chambers, atmospheric engineering reviews (Cummings & Waring, 2020) show standard home air exchange dilutes gases orders of magnitude faster than potted houseplants. Plants remain great decor, not mechanical air cleaners.
            </p>
          </div>

          {/* Hack 3: Kitchen Tadka & Exhaust */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
            <div className="flex items-center gap-2 font-bold text-slate-900 mb-1.5">
              <Layers className="w-4 h-4 text-emerald-600" />
              Kitchen Exhaust Discipline During Tadka
            </div>
            <p className="text-slate-700 leading-relaxed">
              High-heat Indian frying and spice tempering (tadka) generates intense, short-duration ultrafine cooking aerosol plumes indoors. Turn on kitchen exhaust fans or chimneys shortly before heating oil to establish directional extraction, and keep the kitchen door closed to limit smoke drift into living rooms.
            </p>
          </div>

          {/* Hack 4: DIY Affordable Box Fan Filter */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
            <div className="flex items-center gap-2 font-bold text-slate-900 mb-1.5">
              <Fan className="w-4 h-4 text-emerald-600" />
              Affordable DIY Air Cleaner (Corsi-Rosenthal Style)
            </div>
            <p className="text-slate-700 leading-relaxed">
              When commercial purifiers exceed household budgets, securely taping MERV-13 pleated furnace filters to an intake box fan (Corsi-Rosenthal style) creates an affordable mechanical particulate cleaner. Delivered CADR varies substantially with fan airflow rate, filter pressure drop, and airtight perimeter sealing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
