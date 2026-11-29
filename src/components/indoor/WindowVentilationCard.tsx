// ============================================================
// src/components/indoor/WindowVentilationCard.tsx
// Dynamic outdoor-AQI-grounded window ventilation timing advisory
// ============================================================

'use client';

import React, { memo } from 'react';
import { AirQualityData, CpcbCategory } from '@/lib/aqi/types';
import { Translations } from '@/lib/i18n';
import { AlertOctagon, DoorClosed, DoorOpen } from 'lucide-react';

interface WindowVentilationCardProps {
  aqData: AirQualityData;
  outdoorAqi: number | null;
  outdoorCategory: CpcbCategory | null;
  isAvailable: boolean;
  t: Translations;
}

function resolveWindowAdvice(
  aqData: AirQualityData,
  outdoorAqi: number | null,
  outdoorCategory: CpcbCategory | null,
  isAvailable: boolean
) {
  if (!isAvailable || outdoorAqi === null || outdoorCategory === null) {
    return {
      variant: 'unavailable' as const,
      status: 'Telemetry Unavailable — Exercise Caution',
      badgeColor: 'bg-slate-100 text-slate-800 border-slate-300',
      recommendation:
        'Outdoor air quality measurements could not be verified for this location. Do NOT assume outdoor air is clean. Keep windows closed if haze, smoke, or road dust is visible, and check official CPCB feeds before ventilating.',
      bestHours: 'Verify current readings on official CPCB Sameer app before opening windows.',
    };
  }
  if (aqData.freshnessStatus === 'stale') {
    return {
      variant: 'stale' as const,
      status: 'Stale Reading — Verify Before Opening',
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
      recommendation: `Latest recorded index is ${outdoorAqi} (${outdoorCategory}), but telemetry is stale. Inspect visible local haze and refresh data before leaving windows open for cross-ventilation.`,
      bestHours: 'Wait for a fresh reading or keep windows latched during morning/evening rush.',
    };
  }
  if (outdoorAqi <= 100) {
    return {
      variant: 'open' as const,
      status: 'Safe for Natural Ventilation',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      recommendation:
        'Open opposing windows for 20 to 30 minutes to create a fresh cross-breeze. Outdoor particulate load is within low-risk bounds to flush indoor CO2 and moisture.',
      bestHours: 'Anytime between 09:00 AM and 05:00 PM away from roadside traffic plumes.',
    };
  }
  if (outdoorAqi <= 200) {
    return {
      variant: 'caution' as const,
      status: 'Limited / Cautionary Ventilation',
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
      recommendation:
        'Limit window opening to a single 15-minute window around 12:30 PM to 03:00 PM when afternoon daytime mixing peaks. Close windows afterward and run indoor filtration if available.',
      bestHours: '12:30 PM to 03:00 PM only. Avoid morning and evening traffic/inversion hours.',
    };
  }
  return {
    variant: 'closed' as const,
    status: 'Keep All Windows Sealed',
    badgeColor: 'bg-red-100 text-red-800 border-red-300',
    recommendation:
      'Outdoor air is severely polluted. Open windows allow fine particulates to infiltrate rapidly indoors. Keep windows tightly latched and rely on mechanical indoor filtration.',
    bestHours: 'Do not ventilate continuously with outdoor air while elevated smog persists.',
  };
}

/**
 * Displays live-telemetry-grounded window opening recommendations and safe hours.
 */
export const WindowVentilationCard: React.FC<WindowVentilationCardProps> = memo(
  function WindowVentilationCard({ aqData, outdoorAqi, outdoorCategory, isAvailable, t }) {
    const windowAdvice = resolveWindowAdvice(aqData, outdoorAqi, outdoorCategory, isAvailable);

    return (
      <section aria-label="Smart Window Guidance" className="atmo-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E8F1F5] gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-[#071B2B] text-[#14D4BD] shrink-0 mt-0.5">
              {windowAdvice.variant === 'open' || windowAdvice.variant === 'caution' ? (
                <DoorOpen className="w-5 h-5" />
              ) : windowAdvice.variant === 'closed' ? (
                <DoorClosed className="w-5 h-5" />
              ) : (
                <AlertOctagon className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="text-base font-bold text-[#071B2B]">{t.indoor.windowGuidance}</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {outdoorAqi !== null && outdoorCategory !== null
                  ? `Ventilation decisions grounded in current outdoor telemetry (${outdoorAqi} — ${outdoorCategory}).`
                  : `Outdoor telemetry currently unavailable (${aqData.freshnessStatus}); displaying precautionary guidance.`}
              </p>
            </div>
          </div>
          <span
            className={`self-start sm:self-auto text-xs font-bold px-3 py-1 rounded-full border shrink-0 ${windowAdvice.badgeColor}`}
          >
            {windowAdvice.status}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#F6FAFC] border border-[#DCE8EE]">
            <div className="text-xs font-extrabold text-[#071B2B] mb-1.5">Recommended Protocol</div>
            <p className="text-xs leading-relaxed text-slate-700">{windowAdvice.recommendation}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#F6FAFC] border border-[#DCE8EE]">
            <div className="text-xs font-extrabold text-[#071B2B] mb-1.5">Optimal Timing Window</div>
            <p className="text-xs leading-relaxed text-slate-700">{windowAdvice.bestHours}</p>
            <div className="mt-2 text-[11px] text-slate-500">
              *Never open windows during early morning (05:00–09:00 AM) or evening rush hours (06:00–09:00 PM) when ground-level thermal inversion is peak.
            </div>
          </div>
        </div>
      </section>
    );
  }
);
