// ============================================================
// src/lib/ai/fallbackTopics.ts
// Domain-specific deterministic advice builders separated by topic
// ============================================================

import { AirQualityData, CpcbCategory } from '../aqi/types';
import { HouseholdProfile } from '../store/household';
import { AiAssistantResponse } from './types';

export interface FallbackContext {
  aqData: AirQualityData;
  profile: HouseholdProfile;
  aqi: number;
  category: CpcbCategory;
  pm25: number | null;
  metricLabel: string;
  freshnessSuffix: string;
  grounded: AiAssistantResponse['groundedDataUsed'];
}

/**
 * Generates explicit non-fabricated fallback when telemetry is missing or unavailable.
 */
export function buildUnavailableFallback(
  aqData: AirQualityData,
  profile: HouseholdProfile,
  grounded: AiAssistantResponse['groundedDataUsed']
): AiAssistantResponse {
  return {
    answer: `Environmental telemetry for ${aqData.locationName} is currently unavailable (${aqData.freshnessStatus}). Because local pollutant concentrations are not confirmed, VayuSathi AI will NOT assume the outdoor air is clean or safe. Take cautious winter-smog precautions for ${profile.name} until live station telemetry or model data is restored.`,
    keyActions: [
      'Avoid strenuous outdoor exercise for children, seniors, and sensitive members until air quality readings are verified.',
      'Keep windows closed if visible haze, roadside exhaust, or smoke is present nearby.',
      'Use a well-fitted N95/FFP2 mask on heavy-traffic urban commutes and check the official CPCB Sameer app.',
    ],
    affectedMembers: [
      profile.hasChildren || profile.hasElderly || profile.hasRespiratorySensitivity
        ? 'Vulnerable members (children, seniors, respiratory-sensitive residents)'
        : 'All household residents',
    ],
    scientificReasoning:
      'Substituting missing environmental telemetry with default safe values can expose sensitive airways to unmeasured PM2.5 smog episodes.',
    limitations: `${aqData.freshnessNote} ${aqData.calculatedAqi.criteriaExplanation}`.trim(),
    groundedDataUsed: grounded,
    mode: 'deterministic-fallback',
    modelUsed: 'VayuSathi Deterministic Expert Engine (Offline / Safe Fallback)',
  };
}

export function buildChildrenPlayResponse(ctx: FallbackContext): Omit<AiAssistantResponse, 'groundedDataUsed' | 'mode' | 'modelUsed'> {
  if (ctx.aqi >= 200) {
    return {
      answer: `Based on current ${ctx.metricLabel} for ${ctx.aqData.locationName}, children should NOT participate in vigorous outdoor play or sports today. Elevated ventilation during exercise increases particulate inhalation into developing lungs.`,
      keyActions: [
        'Cancel outdoor sports; substitute indoor stretching or activities inside a filtered room.',
        'Ensure children wear well-fitted pediatric N95/FFP2 respirators during school commutes.',
      ],
      affectedMembers: [ctx.profile.hasChildren ? `${ctx.profile.name}'s children` : 'All children'],
      scientificReasoning: `Children breathe higher volumes of air per kilogram of body weight than adults. In ${ctx.category} air${ctx.pm25 !== null ? ` (PM2.5 ${ctx.pm25} µg/m³)` : ''}, exertion shifts breathing from nasal filtration (nasal cilia) to deeper oral airway inhalation.`,
      limitations: `Outdoor particulate concentrations typically peak near morning and evening traffic/inversion hours.${ctx.freshnessSuffix}`,
    };
  }
  return {
    answer: `Light outdoor activity is lower risk today under current ${ctx.metricLabel} in ${ctx.aqData.locationName}${ctx.aqData.freshnessStatus === 'stale' ? ' — though readings are stale, so check visual haze first' : ''}. Keep exertion moderate and watch sensitive children closely.`,
    keyActions: [
      'Prefer midday daylight hours (roughly 12:00 PM – 04:00 PM) and stop before evening congestion.',
      'Keep rescue inhalers accessible for any child with asthma or dust sensitivity.',
    ],
    affectedMembers: ['School children'],
    scientificReasoning: 'Lower ambient particulate concentrations reduce acute bronchial irritation compared to Poor/Severe days, though traffic corridors still carry local spikes.',
    limitations: `Avoid play directly beside arterial roads or construction dust.${ctx.freshnessSuffix}`,
  };
}

export function buildWindowVentilationResponse(ctx: FallbackContext): Omit<AiAssistantResponse, 'groundedDataUsed' | 'mode' | 'modelUsed'> {
  if (ctx.aqi > 100 || ctx.aqData.freshnessStatus === 'stale') {
    return {
      answer: `Do NOT open windows right now for sustained cross-ventilation. Ambient outdoor telemetry in ${ctx.aqData.locationName} shows ${ctx.metricLabel}${ctx.aqData.freshnessStatus === 'stale' ? ' (with stale timestamp warning)' : ''}. Opening windows lets outdoor particulate pollution enter indoor living spaces.`,
      keyActions: [
        'Keep exterior windows and balcony doors closed.',
        ctx.profile.homeCharacteristics.hasAirPurifier
          ? 'Run your indoor HEPA purifier with bedroom doors closed and AC in recirculation mode if needed.'
          : 'Reduce indoor sources (no incense/coils; use kitchen exhaust) and seal obvious window drafts.',
        'If indoor rooms feel stuffy and visibility is clear, use only a brief 5–10 minute midday flush away from traffic.',
      ],
      affectedMembers: ['All household residents'],
      scientificReasoning: 'During winter boundary-layer stagnation, ambient fine particulates rapidly equilibrate indoors when windows remain open.',
      limitations: `Indoor CO2 can accumulate in tightly sealed rooms; use brief staggered air flushes if rooms feel stuffy.${ctx.freshnessSuffix}`,
    };
  }
  return {
    answer: `Brief natural ventilation is currently lower risk in ${ctx.aqData.locationName} (${ctx.metricLabel}). Open opposing windows for 15–20 minutes away from busy roads to refresh stale indoor air.`,
    keyActions: [
      'Cross-ventilate for 15–20 minutes and close windows before evening rush hour.',
      'Confirm no local waste burning or road dust is blowing toward the apartment before opening.',
    ],
    affectedMembers: ['All family members'],
    scientificReasoning: 'When outdoor particulates are within Good or Satisfactory bounds, short cross-ventilation dilutes indoor CO2, moisture, and cooking fumes.',
    limitations: `Close windows immediately if neighborhood smoke or dust increases.${ctx.freshnessSuffix}`,
  };
}

export function buildCommuteMaskResponse(ctx: FallbackContext): Omit<AiAssistantResponse, 'groundedDataUsed' | 'mode' | 'modelUsed'> {
  const mode = ctx.profile.commuteMode;
  const keyActions =
    mode === 'twoWheeler' || mode === 'walkCycle'
      ? [
          'Wear a certified, tight-sealing N95 / FFP2 respirator over nose and chin.',
          'Close helmet visor or wear wrap-around eye protection against coarse road dust.',
          'Avoid idling directly behind diesel buses or heavy trucks at traffic junctions.',
        ]
      : mode === 'car' || mode === 'carpool'
      ? [
          'Keep car AC set strictly to "Internal Recirculation" on congested arterial stretches.',
          'Inspect and replace cabin particulate filters regularly during winter smog months.',
        ]
      : ['Prefer enclosed Metro coaches over open roadside auto/two-wheeler legs where practical.'];

  return {
    answer: `For your commute in ${ctx.aqData.locationName} (${mode}, ${ctx.profile.commuteDistanceKm} km) under ${ctx.metricLabel}, protective precautions are recommended to reduce roadside PM2.5 inhalation.`,
    keyActions,
    affectedMembers: ['Daily commuters in the family'],
    scientificReasoning: 'On-road particulate concentrations near tailpipe height often exceed neighborhood rooftop or gridded averages due to direct exhaust plumes and resuspended road dust.',
    limitations: `Cloth and loose surgical masks leak fine PM2.5 around edges; a tight-fitting N95/FFP2 respirator is required for meaningful particulate filtration.${ctx.freshnessSuffix}`,
  };
}

export function buildIndoorPurifierResponse(ctx: FallbackContext): Omit<AiAssistantResponse, 'groundedDataUsed' | 'mode' | 'modelUsed'> {
  return {
    answer: `Under current ${ctx.metricLabel} in ${ctx.aqData.locationName}, the highest-impact indoor steps are source elimination, bedroom sealing, and properly sized HEPA filtration.`,
    keyActions: [
      'Run HEPA filtration in closed sleeping rooms before bedtime for cleaner overnight air.',
      'Eliminate indoor mosquito coils and incense sticks (agarbatti); burn coils/dhoop only outdoors or use non-combustion alternatives.',
      'Use wet or microfiber mopping rather than dry sweeping so settled dust stays trapped.',
      'Do not rely on indoor houseplants to filter PM2.5; plants do not replace mechanical HEPA filtration.',
    ],
    affectedMembers: ['All household members'],
    scientificReasoning: 'Controlling combustion indoors and running enclosed HEPA filtration lowers sustained overnight PM2.5 exposure during 7–8 hours of sleep.',
    limitations: `Keeping doors open reduces effective clean air delivery inside the room because contaminated hall air continually enters.${ctx.freshnessSuffix}`,
  };
}

export function buildGeneralConsultationResponse(ctx: FallbackContext): Omit<AiAssistantResponse, 'groundedDataUsed' | 'mode' | 'modelUsed'> {
  const pmStatement = ctx.pm25 !== null ? `, with PM2.5 estimated at ${ctx.pm25} µg/m³` : '';
  const memberNotes = `${ctx.profile.memberCount} members${ctx.profile.hasChildren ? ', children' : ''}${ctx.profile.hasElderly ? ', seniors' : ''}`;
  return {
    answer: `VayuSathi AI reviewed ${ctx.aqData.locationName} (${ctx.metricLabel}${pmStatement}) for ${ctx.profile.name} (${memberNotes}).`,
    keyActions: [
      'Limit prolonged outdoor exertion during morning and evening smog accumulation periods.',
      'Keep asthma/respiratory medication accessible if any family member has airway sensitivity.',
      'Use closed-cabin or Metro transit and tight-fitting N95/FFP2 masks during elevated pollution.',
    ],
    affectedMembers: ['All family members'],
    scientificReasoning:
      ctx.aqi >= 201
        ? `Under CPCB ${ctx.category} conditions, fine particulates irritate airways and increase cardiopulmonary stress on prolonged exposure.`
        : `Even under ${ctx.category} conditions, localized traffic corridors and indoor combustion sources can create acute particulate spikes.`,
    limitations: `${ctx.aqData.spatialLimitation || 'Local microclimates near roads may differ from monitoring points.'}${ctx.freshnessSuffix}`,
  };
}
