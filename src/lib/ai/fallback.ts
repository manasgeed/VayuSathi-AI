import { AirQualityData } from '../aqi/types';
import { HouseholdProfile } from '../store/household';
import { AiAssistantResponse } from './types';

export function generateDeterministicAiResponse(
  userQuery: string,
  aqData: AirQualityData,
  profile: HouseholdProfile
): AiAssistantResponse {
  const query = userQuery.toLowerCase();
  const cpcb = aqData.calculatedAqi;
  const aqi = cpcb.officialAqi ?? cpcb.indicativeIndex ?? cpcb.aqi ?? cpcb.provisionalAqi ?? 0;
  const category = cpcb.officialCategory ?? cpcb.indicativeCategory ?? cpcb.category ?? cpcb.provisionalCategory ?? 'Moderate';
  const pm25 = aqData.pollutants.pm25?.concentration ?? 0;
  const prominent = cpcb.prominentPollutant?.name ?? 'Particulate Matter';

  let answer = '';
  const keyActions: string[] = [];
  const affectedMembers: string[] = [];
  let scientificReasoning = '';
  let limitations = '';

  // 1. Children outdoor play / sports
  if (query.includes('child') || query.includes('play') || query.includes('outside') || query.includes('sport')) {
    if (aqi >= 200) {
      answer = `Based on current live CPCB calculations for ${aqData.locationName} (${aqi} - ${category}), children should NOT participate in vigorous outdoor play or sports today. High respiratory ventilation rates during running deposit dangerous concentrations of PM2.5 deep into immature alveoli.`;
      keyActions.push('Cancel outdoor sports; substitute with indoor stretching, badminton in a closed hall, or creative games.');
      keyActions.push('Ensure children wear well-fitted pediatric N95 respirators for school commutes.');
      affectedMembers.push(profile.hasChildren ? `${profile.name}'s children` : 'All children');
      scientificReasoning = `Children breathe approximately 50% more air per kilogram of body weight than adults. In ${category} air with PM2.5 at ${pm25} µg/m³, aerobic exertion causes mouth-breathing that bypasses nasal cilia filtration.`;
      limitations = 'Outdoor particulate levels remain elevated until mid-afternoon solar heating and worsen sharply after dusk.';
    } else {
      answer = `Outdoor sports and play are acceptable today as current air quality is in the ${category} range (${aqi}). Keep activities moderate and ensure children stay well hydrated.`;
      keyActions.push('Outdoor play permitted until dusk (06:00 PM).');
      keyActions.push('Encourage hydration with warm water to maintain airway mucosal barrier.');
      affectedMembers.push('School children');
      scientificReasoning = `Ambient particulate concentrations are below acute respiratory distress trigger levels.`;
      limitations = 'Avoid playing directly adjacent to busy roads with heavy diesel exhaust.';
    }
  }
  // 2. Window opening / ventilation
  else if (query.includes('window') || query.includes('ventilate') || query.includes('fresh air')) {
    if (aqi >= 200) {
      answer = `Do NOT open windows right now. Ambient outdoor air in ${aqData.locationName} is ${category} (AQI/Sub-Index ${aqi}). Opening windows will equalize indoor air with hazardous particulate concentrations within 10 to 15 minutes.`;
      keyActions.push('Keep exterior windows and balcony doors tightly sealed.');
      keyActions.push('Run your indoor air filtration / recirculating AC on fan mode.');
      keyActions.push('If indoor air feels stuffy, limit cross-ventilation to a 5-minute draft strictly between 1:00 PM and 3:00 PM away from roads.');
      affectedMembers.push('All household residents');
      scientificReasoning = `Winter air stagnation traps surface particulates. Natural ventilation in high smog conditions significantly increases indoor PM2.5 without removing gaseous VOCs effectively.`;
      limitations = 'Indoor CO2 may climb above 1000 ppm in tightly sealed bedrooms; perform brief staggered air flushes if drowsiness occurs.';
    } else {
      answer = `Yes, you can safely open windows for natural ventilation. Outdoor air in ${aqData.locationName} is currently ${category} (${aqi}). Open opposing windows for 20 minutes to flush indoor carbon dioxide.`;
      keyActions.push('Open opposing windows for 15 to 25 minutes for a clean cross-breeze.');
      keyActions.push('Reseal windows by late afternoon before evening vehicular congestion begins.');
      affectedMembers.push('All family members');
      scientificReasoning = `Air quality is within compliant limits. Flushes indoor CO2, culinary odors, and volatile organic compounds.`;
      limitations = 'Close windows immediately if local smoke or construction dust appears nearby.';
    }
  }
  // 3. Commute & Mask Routine
  else if (query.includes('commute') || query.includes('mask') || query.includes('bike') || query.includes('metro') || query.includes('travel')) {
    answer = `For your daily commute in ${aqData.locationName} (${profile.commuteMode}, ${profile.commuteDistanceKm} km), protective precautions are strongly recommended under current ${category} air (${aqi}).`;
    if (profile.commuteMode === 'twoWheeler') {
      keyActions.push('Wear an exhalation-valved N95 / FFP2 respirator with an airtight nasal clip.');
      keyActions.push('Wear wrap-around sunglasses or helmet visor down to prevent acidic particulate eye irritation.');
      keyActions.push('Avoid drafting directly behind diesel trucks or older buses at traffic stops.');
    } else if (profile.commuteMode === 'car') {
      keyActions.push('Keep car AC set strictly to "Internal Recirculation" mode.');
      keyActions.push('Check and clean cabin air filter every 5,000 km during winter smog season.');
    } else {
      keyActions.push('Opt for underground or closed-coach Metro over road transit where accessible.');
    }
    affectedMembers.push('Daily commuters in the family');
    scientificReasoning = `Roadside particulate concentrations at vehicle tailpipe height are 3 to 4 times higher than rooftop ambient monitoring stations.`;
    limitations = 'Cloth masks provide under 30% filtration of fine PM2.5; only certified electrostatically charged N95/FFP2 masks are effective.';
  }
  // 4. Bedroom purifier & indoor air hacks
  else if (query.includes('bedroom') || query.includes('purifier') || query.includes('indoor') || query.includes('plant')) {
    answer = `To maximize indoor air quality in your home under current ${category} conditions (${aqi}), focus on active filtration, bedroom pre-cleaning, and strict indoor source elimination.`;
    keyActions.push('Pre-purify the bedroom by running the HEPA purifier on High for 45 minutes before sleep with doors closed.');
    keyActions.push('Eliminate burning of mosquito coils and incense (agarbatti) in enclosed rooms. In particulate mass terms, 1 burning coil outputs PM2.5 mass comparable to multiple cigarettes.');
    keyActions.push('Use damp microfiber mopping instead of dry broom sweeping to avoid re-suspending settled dust.');
    keyActions.push('Note: Indoor plants do NOT filter PM2.5 particles; do not rely on them as substitutes for HEPA filters.');
    affectedMembers.push('All household members');
    scientificReasoning = `Creating an overnight clean-air sanctuary (< 15 µg/m³ PM2.5) during 8 hours of sleep allows bronchial cilia to clear daytime particulate loads and prevents nocturnal bronchospasms.`;
    limitations = 'Commercial purifiers require door sealing; leaving bedroom doors ajar reduces effective clean air changes by over 60%.';
  }
  // 5. Default contextual consultation
  else {
    const aqiStatement = cpcb.meetsOfficialCriteria
      ? `Current official CPCB AQI is ${cpcb.aqi} (${cpcb.category})`
      : `Official CPCB AQI is unavailable (requires 3+ pollutants); prominent sub-index is ${cpcb.prominentPollutant?.subIndex ?? aqi} (${category})`;

    answer = `VayuSathi AI is monitoring real-time telemetry in ${aqData.locationName}. ${aqiStatement}, with ${prominent} at ${pm25} µg/m³. Recommendations are calibrated for ${profile.name} (${profile.memberCount} members${profile.hasChildren ? ', with children' : ''}${profile.hasElderly ? ', with seniors' : ''}).`;
    keyActions.push('Restrict prolonged outdoor exertion during morning (06:00–10:00 AM) and evening smog peaks.');
    keyActions.push('Keep emergency inhalers accessible for members with respiratory vulnerabilities.');
    keyActions.push('Utilize clean mass transit (Metro) over open-road transit.');
    affectedMembers.push('All family members');
    scientificReasoning = `The Indian CPCB NAQI standard classifies ${category} air as causing respiratory illness and cardiovascular stress on prolonged exposure.`;
    limitations = 'Local microclimates near industrial hubs or highways may experience higher particulate spikes than grid readings.';
  }

  return {
    answer,
    keyActions,
    affectedMembers,
    scientificReasoning,
    limitations,
    groundedDataUsed: {
      station: aqData.stationName,
      cpcbAqi: aqi,
      cpcbCategory: category,
      prominentPollutant: prominent,
      observationTime: aqData.observationTime,
    },
    mode: 'deterministic-fallback',
    modelUsed: 'VayuSathi Deterministic Expert Engine (Offline Mode)',
  };
}
