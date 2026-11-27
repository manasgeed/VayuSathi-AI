import { AirQualityData } from '../aqi/types';
import { extractSafeAqiMetric } from '../aqi/cpcb';
import { HouseholdProfile } from '../store/household';
import { AiAssistantResponse, buildCanonicalGroundedData } from './types';

export function generateDeterministicAiResponse(
  userQuery: string,
  aqData: AirQualityData,
  profile: HouseholdProfile
): AiAssistantResponse {
  const query = userQuery.toLowerCase();
  const safeMetric = extractSafeAqiMetric(aqData);
  const grounded = buildCanonicalGroundedData(aqData);
  const aqi = safeMetric.aqi;
  const category = safeMetric.category;
  const pm25 = safeMetric.pm25;
  const metricLabel = safeMetric.isOfficial
    ? `Official CPCB NAQI ${aqi} (${category})`
    : `Indicative CPCB Estimate ${aqi} (${category}, Non-Regulatory)`;

  const freshnessSuffix =
    aqData.freshnessStatus === 'delayed' || aqData.freshnessStatus === 'stale'
      ? ` Freshness warning: ${aqData.freshnessNote}`
      : '';

  let answer = '';
  const keyActions: string[] = [];
  const affectedMembers: string[] = [];
  let scientificReasoning = '';
  let limitations = '';

  // Explicitly refuse to fabricate safe-air defaults when telemetry is unavailable or insufficient
  if (!safeMetric.isAvailable || aqi === null || category === null) {
    answer = `Environmental telemetry for ${aqData.locationName} is currently unavailable (${aqData.freshnessStatus}). Because local pollutant concentrations are not confirmed, VayuSathi AI will NOT assume the outdoor air is clean or safe. Take cautious winter-smog precautions for ${profile.name} until live station telemetry or model data is restored.`;
    keyActions.push('Avoid strenuous outdoor exercise for children, seniors, and sensitive members until air quality readings are verified.');
    keyActions.push('Keep windows closed if visible haze, roadside exhaust, or smoke is present nearby.');
    keyActions.push('Use a well-fitted N95/FFP2 mask on heavy-traffic urban commutes and check the official CPCB Sameer app.');
    affectedMembers.push(
      profile.hasChildren || profile.hasElderly || profile.hasRespiratorySensitivity
        ? 'Vulnerable members (children, seniors, respiratory-sensitive residents)'
        : 'All household residents'
    );
    scientificReasoning =
      'Substituting missing environmental telemetry with default safe values can expose sensitive airways to unmeasured PM2.5 smog episodes.';
    limitations = `${aqData.freshnessNote} ${aqData.calculatedAqi.criteriaExplanation}`.trim();

    return {
      answer,
      keyActions,
      affectedMembers,
      scientificReasoning,
      limitations,
      groundedDataUsed: grounded,
      mode: 'deterministic-fallback',
      modelUsed: 'VayuSathi Deterministic Expert Engine (Offline / Safe Fallback)',
    };
  }

  // 1. Children outdoor play / sports
  if (query.includes('child') || query.includes('play') || query.includes('outside') || query.includes('sport')) {
    if (aqi >= 200) {
      answer = `Based on current ${metricLabel} for ${aqData.locationName}, children should NOT participate in vigorous outdoor play or sports today. Elevated ventilation during exercise increases particulate inhalation into developing lungs.`;
      keyActions.push('Cancel outdoor sports; substitute indoor stretching or activities inside a filtered room.');
      keyActions.push('Ensure children wear well-fitted pediatric N95/FFP2 respirators during school commutes.');
      affectedMembers.push(profile.hasChildren ? `${profile.name}'s children` : 'All children');
      scientificReasoning = `Children breathe higher volumes of air per kilogram of body weight than adults. In ${category} air${pm25 !== null ? ` (PM2.5 ${pm25} µg/m³)` : ''}, exertion shifts breathing from nasal filtration (nasal cilia) to deeper oral airway inhalation.`;
      limitations = `Outdoor particulate concentrations typically peak near morning and evening traffic/inversion hours.${freshnessSuffix}`;
    } else {
      answer = `Light outdoor activity is lower risk today under current ${metricLabel} in ${aqData.locationName}${aqData.freshnessStatus === 'stale' ? ' — though readings are stale, so check visual haze first' : ''}. Keep exertion moderate and watch sensitive children closely.`;
      keyActions.push('Prefer midday daylight hours (roughly 12:00 PM – 04:00 PM) and stop before evening congestion.');
      keyActions.push('Keep rescue inhalers accessible for any child with asthma or dust sensitivity.');
      affectedMembers.push('School children');
      scientificReasoning =
        'Lower ambient particulate concentrations reduce acute bronchial irritation compared to Poor/Severe days, though traffic corridors still carry local spikes.';
      limitations = `Avoid play directly beside arterial roads or construction dust.${freshnessSuffix}`;
    }
  }
  // 2. Window opening / ventilation
  else if (query.includes('window') || query.includes('ventilate') || query.includes('fresh air')) {
    if (aqi > 100 || aqData.freshnessStatus === 'stale') {
      answer = `Do NOT open windows right now for sustained cross-ventilation. Ambient outdoor telemetry in ${aqData.locationName} shows ${metricLabel}${aqData.freshnessStatus === 'stale' ? ' (with stale timestamp warning)' : ''}. Opening windows lets outdoor particulate pollution enter indoor living spaces.`;
      keyActions.push('Keep exterior windows and balcony doors closed.');
      keyActions.push(
        profile.homeCharacteristics.hasAirPurifier
          ? 'Run your indoor HEPA purifier with bedroom doors closed and AC in recirculation mode if needed.'
          : 'Reduce indoor sources (no incense/coils; use kitchen exhaust) and seal obvious window drafts.'
      );
      keyActions.push('If indoor rooms feel stuffy and visibility is clear, use only a brief 5–10 minute midday flush away from traffic.');
      affectedMembers.push('All household residents');
      scientificReasoning =
        'During winter boundary-layer stagnation, ambient fine particulates rapidly equilibrate indoors when windows remain open.';
      limitations = `Indoor CO2 can accumulate in tightly sealed rooms; use brief staggered air flushes if rooms feel stuffy.${freshnessSuffix}`;
    } else {
      answer = `Brief natural ventilation is currently lower risk in ${aqData.locationName} (${metricLabel}). Open opposing windows for 15–20 minutes away from busy roads to refresh stale indoor air.`;
      keyActions.push('Cross-ventilate for 15–20 minutes and close windows before evening rush hour.');
      keyActions.push('Confirm no local waste burning or road dust is blowing toward the apartment before opening.');
      affectedMembers.push('All family members');
      scientificReasoning =
        'When outdoor particulates are within Good or Satisfactory bounds, short cross-ventilation dilutes indoor CO2, moisture, and cooking fumes.';
      limitations = `Close windows immediately if neighborhood smoke or dust increases.${freshnessSuffix}`;
    }
  }
  // 3. Commute & Mask Routine
  else if (query.includes('commute') || query.includes('mask') || query.includes('bike') || query.includes('metro') || query.includes('travel')) {
    answer = `For your commute in ${aqData.locationName} (${profile.commuteMode}, ${profile.commuteDistanceKm} km) under ${metricLabel}, protective precautions are recommended to reduce roadside PM2.5 inhalation.`;
    if (profile.commuteMode === 'twoWheeler' || profile.commuteMode === 'walkCycle') {
      keyActions.push('Wear a certified, tight-sealing N95 / FFP2 respirator over nose and chin.');
      keyActions.push('Close helmet visor or wear wrap-around eye protection against coarse road dust.');
      keyActions.push('Avoid idling directly behind diesel buses or heavy trucks at traffic junctions.');
    } else if (profile.commuteMode === 'car' || profile.commuteMode === 'carpool') {
      keyActions.push('Keep car AC set strictly to "Internal Recirculation" on congested arterial stretches.');
      keyActions.push('Inspect and replace cabin particulate filters regularly during winter smog months.');
    } else {
      keyActions.push('Prefer enclosed Metro coaches over open roadside auto/two-wheeler legs where practical.');
    }
    affectedMembers.push('Daily commuters in the family');
    scientificReasoning =
      'On-road particulate concentrations near tailpipe height often exceed neighborhood rooftop or gridded averages due to direct exhaust plumes and resuspended road dust.';
    limitations = `Cloth and loose surgical masks leak fine PM2.5 around edges; a tight-fitting N95/FFP2 respirator is required for meaningful particulate filtration.${freshnessSuffix}`;
  }
  // 4. Bedroom purifier & indoor air hacks
  else if (query.includes('bedroom') || query.includes('purifier') || query.includes('indoor') || query.includes('plant')) {
    answer = `Under current ${metricLabel} in ${aqData.locationName}, the highest-impact indoor steps are source elimination, bedroom sealing, and properly sized HEPA filtration.`;
    keyActions.push('Run HEPA filtration in closed sleeping rooms before bedtime for cleaner overnight air.');
    keyActions.push('Eliminate indoor mosquito coils and incense sticks (agarbatti); burn coils/dhoop only outdoors or use non-combustion alternatives.');
    keyActions.push('Use wet or microfiber mopping rather than dry sweeping so settled dust stays trapped.');
    keyActions.push('Do not rely on indoor houseplants to filter PM2.5; plants do not replace mechanical HEPA filtration.');
    affectedMembers.push('All household members');
    scientificReasoning =
      'Controlling combustion indoors and running enclosed HEPA filtration lowers sustained overnight PM2.5 exposure during 7–8 hours of sleep.';
    limitations = `Keeping doors open reduces effective clean air delivery inside the room because contaminated hall air continually enters.${freshnessSuffix}`;
  }
  // 5. Default contextual consultation
  else {
    const pmStatement = pm25 !== null ? `, with PM2.5 estimated at ${pm25} µg/m³` : '';
    answer = `VayuSathi AI reviewed ${aqData.locationName} (${metricLabel}${pmStatement}) for ${profile.name} (${profile.memberCount} members${profile.hasChildren ? ', children' : ''}${profile.hasElderly ? ', seniors' : ''}).`;
    keyActions.push('Limit prolonged outdoor exertion during morning and evening smog accumulation periods.');
    keyActions.push('Keep asthma/respiratory medication accessible if any family member has airway sensitivity.');
    keyActions.push('Use closed-cabin or Metro transit and tight-fitting N95/FFP2 masks during elevated pollution.');
    affectedMembers.push('All family members');
    scientificReasoning =
      aqi >= 201
        ? `Under CPCB ${category} conditions, fine particulates irritate airways and increase cardiopulmonary stress on prolonged exposure.`
        : `Even under ${category} conditions, localized traffic corridors and indoor combustion sources can create acute particulate spikes.`;
    limitations = `${aqData.spatialLimitation || 'Local microclimates near roads may differ from monitoring points.'}${freshnessSuffix}`;
  }

  return {
    answer,
    keyActions,
    affectedMembers,
    scientificReasoning,
    limitations,
    groundedDataUsed: grounded,
    mode: 'deterministic-fallback',
    modelUsed: 'VayuSathi Deterministic Expert Engine (Offline Mode)',
  };
}
