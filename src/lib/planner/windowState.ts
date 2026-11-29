// ============================================================
// src/lib/planner/windowState.ts
// Derives diurnal environmental baselines from CAMS forecast and telemetry
// ============================================================

import { AirQualityData, CpcbCategory } from '../aqi/types';
import { calculateSubIndex, getCategoryFromAqi } from '../aqi/cpcb';
import { WindowKey } from './types';

export interface WindowEnvironmentalState {
  aqi: number;
  category: CpcbCategory;
  pm25: number | null;
  isForecastDerived: boolean;
  triggerLabel: string;
}

function getIstHourFromIso(timeIso: string): number | null {
  const date = new Date(timeIso);
  if (isNaN(date.getTime())) return null;
  const formatted = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    hour12: false,
  }).format(date);
  const parsed = parseInt(formatted, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

function isHourInWindow(hour: number, window: WindowKey): boolean {
  if (window === 'morning') return hour >= 5 && hour <= 11;
  if (window === 'afternoon') return hour >= 12 && hour <= 16;
  return hour >= 17 || hour <= 4;
}

/**
 * Resolves AQI and PM2.5 state for a diurnal window from CAMS hourly forecast or baseline snapshot.
 */
export function resolveWindowState(
  window: WindowKey,
  aqData: AirQualityData,
  fallbackAqi: number,
  fallbackCategory: CpcbCategory,
  fallbackPm25: number | null
): WindowEnvironmentalState {
  const points = aqData.hourlyForecast?.points ?? [];
  const matching = points.filter((p) => {
    const hr = getIstHourFromIso(p.timeIso);
    return hr !== null && isHourInWindow(hr, window);
  });

  if (matching.length > 0) {
    const peakPm25 = Math.max(...matching.map((p) => p.pm25));
    const sub = calculateSubIndex('pm25', peakPm25);
    if (sub) {
      return {
        aqi: sub.subIndex,
        category: getCategoryFromAqi(sub.subIndex),
        pm25: Math.round(peakPm25 * 10) / 10,
        isForecastDerived: true,
        triggerLabel: `Modeled CAMS Global ${window} peak PM2.5 ~${Math.round(peakPm25)} µg/m³ (Indicative Sub-Index ~${sub.subIndex}, ${sub.category}; ~45 km grid).`,
      };
    }
  }

  const basisLabel = aqData.calculatedAqi.isOfficialRegulatory
    ? `Official CPCB NAQI ${fallbackAqi}`
    : `Indicative CPCB Estimate ${fallbackAqi}`;

  return {
    aqi: fallbackAqi,
    category: fallbackCategory,
    pm25: fallbackPm25,
    isForecastDerived: false,
    triggerLabel: `Single-snapshot baseline (${basisLabel}, ${fallbackCategory}${fallbackPm25 !== null ? `, PM2.5 ${fallbackPm25} µg/m³` : ''}); hourly forecast unavailable, applying general Indian urban diurnal guidance.`,
  };
}
