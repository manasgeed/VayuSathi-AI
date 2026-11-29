// ============================================================
// src/lib/planner/eveningSlots.ts
// Evening & overnight household air quality recommendations
// ============================================================

import { HouseholdProfile } from '../store/household';
import { ActionPlanItem } from './types';
import { WindowEnvironmentalState } from './windowState';

function buildEveningSportsItem(
  childCount: number,
  eveningEnv: WindowEnvironmentalState
): ActionPlanItem {
  if (eveningEnv.aqi >= 200) {
    return {
      id: 'e-children-sports-cancel',
      window: 'evening',
      category: 'outdoor',
      title: 'Cancel Outdoor Sports: Switch to Indoor Activities',
      action: 'Avoid vigorous outdoor running, football, or cricket this evening. Shift to indoor stretching, yoga, or enclosed hall activities.',
      whySuggested: 'Vigorous aerobic exercise increases minute ventilation and induces mouth breathing, bypassing nasal filtration and raising deep-airway particulate intake.',
      environmentalTrigger: eveningEnv.triggerLabel,
      relevantMembers: `School children (${childCount} child/children)`,
      limitationNote: 'Evening cooling traps rush-hour emissions close to the ground even when skies look clearer just before sunset.',
      urgency: 'critical',
    };
  }
  return {
    id: 'e-children-sports-ok',
    window: 'evening',
    category: 'outdoor',
    title: 'Moderate Play Before Evening Congestion',
    action: 'Moderate outdoor play is acceptable in open parks; wrap up sessions before peak evening traffic and dusk boundary cooling.',
    whySuggested: 'Current or modeled evening particulate risk sits below Poor thresholds, though evening dispersion tightens rapidly after sunset.',
    environmentalTrigger: eveningEnv.triggerLabel,
    relevantMembers: 'Children',
    limitationNote: 'Stop activity immediately if coughing, wheezing, or visible local smoke occurs.',
    urgency: 'low',
  };
}

function buildBedroomSleepItem(
  profile: HouseholdProfile,
  eveningEnv: WindowEnvironmentalState
): ActionPlanItem {
  if (profile.homeCharacteristics.hasAirPurifier) {
    return {
      id: 'e-bedroom-purifier-on',
      window: 'evening',
      category: 'indoor',
      title: 'Pre-Filter Sleeping Room Before Bedtime',
      action: 'Close bedroom doors and exterior windows 30–45 minutes before sleep and run your HEPA purifier on High, then step down to quiet Sleep mode overnight.',
      whySuggested: 'Reducing suspended PM2.5 in enclosed sleeping spaces cuts cumulative overnight inhalation across 7–8 hours of rest.',
      environmentalTrigger: `${eveningEnv.triggerLabel} Purifier CADR: ${profile.homeCharacteristics.purifierCadrCmh ?? 250} m³/h.`,
      relevantMembers: 'All sleeping family members',
      limitationNote: 'Keep bedroom doors latched so unfiltered hallway air does not dilute clean room air.',
      urgency: eveningEnv.aqi >= 200 ? 'high' : 'moderate',
    };
  }
  return {
    id: 'e-bedroom-no-purifier',
    window: 'evening',
    category: 'indoor',
    title: 'Low-Cost Bedroom Sealing & Damp Mopping',
    action: 'Wipe hard floors and window sills with a damp microfiber cloth rather than dry sweeping, and block large under-door gaps with a rolled towel on polluted nights.',
    whySuggested: 'Damp mopping removes settled coarse dust without re-suspending particles into breathing air, and draft blocking curbs corridor infiltration.',
    environmentalTrigger: `${eveningEnv.triggerLabel} Household has no dedicated HEPA purifier.`,
    relevantMembers: 'All family members',
    limitationNote: 'Mopping removes settled dust but cannot filter airborne PM2.5; eliminate indoor incense/coils and consider a DIY MERV-13 fan cleaner if needed.',
    urgency: 'moderate',
  };
}

/**
 * Generates Evening (17:00 - 04:59) sports and indoor sleeping-room recommendations.
 */
export function buildEveningItems(
  profile: HouseholdProfile,
  eveningEnv: WindowEnvironmentalState
): ActionPlanItem[] {
  const items: ActionPlanItem[] = [];
  if (profile.hasChildren && profile.childrenDetails?.playsOutdoorSports) {
    items.push(buildEveningSportsItem(profile.childrenDetails.count, eveningEnv));
  }
  items.push(buildBedroomSleepItem(profile, eveningEnv));
  return items;
}
