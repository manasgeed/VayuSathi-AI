// ============================================================
// src/lib/planner/generator.ts
// Daily household action planner orchestrator separating unavailable states
// ============================================================

import { AirQualityData } from '../aqi/types';
import { extractSafeAqiMetric } from '../aqi/cpcb';
import { HouseholdProfile } from '../store/household';
import { DailyHouseholdPlan } from './types';
import { resolveWindowState } from './windowState';
import { buildUnavailableDailyPlan } from './unavailablePlan';
import { buildAfternoonItems, buildMorningItems } from './morningAfternoonSlots';
import { buildEveningItems } from './eveningSlots';

/**
 * Generates personalized diurnal (Morning, Afternoon, Evening) household recommendations
 * grounded in live station/CAMS telemetry and explicit unavailability handling.
 */
export function generateDailyActionPlan(
  aqData: AirQualityData,
  profile: HouseholdProfile
): DailyHouseholdPlan {
  const safeMetric = extractSafeAqiMetric(aqData);
  const prominent = aqData.calculatedAqi.prominentPollutant?.name ?? 'Particulate Matter';

  if (!safeMetric.isAvailable || safeMetric.aqi === null || safeMetric.category === null) {
    return buildUnavailableDailyPlan(aqData, profile);
  }

  const baseAqi = safeMetric.aqi;
  const baseCategory = safeMetric.category;
  const basePm25 = safeMetric.pm25;

  const morningEnv = resolveWindowState('morning', aqData, baseAqi, baseCategory, basePm25);
  const afternoonEnv = resolveWindowState('afternoon', aqData, baseAqi, baseCategory, basePm25);
  const eveningEnv = resolveWindowState('evening', aqData, baseAqi, baseCategory, basePm25);

  const hasHourlyForecast =
    morningEnv.isForecastDerived || afternoonEnv.isForecastDerived || eveningEnv.isForecastDerived;

  const freshnessNote =
    aqData.freshnessStatus === 'delayed' || aqData.freshnessStatus === 'stale'
      ? ` Freshness alert: ${aqData.freshnessNote}`
      : '';

  const forecastBasisNote = hasHourlyForecast
    ? `Morning, afternoon, and evening guidance uses Copernicus CAMS Global (~45 km grid) 3-hourly PM2.5 trajectory alongside current ${safeMetric.isOfficial ? 'Official CPCB' : 'indicative'} telemetry.${freshnessNote}`
    : `Single-snapshot telemetry only (hourly forecast unavailable). Diurnal windows pair the single snapshot (${baseAqi}, ${baseCategory}) with general Indian winter smog timing patterns rather than verified hour-by-hour predictions.${freshnessNote}`;

  const peakWindowAqi = Math.max(morningEnv.aqi, afternoonEnv.aqi, eveningEnv.aqi);
  const overallAdvisory =
    peakWindowAqi >= 300
      ? 'CRITICAL SMOG PROTOCOL: High pollution risk indicated. Minimize non-essential outdoor exertion, seal exterior windows, use fitted N95/FFP2 masks outdoors, and filter sleeping rooms.'
      : peakWindowAqi >= 200
      ? 'POOR AIR QUALITY PROTOCOL: Elevated particulate burden indicated. Restrict vigorous outdoor exercise for children and elderly members; limit window opening to brief clear midday intervals if haze lifts.'
      : peakWindowAqi >= 100
      ? 'MODERATE ENVIRONMENTAL ADVISORY: Generally tolerable for healthy adults; children, seniors, and sensitive residents should avoid prolonged exertion near traffic.'
      : 'LOW-RISK ENVIRONMENTAL WINDOW: Current or modeled indicators are within Good/Satisfactory bounds; keep checking freshness timestamps and avoid roadside plumes.';

  return {
    generatedAt: new Date().toISOString(),
    householdName: profile.name,
    locationName: aqData.locationName,
    cpcbAqi: safeMetric.aqi,
    cpcbCategory: safeMetric.category,
    isOfficialAqi: safeMetric.isOfficial,
    availabilityStatus: aqData.freshnessStatus,
    forecastBasis: hasHourlyForecast ? 'cams-hourly-forecast' : 'general-schedule-guidance',
    forecastBasisNote,
    items: {
      morning: buildMorningItems(aqData, profile, morningEnv, prominent, freshnessNote),
      afternoon: buildAfternoonItems(profile, afternoonEnv),
      evening: buildEveningItems(profile, eveningEnv),
    },
    overallAdvisory,
  };
}
