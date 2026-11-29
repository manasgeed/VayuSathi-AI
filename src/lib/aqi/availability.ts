// ============================================================
// src/lib/aqi/availability.ts
// Safe telemetry metric extractor and explicit unavailable state builder
// (Zero fabricated 0, 50, 100, Good, or Moderate fallbacks)
// ============================================================

import {
  AirQualityData,
  CpcbCalculationResult,
  CpcbCategory,
  EnvironmentalAvailabilityState,
  PollutantKey,
} from './types';

type UnavailableState = Extract<
  EnvironmentalAvailabilityState,
  'insufficient-measurements' | 'location-unavailable' | 'provider-unavailable'
>;

const EMPTY_SUB_INDICES: Record<PollutantKey, null> = {
  pm25: null,
  pm10: null,
  no2: null,
  so2: null,
  co: null,
  o3: null,
  nh3: null,
  pb: null,
};

const LABEL_BY_STATE: Record<UnavailableState, string> = {
  'location-unavailable': 'Coordinates Unavailable for Postal Locality',
  'provider-unavailable': 'External Telemetry Providers Unavailable',
  'insufficient-measurements': 'Insufficient Pollutant Measurements',
};

function buildEmptyCalculatedAqi(reason: string, calculatedAt: string): CpcbCalculationResult {
  return {
    officialAqi: null,
    officialCategory: null,
    indicativeIndex: null,
    indicativeCategory: null,
    aqi: null,
    category: null,
    provisionalAqi: null,
    provisionalCategory: null,
    isOfficialRegulatory: false,
    indexTypeLabel: 'Official CPCB NAQI Unavailable (Insufficient Criteria)',
    prominentPollutant: null,
    subIndices: { ...EMPTY_SUB_INDICES },
    meetsOfficialCriteria: false,
    criteriaExplanation: reason,
    calculatedAt,
  };
}

/**
 * Safely extracts available AQI/PM2.5 metrics without substituting fabricated numeric defaults.
 */
export function extractSafeAqiMetric(aqData: AirQualityData): {
  aqi: number | null;
  category: CpcbCategory | null;
  pm25: number | null;
  isOfficial: boolean;
  isAvailable: boolean;
  indexLabel: string;
} {
  const unavailableState =
    aqData.dataType === 'unavailable' ||
    aqData.freshnessStatus === 'insufficient-measurements' ||
    aqData.freshnessStatus === 'location-unavailable' ||
    aqData.freshnessStatus === 'provider-unavailable';

  const cpcb = aqData.calculatedAqi;
  const aqi = cpcb.officialAqi ?? cpcb.indicativeIndex ?? cpcb.provisionalAqi ?? null;
  const category =
    (cpcb.officialAqi !== null
      ? cpcb.officialCategory
      : cpcb.indicativeCategory ?? cpcb.provisionalCategory) ?? null;

  const pm25 =
    aqData.pollutants.pm25 && Number.isFinite(aqData.pollutants.pm25.concentration)
      ? aqData.pollutants.pm25.concentration
      : null;

  return {
    aqi: unavailableState ? null : aqi,
    category: unavailableState ? null : category,
    pm25,
    isOfficial: !unavailableState && cpcb.officialAqi !== null && cpcb.isOfficialRegulatory,
    isAvailable: !unavailableState && aqi !== null && category !== null,
    indexLabel: cpcb.indexTypeLabel,
  };
}

/**
 * Builds an explicit non-fabricated unavailable payload when telemetry cannot be retrieved.
 */
export function buildUnavailableAirQualityData(params: {
  state: UnavailableState;
  locationName: string;
  latitude?: number | null;
  longitude?: number | null;
  reason: string;
  provider?: string;
}): AirQualityData {
  const nowIso = new Date().toISOString();
  const hasCoords =
    typeof params.latitude === 'number' &&
    Number.isFinite(params.latitude) &&
    typeof params.longitude === 'number' &&
    Number.isFinite(params.longitude);

  return {
    id: `unavailable-${params.state}-${Date.now()}`,
    provider: params.provider || LABEL_BY_STATE[params.state],
    attributionText: 'Live telemetry unavailable — verify local CPCB Sameer app or retry shortly',
    dataType: 'unavailable',
    stationName: LABEL_BY_STATE[params.state],
    locationName: params.locationName,
    coordinates: {
      latitude: hasCoords ? (params.latitude as number) : 0,
      longitude: hasCoords ? (params.longitude as number) : 0,
    },
    spatialResolution: 'Unavailable',
    spatialLimitation: params.reason,
    observationTime: nowIso,
    retrievalTime: nowIso,
    freshnessStatus: params.state,
    freshnessNote: params.reason,
    calculatedAqi: buildEmptyCalculatedAqi(params.reason, nowIso),
    pollutants: { ...EMPTY_SUB_INDICES },
  };
}
