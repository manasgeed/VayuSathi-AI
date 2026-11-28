import { AirQualityData } from '../aqi/types';
import { HouseholdProfile } from '../store/household';
import { ActionPlanItem } from './types';
import { WindowEnvironmentalState } from './windowState';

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
    items.push(
      morningEnv.aqi >= 150
        ? {
            id: 'm-elderly-walk',
            window: 'morning',
            category: 'vulnerableCare',
            title: 'Postpone or Relocate Elderly Morning Walk',
            action:
              'Shift walking indoors or wait until late morning/early afternoon after sunlight weakens the ground-level thermal inversion.',
            whySuggested:
              'Cool early-morning air traps cold, stagnant particulates near breathing height, increasing airway irritation and cardiovascular stress during exertion.',
            environmentalTrigger: `${morningEnv.triggerLabel} Prominent pollutant: ${prominent}.`,
            relevantMembers: `Elderly family members (${profile.elderlyDetails.count} member(s))`,
            limitationNote: `Even parks can experience elevated particulate accumulation during winter morning inversions.${freshnessNote}`,
            urgency: morningEnv.aqi >= 250 ? 'critical' : 'high',
          }
        : {
            id: 'm-elderly-walk-ok',
            window: 'morning',
            category: 'outdoor',
            title: 'Elderly Morning Walk Permitted with Low Exertion',
            action:
              'Light walking is reasonable in open green parks away from main roads; monitor for cough or breathlessness.',
            whySuggested:
              'Current or modeled morning particulate levels sit below elevated elderly caution thresholds, supporting gentle mobility.',
            environmentalTrigger: morningEnv.triggerLabel,
            relevantMembers: `Elderly family members (${profile.elderlyDetails.count} member(s))`,
            limitationNote: `Avoid walking beside dense morning diesel traffic.${freshnessNote}`,
            urgency: 'low',
          }
    );
  }

  if (profile.hasChildren && profile.childrenDetails?.hasSchoolCommute) {
    items.push(
      morningEnv.aqi >= 200
        ? {
            id: 'm-school-mask',
            window: 'morning',
            category: 'vulnerableCare',
            title: 'Fit-Tested N95 / FFP2 Masks for School Commute',
            action:
              'Use a snug, well-fitted pediatric N95/FFP2 respirator from doorstep to school entry, and keep school bus/cab windows closed along arterial roads.',
            whySuggested:
              'Children breathe more air per kilogram of body weight than adults, and narrower developing airways are more sensitive to fine particulate irritation.',
            environmentalTrigger: morningEnv.triggerLabel,
            relevantMembers: `School-going children (${profile.childrenDetails.count} child/children)`,
            limitationNote:
              'Cloth and loose surgical masks allow edge leakage for fine PM2.5; fit-tested N95/FFP2 masks offer higher filtration.',
            urgency: 'critical',
          }
        : {
            id: 'm-school-normal',
            window: 'morning',
            category: 'commute',
            title: 'Standard School Commute with Traffic Precaution',
            action:
              'Regular school commute is reasonable; keep vehicle windows partially closed along dusty or heavy-diesel arterial intersections.',
            whySuggested:
              'Morning particulate estimate is below high-alert Poor thresholds, though sensitive children should still minimize roadside idling exposure.',
            environmentalTrigger: morningEnv.triggerLabel,
            relevantMembers: 'School children',
            limitationNote: `Idling buses and localized construction dust at school gates can create short spikes.${freshnessNote}`,
            urgency: 'low',
          }
    );
  }

  items.push(
    morningEnv.aqi >= 200 || aqData.freshnessStatus === 'stale'
      ? {
          id: 'm-vent-closed',
          window: 'morning',
          category: 'ventilation',
          title: 'Keep Windows Sealed During Morning Inversion',
          action:
            'Keep exterior windows and balcony doors closed through the morning rush. Run recirculating indoor HEPA filtration if available.',
          whySuggested:
            'Morning boundary-layer stagnation keeps particulate concentrations elevated outdoors; open windows allow ambient haze to enter indoor rooms.',
          environmentalTrigger: morningEnv.triggerLabel,
          relevantMembers: 'All household members',
          limitationNote: `If rooms feel stuffy, perform only a brief 5–10 minute cross-draft on sides facing away from traffic.${freshnessNote}`,
          urgency: 'high',
        }
      : {
          id: 'm-vent-open',
          window: 'morning',
          category: 'ventilation',
          title: 'Short Morning Cross-Ventilation (15–20 Mins)',
          action:
            'Open opposing windows briefly for 15–20 minutes away from busy roads to dilute indoor CO2, cooking fumes, and moisture.',
          whySuggested:
            'Brief cross-ventilation clears indoor CO2 when ambient particulate estimates are within Good or Satisfactory/low-Moderate limits.',
          environmentalTrigger: morningEnv.triggerLabel,
          relevantMembers: 'Whole household',
          limitationNote: `Close windows immediately if neighborhood waste burning or road dust appears.${freshnessNote}`,
          urgency: 'low',
        }
  );

  return items;
}

/**
 * Generates Afternoon (12:00 - 16:59) commute and respiratory recommendations.
 */
export function buildAfternoonItems(
  profile: HouseholdProfile,
  afternoonEnv: WindowEnvironmentalState
): ActionPlanItem[] {
  const items: ActionPlanItem[] = [];

  if (profile.commuteMode === 'twoWheeler') {
    items.push({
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
    });
  } else if (profile.commuteMode === 'car') {
    items.push({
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
    });
  } else {
    items.push({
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
    });
  }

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
