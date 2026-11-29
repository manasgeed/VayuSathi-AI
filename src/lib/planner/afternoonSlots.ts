// ============================================================
// src/lib/planner/afternoonSlots.ts
// Generates Afternoon (12:00 - 16:59) commute and respiratory action items
// ============================================================

import { HouseholdProfile } from '../store/household';
import { ActionPlanItem } from './types';
import { WindowEnvironmentalState } from './windowState';

function buildCommuteProtectionItem(
  profile: HouseholdProfile,
  afternoonEnv: WindowEnvironmentalState
): ActionPlanItem {
  if (profile.commuteMode === 'twoWheeler') {
    return {
      id: 'a-twowheeler-gear',
      window: 'afternoon',
      category: 'commute',
      title: 'Two-Wheeler Commute: Protective Protocol',
      action:
        'Wear a well-sealed N95/FFP2 respirator under the helmet with visor down and eye protection. Avoid stopping directly behind heavy diesel vehicles.',
      whySuggested:
        'Two-wheeler riders travel close to vehicle exhaust pipes without cabin barriers, incurring higher in-transit exposure than enclosed filtered cabins (modeled relative factor ~3.8x vs ambient background in traffic studies).',
      environmentalTrigger: `${afternoonEnv.triggerLabel} Commute: Two-Wheeler (${profile.commuteDistanceKm} km).`,
      relevantMembers: 'Daily commuter',
      limitationNote:
        'Respirator efficiency depends heavily on an airtight nose-bridge and cheek seal; facial hair compromises perimeter seal.',
      urgency: afternoonEnv.aqi >= 200 ? 'high' : 'moderate',
    };
  }
  if (profile.commuteMode === 'car') {
    return {
      id: 'a-car-cabin',
      window: 'afternoon',
      category: 'commute',
      title: 'Car Cabin: Internal Air Recirculation Active',
      action:
        'Set car climate control to Internal Recirculation on congested corridors and inspect/clean the cabin particulate filter periodically.',
      whySuggested:
        'Recirculation limits direct intake of outside tailpipe air and cycles cabin air repeatedly through the interior filter.',
      environmentalTrigger: afternoonEnv.triggerLabel,
      relevantMembers: 'Car commuter',
      limitationNote:
        'Briefly cycle fresh air for 30 seconds on open, unpolluted stretches during long drives to prevent cabin CO2 buildup.',
      urgency: 'moderate',
    };
  }
  return {
    id: 'a-transit-mode',
    window: 'afternoon',
    category: 'commute',
    title: 'Transit Choice: Enclosed Metro Over Open Roadways',
    action:
      'Use air-conditioned Metro coaches over open-road buses or auto-rickshaws for mid-day trips whenever practical.',
    whySuggested:
      'Mechanically ventilated Metro coaches reduce direct tailpipe exhaust inhalation during traffic bottlenecks.',
    environmentalTrigger: `${afternoonEnv.triggerLabel} Distance: ${profile.commuteDistanceKm} km.`,
    relevantMembers: 'Commuting family members',
    limitationNote: 'Wear a mask on crowded open-air station approaches and last-mile road legs.',
    urgency: afternoonEnv.aqi >= 200 ? 'moderate' : 'low',
  };
}

/**
 * Generates Afternoon (12:00 - 16:59) commute and respiratory recommendations.
 */
export function buildAfternoonItems(
  profile: HouseholdProfile,
  afternoonEnv: WindowEnvironmentalState
): ActionPlanItem[] {
  const items: ActionPlanItem[] = [buildCommuteProtectionItem(profile, afternoonEnv)];
  if (profile.hasRespiratorySensitivity) {
    const conditions = profile.sensitivityDetails?.conditions.join(', ') || 'respiratory sensitivity';
    items.push({
      id: 'a-resp-precaution',
      window: 'afternoon',
      category: 'vulnerableCare',
      title: 'Respiratory Safeguard: Keep Inhaler Accessible & Hydrate',
      action:
        'Keep prescribed rescue inhalers within reach and stay hydrated. Use mid-afternoon (only if haze clears and index < 150) for brief indoor air refreshes.',
      whySuggested: `Fine particulates and NO2 irritate sensitive airways and can exacerbate symptoms for residents with ${conditions}.`,
      environmentalTrigger: afternoonEnv.triggerLabel,
      relevantMembers: 'Members with asthma/respiratory sensitivities',
      limitationNote:
        'Preventative environmental guidance does not replace your physician-prescribed treatment plan.',
      urgency: afternoonEnv.aqi >= 200 ? 'high' : 'moderate',
    });
  }
  return items;
}
