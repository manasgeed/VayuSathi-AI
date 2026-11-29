// ============================================================
// src/lib/planner/unavailablePlan.ts
// Cautious fallback planner when live coordinates or telemetry are missing
// ============================================================

import { AirQualityData } from '../aqi/types';
import { HouseholdProfile } from '../store/household';
import { ActionPlanItem, DailyHouseholdPlan } from './types';

function buildUnavailableSlotItems(
  profile: HouseholdProfile,
  cautiousTrigger: string,
  reason: string
): { morning: ActionPlanItem[]; afternoon: ActionPlanItem[]; evening: ActionPlanItem[] } {
  const isExposedRider = profile.commuteMode === 'twoWheeler' || profile.commuteMode === 'walkCycle';
  return {
    morning: [
      {
        id: 'm-unavailable-caution',
        window: 'morning',
        category: profile.hasElderly || profile.hasChildren ? 'vulnerableCare' : 'ventilation',
        title: 'Unverified Morning Air — Exercise Smog Precaution',
        action:
          'Check visual haze, local AQI via the official CPCB Sameer app, and roadside odors before permitting morning walks or opening windows. Wear a fitted N95/FFP2 respirator along traffic corridors.',
        whySuggested:
          'When station or forecast telemetry is missing or insufficient, assuming clean outdoor air risks exposing sensitive lungs to unmonitored morning inversion pollution.',
        environmentalTrigger: cautiousTrigger,
        relevantMembers: `${profile.name} (${profile.memberCount} members)`,
        limitationNote: reason,
        urgency: 'moderate',
      },
    ],
    afternoon: [
      {
        id: 'a-unavailable-commute',
        window: 'afternoon',
        category: 'commute',
        title: `Cautious ${profile.commuteMode === 'twoWheeler' ? 'Two-Wheeler ' : ''}Commute Protection`,
        action: isExposedRider
          ? 'Carry and wear a tight-fitting N95/FFP2 mask near busy corridors until local AQI telemetry is confirmed.'
          : 'Keep vehicle AC on Internal Recirculation along congested roads until live readings confirm low particulate levels.',
        whySuggested:
          'Roadside exhaust and resuspended road dust elevate exposure near traffic corridors regardless of regional feed outages.',
        environmentalTrigger: cautiousTrigger,
        relevantMembers: 'Commuting household members',
        limitationNote: 'Retry live telemetry refresh before planning prolonged outdoor errands.',
        urgency: 'moderate',
      },
    ],
    evening: [
      {
        id: 'e-unavailable-indoor',
        window: 'evening',
        category: 'indoor',
        title: 'Control Indoor Combustion Sources Tonight',
        action:
          'Avoid indoor mosquito coils, incense (agarbatti), and dry sweeping. Use kitchen exhaust during frying and run HEPA filtration if hazy air is visible outside.',
        whySuggested:
          'Reducing indoor combustion emissions lowers household PM2.5 burden immediately even when outdoor monitoring telemetry is unavailable.',
        environmentalTrigger: cautiousTrigger,
        relevantMembers: 'All household residents',
        limitationNote: reason,
        urgency: 'moderate',
      },
    ],
  };
}

/**
 * Builds a cautious daily action plan when environmental telemetry is missing or insufficient.
 */
export function buildUnavailableDailyPlan(
  aqData: AirQualityData,
  profile: HouseholdProfile
): DailyHouseholdPlan {
  const reason = `${aqData.freshnessNote} ${aqData.calculatedAqi.criteriaExplanation}`.trim();
  const cautiousTrigger = `Environmental telemetry status: ${aqData.freshnessStatus}. ${aqData.freshnessNote}`;

  return {
    generatedAt: new Date().toISOString(),
    householdName: profile.name,
    locationName: aqData.locationName,
    cpcbAqi: null,
    cpcbCategory: 'Unavailable',
    isOfficialAqi: false,
    availabilityStatus: aqData.freshnessStatus,
    forecastBasis: 'unavailable-fallback',
    forecastBasisNote: `Environmental telemetry is currently unavailable (${aqData.freshnessStatus}). Recommendations avoid assuming safe outdoor conditions until live station or forecast data returns.`,
    items: buildUnavailableSlotItems(profile, cautiousTrigger, reason),
    overallAdvisory:
      'TELEMETRY UNAVAILABLE — CAUTIOUS PROTOCOL: Live AQI metrics could not be verified for this location. Do NOT assume outdoor air is clean; verify official CPCB Sameer data before vigorous outdoor exercise or prolonged ventilation.',
  };
}
