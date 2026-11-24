import { AirQualityData } from '../aqi/types';
import { HouseholdProfile } from '../store/household';
import { ActionPlanItem, DailyHouseholdPlan } from './types';

export function generateDailyActionPlan(
  aqData: AirQualityData,
  profile: HouseholdProfile
): DailyHouseholdPlan {
  const isOfficial = aqData.calculatedAqi.isOfficialRegulatory;
  const aqi = aqData.calculatedAqi.officialAqi ?? aqData.calculatedAqi.indicativeIndex ?? aqData.calculatedAqi.aqi ?? aqData.calculatedAqi.provisionalAqi ?? 50;
  const category = aqData.calculatedAqi.officialCategory ?? aqData.calculatedAqi.indicativeCategory ?? aqData.calculatedAqi.category ?? aqData.calculatedAqi.provisionalCategory ?? 'Moderate';
  const pm25 = aqData.pollutants.pm25?.concentration ?? 0;
  const prominent = aqData.calculatedAqi.prominentPollutant?.name ?? 'Particulate Matter';

  const morningItems: ActionPlanItem[] = [];
  const afternoonItems: ActionPlanItem[] = [];
  const eveningItems: ActionPlanItem[] = [];

  // ==========================================
  // MORNING WINDOW (06:00 - 11:00)
  // ==========================================

  // 1. Elderly & Morning Walk Guidance
  if (profile.hasElderly && profile.elderlyDetails?.takesMorningWalk) {
    if (aqi >= 150) {
      morningItems.push({
        id: 'm-elderly-walk',
        window: 'morning',
        category: 'vulnerableCare',
        title: 'Postpone or Relocate Elderly Morning Walk',
        action:
          'Shift morning walk indoors (balcony with air filter / hallway corridor) or delay outdoor walk until after 11:00 AM when solar heating breaks the surface thermal inversion.',
        whySuggested:
          'Early morning surface temperatures trap cold, stagnant air and concentrated PM2.5 at breathing height. Inhalation during morning exertion increases acute bronchospasm risk.',
        environmentalTrigger: `CPCB AQI is ${aqi} (${category}), Prominent pollutant: ${prominent} (${pm25} µg/m³).`,
        relevantMembers: `Elderly family members (${profile.elderlyDetails.count} member(s))`,
        limitationNote:
          'Even in green city parks, microclimate inversion traps ambient fine particulates before late morning sun.',
        urgency: aqi >= 250 ? 'critical' : 'high',
      });
    } else {
      morningItems.push({
        id: 'm-elderly-walk-ok',
        window: 'morning',
        category: 'outdoor',
        title: 'Elderly Morning Walk Permitted with Low Exertion',
        action:
          'Morning walk is safe in green open parks between 07:00 and 08:30 AM. Keep pacing light to moderate and stay hydrated.',
        whySuggested:
          'Air quality is currently within acceptable threshold. Regular light aerobic movement provides vital cardiovascular and mobility benefit.',
        environmentalTrigger: `Current AQI is ${aqi} (${category}), below high-risk elderly threshold (150).`,
        relevantMembers: `Elderly family members (${profile.elderlyDetails.count} member(s))`,
        limitationNote:
          'Avoid walking immediately along arterial traffic roads where diesel particulate spikes occur.',
        urgency: 'low',
      });
    }
  }

  // 2. School Commute & Children Exposure
  if (profile.hasChildren && profile.childrenDetails?.hasSchoolCommute) {
    if (aqi >= 200) {
      morningItems.push({
        id: 'm-school-mask',
        window: 'morning',
        category: 'vulnerableCare',
        title: 'Fit-Tested N95 / FFP2 Masks for School Commute',
        action:
          'Ensure children wear a well-fitted pediatric N95 mask from home doorway until entering the closed school classroom. Keep bus/auto windows fully shuttered.',
        whySuggested:
          'Children breathe up to 50% more air per kilogram of body weight compared to adults, and their narrower airways are disproportionately irritated by acidic aerosol droplets.',
        environmentalTrigger: `Outdoor PM2.5 concentration is ${pm25} µg/m³, exceeding safe physiological limits.`,
        relevantMembers: `School-going children (${profile.childrenDetails.count} child/children)`,
        limitationNote:
          'Cloth and surgical masks filter only 15–30% of sub-micron PM2.5 particles; only certified N95/FFP2 electrostatically charged filters provide adequate barrier.',
        urgency: 'critical',
      });
    } else {
      morningItems.push({
        id: 'm-school-normal',
        window: 'morning',
        category: 'commute',
        title: 'Standard School Commute Routine',
        action:
          'Standard school travel routine is suitable today. Encourage children to keep bus windows halfway up on busy highway stretches.',
        whySuggested:
          'Air quality is currently in moderate/satisfactory range; acute masking is optional for non-asthmatic children.',
        environmentalTrigger: `AQI is ${aqi} (${category}).`,
        relevantMembers: 'School children',
        limitationNote: 'Local construction dust or idling vehicles at school gates can cause localized spikes.',
        urgency: 'low',
      });
    }
  }

  // 3. Morning Ventilation & Window Guidance
  if (aqi >= 200) {
    morningItems.push({
      id: 'm-vent-closed',
      window: 'morning',
      category: 'ventilation',
      title: 'Keep Windows Sealed During Morning Inversion',
      action:
        'Keep all exterior windows and balcony doors sealed between 06:00 and 11:00 AM. Run recirculating indoor air filtration if available.',
      whySuggested:
        'Ambient outdoor pollution peaks in the morning due to winter night cooling and early traffic rush. Opening windows will rapidly equalize indoor PM2.5 to hazardous outdoor levels.',
      environmentalTrigger: `Outdoor AQI is ${aqi} with stagnant surface boundary layer.`,
      relevantMembers: 'All household members',
      limitationNote:
        'If indoor CO2 feels stuffy, perform only brief 5-minute cross-drafts in rooms away from the roadside.',
      urgency: 'high',
    });
  } else {
    morningItems.push({
      id: 'm-vent-open',
      window: 'morning',
      category: 'ventilation',
      title: 'Short Morning Cross-Ventilation (15–20 Mins)',
      action:
        'Open opposing windows for 15 to 20 minutes around 09:30 AM to flush accumulated overnight indoor CO2, moisture, and VOCs.',
      whySuggested:
        'Outdoor air is currently acceptable. Fresh air exchange reduces indoor carbon dioxide buildup which causes morning sluggishness and headaches.',
      environmentalTrigger: `Current AQI ${aqi} allows safe brief natural ventilation.`,
      relevantMembers: 'Whole household',
      limitationNote: 'Close windows promptly after 20 minutes to prevent ambient dust entry.',
      urgency: 'low',
    });
  }

  // ==========================================
  // AFTERNOON WINDOW (12:00 - 16:00)
  // ==========================================

  // 1. Commute & Traffic Exposure
  if (profile.commuteMode === 'twoWheeler') {
    afternoonItems.push({
      id: 'a-twowheeler-gear',
      window: 'afternoon',
      category: 'commute',
      title: 'Two-Wheeler Commute: Full Protective Protocol',
      action:
        'Wear an exhalation-valved N95 particulate respirator and UV wrap-around glasses. When idling at congested traffic signals, position yourself behind EV or CNG vehicles rather than heavy diesel trucks.',
      whySuggested:
        'Two-wheeler riders ingest direct vehicle exhaust plumes and tire-wear microplastics at tailpipe elevation, receiving 3.8x higher particulate dose than car passengers.',
      environmentalTrigger: `Active commute mode: Two-Wheeler (${profile.commuteDistanceKm} km one-way) in ${category} air.`,
      relevantMembers: 'Daily commuter',
      limitationNote:
        'N95 mask must form a tight perimeter seal over nose bridge; facial stubble can reduce filtration efficacy by up to 40%.',
      urgency: aqi >= 200 ? 'high' : 'moderate',
    });
  } else if (profile.commuteMode === 'car') {
    afternoonItems.push({
      id: 'a-car-cabin',
      window: 'afternoon',
      category: 'commute',
      title: 'Car Cabin: Internal Air Recirculation Active',
      action:
        'Switch car air-conditioning mode to Internal Recirculation. Ensure your car cabin filter is clean; run AC fan on speed 2 for 3 minutes before driving.',
      whySuggested:
        'Recirculation mode cycles cabin air through the dashboard pollen/particulate filter repeatedly, lowering cabin PM2.5 by 60–80% within 8 minutes.',
      environmentalTrigger: `Roadside PM2.5 in city corridor averages ${pm25} µg/m³.`,
      relevantMembers: 'Car commuter',
      limitationNote:
        'Crack the window for 30 seconds every 45 minutes on long drives if cabin CO2 causes drowsiness.',
      urgency: 'moderate',
    });
  } else {
    afternoonItems.push({
      id: 'a-transit-mode',
      window: 'afternoon',
      category: 'commute',
      title: 'Transit Decision: Public Metro Over Road Corridors',
      action:
        'Utilize underground or elevated Metro lines for mid-day transit rather than road buses or auto-rickshaws.',
      whySuggested:
        'Underground metro stations and air-conditioned coaches have mechanical filtration systems with significantly lower respirable particulate concentrations.',
      environmentalTrigger: `Travel distance ${profile.commuteDistanceKm} km across urban corridor.`,
      relevantMembers: 'Commuting family members',
      limitationNote: 'First and last-mile walking legs should be kept brisk and masked.',
      urgency: 'low',
    });
  }

  // 2. Respiratory & Sensitive Member Care
  if (profile.hasRespiratorySensitivity) {
    const conditions = profile.sensitivityDetails?.conditions.join(', ') || 'respiratory sensitivity';
    afternoonItems.push({
      id: 'a-resp-precaution',
      window: 'afternoon',
      category: 'vulnerableCare',
      title: 'Respiratory Safeguard: Keep Inhaler Accessible & Hydrate',
      action:
        'Ensure quick-relief inhalers (e.g. Salbutamol) are easily accessible. Drink warm water at regular intervals to maintain mucosal hydration in airways.',
      whySuggested:
        `Particulates and NO2 cause sub-clinical airway inflammation that triggers bronchial hyper-reactivity in members with ${conditions}.`,
      environmentalTrigger: `Sensitive profile active with AQI at ${aqi} (${category}).`,
      relevantMembers: 'Members with asthma/respiratory sensitivities',
      limitationNote:
        'This is preventative lifestyle advice and does not substitute your physician prescribed dosage plan.',
      urgency: aqi >= 200 ? 'high' : 'moderate',
    });
  }

  // ==========================================
  // EVENING WINDOW (17:00 - 21:00)
  // ==========================================

  // 1. Children Outdoor Sports
  if (profile.hasChildren && profile.childrenDetails?.playsOutdoorSports) {
    if (aqi >= 200) {
      eveningItems.push({
        id: 'e-children-sports-cancel',
        window: 'evening',
        category: 'outdoor',
        title: 'Cancel Outdoor Sports: Switch to Indoor Aerobics/Yoga',
        action:
          'Prohibit high-intensity outdoor running, football, or cricket this evening. Replace with indoor core exercises, badminton in a closed court, or creative tabletop games.',
        whySuggested:
          'During intense aerobic sport, deep mouth breathing bypasses natural nasal hair filtration. Deep lung alveolar particulate deposition increases by 400% to 600%.',
        environmentalTrigger: `Evening AQI is ${aqi} (${category}), with peak evening rush hour emissions accumulating.`,
        relevantMembers: `School children (${profile.childrenDetails.count} child/children)`,
        limitationNote:
          'Even if skies appear clear at dusk, particulate concentration sharply climbs as sunset cooling traps surface emissions.',
        urgency: 'critical',
      });
    } else {
      eveningItems.push({
        id: 'e-children-sports-ok',
        window: 'evening',
        category: 'outdoor',
        title: 'Outdoor Sports Permitted Until Dusk',
        action:
          'Outdoor play and sports are permitted. Wrap up outdoor sessions by 06:30 PM before nighttime vehicular smog sets in.',
        whySuggested:
          'Afternoon atmospheric mixing maintains tolerable particulate levels during daylight hours.',
        environmentalTrigger: `Current AQI ${aqi} is below high-risk aerobic threshold.`,
        relevantMembers: 'Children',
        limitationNote: 'Monitor for any sudden cough, wheezing, or eye irritation.',
        urgency: 'low',
      });
    }
  }

  // 2. Indoor Bedroom Preparation
  if (profile.homeCharacteristics.hasAirPurifier) {
    eveningItems.push({
      id: 'e-bedroom-purifier-on',
      window: 'evening',
      category: 'indoor',
      title: 'Pre-Purify Sleeping Sanctuary 45 Minutes Before Bed',
      action:
        'Close bedroom doors and windows at 08:30 PM. Turn on your HEPA air purifier on High speed for 45 minutes to pull PM2.5 down below 15 µg/m³, then switch to quiet Sleep mode for the night.',
      whySuggested:
        'We spend 7 to 8 continuous hours sleeping. Creating an overnight clean air sanctuary allows the respiratory mucosa to repair and eliminates nighttime asthmatic spasms.',
      environmentalTrigger: `Household owns HEPA purifier (${profile.homeCharacteristics.purifierCadrCmh ?? 250} m³/h CADR).`,
      relevantMembers: 'All sleeping family members',
      limitationNote:
        'Do not open the bedroom door frequently once clean air cycle has reached equilibrium.',
      urgency: 'high',
    });
  } else {
    eveningItems.push({
      id: 'e-bedroom-no-purifier',
      window: 'evening',
      category: 'indoor',
      title: 'Low-Cost Bedroom Sealing & Wet-Mopping Routine',
      action:
        'Perform a quick damp microfiber mop of bedroom tiled floors and window ledges. Place a rolled damp towel along the bottom exterior door gap to block corridor drafts. Run a standard ceiling fan on low-medium to maintain circulation without disturbing settled floor dust.',
      whySuggested:
        'Wet mopping traps settled PM10 and heavy particulates without re-suspending them into breathing height (avoid dry brooms). Door sealing cuts outdoor infiltration by up to 35%.',
      environmentalTrigger: 'Household does not currently have a dedicated HEPA air purifier.',
      relevantMembers: 'All family members',
      limitationNote:
        'Wet mopping removes dust reservoir but cannot filter sub-micron PM2.5 suspended in air; consider a DIY Box Fan filter if budget permits.',
      urgency: 'moderate',
    });
  }

  // Overall summary advisory
  const overallAdvisory =
    aqi >= 300
      ? 'CRITICAL SMOG PROTOCOL: Severe air pollution day. Minimize all non-essential outdoor exposure, seal living quarters, fit N95 respirators for any unavoidable trips, and maintain active indoor filtration.'
      : aqi >= 200
      ? 'POOR AIR QUALITY PROTOCOL: Particulate levels exceed healthy thresholds. Restrict strenuous outdoor exercise for children and seniors; ventilate homes only during mid-afternoon windows.'
      : aqi >= 100
      ? 'MODERATE ENVIRONMENTAL ADVISORY: Air quality is tolerable for healthy adults but requires precaution for children and asthmatic family members.'
      : 'CLEAN AIR DAY: Ambient conditions are favorable. Safe for outdoor routines, walks, and standard natural ventilation.';

  return {
    generatedAt: new Date().toISOString(),
    householdName: profile.name,
    locationName: aqData.locationName,
    cpcbAqi: aqData.calculatedAqi.officialAqi ?? aqData.calculatedAqi.indicativeIndex,
    cpcbCategory: category,
    isOfficialAqi: isOfficial,
    items: {
      morning: morningItems,
      afternoon: afternoonItems,
      evening: eveningItems,
    },
    overallAdvisory,
  };
}
