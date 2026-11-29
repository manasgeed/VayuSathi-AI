// ============================================================
// src/lib/planner/morningAfternoonSlots.ts
// Generates Morning (05:00 - 11:59) slots and re-exports Afternoon builder
// ============================================================

import { AirQualityData } from '../aqi/types';
import { HouseholdProfile } from '../store/household';
import { ActionPlanItem } from './types';
import { WindowEnvironmentalState } from './windowState';

export { buildAfternoonItems } from './afternoonSlots';

function buildElderlyWalkItem(
  profile: HouseholdProfile,
  morningEnv: WindowEnvironmentalState,
  prominent: string,
  freshnessNote: string
): ActionPlanItem {
  if (morningEnv.aqi >= 150) {
    return {
      id: 'm-elderly-walk',
      window: 'morning',
      category: 'vulnerableCare',
      title: 'Postpone or Relocate Elderly Morning Walk',
      action:
        'Shift walking indoors or wait until late morning/early afternoon after sunlight weakens the ground-level thermal inversion.',
      whySuggested:
        'Cool early-morning air traps cold, stagnant particulates near breathing height, increasing airway irritation and cardiovascular stress during exertion.',
      environmentalTrigger: `${morningEnv.triggerLabel} Prominent pollutant: ${prominent}.`,
      relevantMembers: `Elderly family members (${profile.elderlyDetails?.count ?? 1} member(s))`,
      limitationNote: `Even parks can experience elevated particulate accumulation during winter morning inversions.${freshnessNote}`,
      urgency: morningEnv.aqi >= 250 ? 'critical' : 'high',
    };
  }
  return {
    id: 'm-elderly-walk-ok',
    window: 'morning',
    category: 'outdoor',
    title: 'Elderly Morning Walk Permitted with Low Exertion',
    action: 'Light walking is reasonable in open green parks away from main roads; monitor for cough or breathlessness.',
    whySuggested: 'Current or modeled morning particulate levels sit below elevated elderly caution thresholds, supporting gentle mobility.',
    environmentalTrigger: morningEnv.triggerLabel,
    relevantMembers: `Elderly family members (${profile.elderlyDetails?.count ?? 1} member(s))`,
    limitationNote: `Avoid walking beside dense morning diesel traffic.${freshnessNote}`,
    urgency: 'low',
  };
}

function buildSchoolCommuteItem(
  profile: HouseholdProfile,
  morningEnv: WindowEnvironmentalState,
  freshnessNote: string
): ActionPlanItem {
  if (morningEnv.aqi >= 200) {
    return {
      id: 'm-school-mask',
      window: 'morning',
      category: 'vulnerableCare',
      title: 'Fit-Tested N95 / FFP2 Masks for School Commute',
      action:
        'Use a snug, well-fitted pediatric N95/FFP2 respirator from doorstep to school entry, and keep school bus/cab windows closed along arterial roads.',
      whySuggested:
        'Children breathe more air per kilogram of body weight than adults, and narrower developing airways are more sensitive to fine particulate irritation.',
      environmentalTrigger: morningEnv.triggerLabel,
      relevantMembers: `School-going children (${profile.childrenDetails?.count ?? 1} child/children)`,
      limitationNote: 'Cloth and loose surgical masks allow edge leakage for fine PM2.5; fit-tested N95/FFP2 masks offer higher filtration.',
      urgency: 'critical',
    };
  }
  return {
    id: 'm-school-normal',
    window: 'morning',
    category: 'commute',
    title: 'Standard School Commute with Traffic Precaution',
    action: 'Regular school commute is reasonable; keep vehicle windows partially closed along dusty or heavy-diesel arterial intersections.',
    whySuggested: 'Morning particulate estimate is below high-alert Poor thresholds, though sensitive children should still minimize roadside idling exposure.',
    environmentalTrigger: morningEnv.triggerLabel,
    relevantMembers: 'School children',
    limitationNote: `Idling buses and localized construction dust at school gates can create short spikes.${freshnessNote}`,
    urgency: 'low',
  };
}

function buildMorningVentilationItem(
  aqData: AirQualityData,
  morningEnv: WindowEnvironmentalState,
  freshnessNote: string
): ActionPlanItem {
  if (morningEnv.aqi >= 200 || aqData.freshnessStatus === 'stale') {
    return {
      id: 'm-vent-closed',
      window: 'morning',
      category: 'ventilation',
      title: 'Keep Windows Sealed During Morning Inversion',
      action: 'Keep exterior windows and balcony doors closed through the morning rush. Run recirculating indoor HEPA filtration if available.',
      whySuggested: 'Morning boundary-layer stagnation keeps particulate concentrations elevated outdoors; open windows allow ambient haze to enter indoor rooms.',
      environmentalTrigger: morningEnv.triggerLabel,
      relevantMembers: 'All household members',
      limitationNote: `If rooms feel stuffy, perform only a brief 5–10 minute cross-draft on sides facing away from traffic.${freshnessNote}`,
      urgency: 'high',
    };
  }
  return {
    id: 'm-vent-open',
    window: 'morning',
    category: 'ventilation',
    title: 'Short Morning Cross-Ventilation (15–20 Mins)',
    action: 'Open opposing windows briefly for 15–20 minutes away from busy roads to dilute indoor CO2, cooking fumes, and moisture.',
    whySuggested: 'Brief cross-ventilation clears indoor CO2 when ambient particulate estimates are within Good or Satisfactory/low-Moderate limits.',
    environmentalTrigger: morningEnv.triggerLabel,
    relevantMembers: 'Whole household',
    limitationNote: `Close windows immediately if neighborhood waste burning or road dust appears.${freshnessNote}`,
    urgency: 'low',
  };
}

/**
 * Generates Morning (05:00 - 11:59) household action recommendations.
 */
export function buildMorningItems(
  aqData: AirQualityData,
  profile: HouseholdProfile,
  morningEnv: WindowEnvironmentalState,
  prominent: string,
  freshnessNote: string
): ActionPlanItem[] {
  const items: ActionPlanItem[] = [];
  if (profile.hasElderly && profile.elderlyDetails?.takesMorningWalk) {
    items.push(buildElderlyWalkItem(profile, morningEnv, prominent, freshnessNote));
  }
  if (profile.hasChildren && profile.childrenDetails?.hasSchoolCommute) {
    items.push(buildSchoolCommuteItem(profile, morningEnv, freshnessNote));
  }
  items.push(buildMorningVentilationItem(aqData, morningEnv, freshnessNote));
  return items;
}
