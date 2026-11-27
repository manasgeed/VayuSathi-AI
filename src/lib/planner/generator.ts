import { AirQualityData, CpcbCategory } from '../aqi/types';
import { calculateSubIndex, extractSafeAqiMetric, getCategoryFromAqi } from '../aqi/cpcb';
import { HouseholdProfile } from '../store/household';
import { ActionPlanItem, DailyHouseholdPlan, WindowKey } from './types';

interface WindowEnvironmentalState {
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

function resolveWindowState(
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

export function generateDailyActionPlan(
  aqData: AirQualityData,
  profile: HouseholdProfile
): DailyHouseholdPlan {
  const safeMetric = extractSafeAqiMetric(aqData);
  const prominent = aqData.calculatedAqi.prominentPollutant?.name ?? 'Particulate Matter';

  // When telemetry is missing or insufficient, provide cautious guidance without fabricating numbers or "Good/Moderate" air
  if (!safeMetric.isAvailable || safeMetric.aqi === null || safeMetric.category === null) {
    const reason = `${aqData.freshnessNote} ${aqData.calculatedAqi.criteriaExplanation}`.trim();
    const cautiousTrigger = `Environmental telemetry status: ${aqData.freshnessStatus}. ${aqData.freshnessNote}`;

    const morning: ActionPlanItem[] = [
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
    ];

    const afternoon: ActionPlanItem[] = [
      {
        id: 'a-unavailable-commute',
        window: 'afternoon',
        category: 'commute',
        title: `Cautious ${profile.commuteMode === 'twoWheeler' ? 'Two-Wheeler ' : ''}Commute Protection`,
        action:
          profile.commuteMode === 'twoWheeler' || profile.commuteMode === 'walkCycle'
            ? 'Carry and wear a tight-fitting N95/FFP2 mask near busy corridors until local AQI telemetry is confirmed.'
            : 'Keep vehicle AC on Internal Recirculation along congested roads until live readings confirm low particulate levels.',
        whySuggested:
          'Roadside exhaust and resuspended road dust elevate exposure near traffic corridors regardless of regional feed outages.',
        environmentalTrigger: cautiousTrigger,
        relevantMembers: 'Commuting household members',
        limitationNote: 'Retry live telemetry refresh before planning prolonged outdoor errands.',
        urgency: 'moderate',
      },
    ];

    const evening: ActionPlanItem[] = [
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
    ];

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
      items: { morning, afternoon, evening },
      overallAdvisory:
        'TELEMETRY UNAVAILABLE — CAUTIOUS PROTOCOL: Live AQI metrics could not be verified for this location. Do NOT assume outdoor air is clean; verify official CPCB Sameer data before vigorous outdoor exercise or prolonged ventilation.',
    };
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

  const morningItems: ActionPlanItem[] = [];
  const afternoonItems: ActionPlanItem[] = [];
  const eveningItems: ActionPlanItem[] = [];

  // ==========================================
  // MORNING WINDOW (05:00 - 11:59)
  // ==========================================
  if (profile.hasElderly && profile.elderlyDetails?.takesMorningWalk) {
    if (morningEnv.aqi >= 150) {
      morningItems.push({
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
      });
    } else {
      morningItems.push({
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
      });
    }
  }

  if (profile.hasChildren && profile.childrenDetails?.hasSchoolCommute) {
    if (morningEnv.aqi >= 200) {
      morningItems.push({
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
      });
    } else {
      morningItems.push({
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
      });
    }
  }

  if (morningEnv.aqi >= 200 || aqData.freshnessStatus === 'stale') {
    morningItems.push({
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
    });
  } else {
    morningItems.push({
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
    });
  }

  // ==========================================
  // AFTERNOON WINDOW (12:00 - 16:59)
  // ==========================================
  if (profile.commuteMode === 'twoWheeler') {
    afternoonItems.push({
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
    afternoonItems.push({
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
    afternoonItems.push({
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
    afternoonItems.push({
      id: 'a-resp-precaution',
      window: 'afternoon',
      category: 'vulnerableCare',
      title: 'Respiratory Safeguard: Keep Inhaler Accessible & Hydrate',
      action:
        'Keep prescribed rescue inhalers within reach and stay hydrated. Use mid-afternoon (only if haze clears and index < 150) for brief indoor air refreshes.',
      whySuggested:
        `Fine particulates and NO2 irritate sensitive airways and can exacerbate symptoms for residents with ${conditions}.`,
      environmentalTrigger: afternoonEnv.triggerLabel,
      relevantMembers: 'Members with asthma/respiratory sensitivities',
      limitationNote:
        'Preventative environmental guidance does not replace your physician-prescribed treatment plan.',
      urgency: afternoonEnv.aqi >= 200 ? 'high' : 'moderate',
    });
  }

  // ==========================================
  // EVENING WINDOW (17:00 - 04:59)
  // ==========================================
  if (profile.hasChildren && profile.childrenDetails?.playsOutdoorSports) {
    if (eveningEnv.aqi >= 200) {
      eveningItems.push({
        id: 'e-children-sports-cancel',
        window: 'evening',
        category: 'outdoor',
        title: 'Cancel Outdoor Sports: Switch to Indoor Activities',
        action:
          'Avoid vigorous outdoor running, football, or cricket this evening. Shift to indoor stretching, yoga, or enclosed hall activities.',
        whySuggested:
          'Vigorous aerobic exercise increases minute ventilation and induces mouth breathing, bypassing nasal filtration and raising deep-airway particulate intake.',
        environmentalTrigger: eveningEnv.triggerLabel,
        relevantMembers: `School children (${profile.childrenDetails.count} child/children)`,
        limitationNote:
          'Evening cooling traps rush-hour emissions close to the ground even when skies look clearer just before sunset.',
        urgency: 'critical',
      });
    } else {
      eveningItems.push({
        id: 'e-children-sports-ok',
        window: 'evening',
        category: 'outdoor',
        title: 'Moderate Play Before Evening Congestion',
        action:
          'Moderate outdoor play is acceptable in open parks; wrap up sessions before peak evening traffic and dusk boundary cooling.',
        whySuggested:
          'Current or modeled evening particulate risk sits below Poor thresholds, though evening dispersion tightens rapidly after sunset.',
        environmentalTrigger: eveningEnv.triggerLabel,
        relevantMembers: 'Children',
        limitationNote: 'Stop activity immediately if coughing, wheezing, or visible local smoke occurs.',
        urgency: 'low',
      });
    }
  }

  if (profile.homeCharacteristics.hasAirPurifier) {
    eveningItems.push({
      id: 'e-bedroom-purifier-on',
      window: 'evening',
      category: 'indoor',
      title: 'Pre-Filter Sleeping Room Before Bedtime',
      action:
        'Close bedroom doors and exterior windows 30–45 minutes before sleep and run your HEPA purifier on High, then step down to quiet Sleep mode overnight.',
      whySuggested:
        'Reducing suspended PM2.5 in enclosed sleeping spaces cuts cumulative overnight inhalation across 7–8 hours of rest.',
      environmentalTrigger: `${eveningEnv.triggerLabel} Purifier CADR: ${profile.homeCharacteristics.purifierCadrCmh ?? 250} m³/h.`,
      relevantMembers: 'All sleeping family members',
      limitationNote: 'Keep bedroom doors latched so unfiltered hallway air does not dilute clean room air.',
      urgency: eveningEnv.aqi >= 200 ? 'high' : 'moderate',
    });
  } else {
    eveningItems.push({
      id: 'e-bedroom-no-purifier',
      window: 'evening',
      category: 'indoor',
      title: 'Low-Cost Bedroom Sealing & Damp Mopping',
      action:
        'Wipe hard floors and window sills with a damp microfiber cloth rather than dry sweeping, and block large under-door gaps with a rolled towel on polluted nights.',
      whySuggested:
        'Damp mopping removes settled coarse dust without re-suspending particles into breathing air, and draft blocking curbs corridor infiltration.',
      environmentalTrigger: `${eveningEnv.triggerLabel} Household has no dedicated HEPA purifier.`,
      relevantMembers: 'All family members',
      limitationNote:
        'Mopping removes settled dust but cannot filter airborne PM2.5; eliminate indoor incense/coils and consider a DIY MERV-13 fan cleaner if needed.',
      urgency: 'moderate',
    });
  }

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
      morning: morningItems,
      afternoon: afternoonItems,
      evening: eveningItems,
    },
    overallAdvisory,
  };
}
