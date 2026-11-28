import {
  AirQualityData,
  CpcbCategory,
  EnvironmentalAvailabilityState,
} from './types';

/**
 * Safely extracts available environmental AQI/PM2.5 metrics without fabricating fake defaults (0, 50, 100, Good, Moderate).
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
  const officialAqi = cpcb.officialAqi;
  const indicativeAqi = cpcb.indicativeIndex ?? cpcb.provisionalAqi;
  const aqi = officialAqi ?? indicativeAqi ?? null;
  const category =
    (officialAqi !== null ? cpcb.officialCategory : cpcb.indicativeCategory ?? cpcb.provisionalCategory) ??
    null;

  const pm25 =
    aqData.pollutants.pm25 && Number.isFinite(aqData.pollutants.pm25.concentration)
      ? aqData.pollutants.pm25.concentration
      : null;

  const isAvailable = !unavailableState && aqi !== null && category !== null;

  return {
    aqi: unavailableState ? null : aqi,
    category: unavailableState ? null : category,
    pm25,
    isOfficial: !unavailableState && officialAqi !== null && cpcb.isOfficialRegulatory,
    isAvailable,
    indexLabel: cpcb.indexTypeLabel,
  };
}

/**
 * Constructs an explicit, non-fabricated unavailable state payload when location coordinates,
 * minimum pollutant inputs, or external air-quality providers are unavailable.
 */
export function buildUnavailableAirQualityData(params: {
  state: Extract<
    EnvironmentalAvailabilityState,
    'insufficient-measurements' | 'location-unavailable' | 'provider-unavailable'
  >;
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

  const labelByState: Record<typeof params.state, string> = {
    'location-unavailable': 'Coordinates Unavailable for Postal Locality',
    'provider-unavailable': 'External Telemetry Providers Unavailable',
    'insufficient-measurements': 'Insufficient Pollutant Measurements',
  };

  return {
    id: `unavailable-${params.state}-${Date.now()}`,
    provider: params.provider || labelByState[params.state],
    attributionText: 'Live telemetry unavailable — verify local CPCB Sameer app or retry shortly',
    dataType: 'unavailable',
    stationName: labelByState[params.state],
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
    calculatedAqi: {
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
      subIndices: {
        pm25: null,
        pm10: null,
        no2: null,
        so2: null,
        co: null,
        o3: null,
        nh3: null,
        pb: null,
      },
      meetsOfficialCriteria: false,
      criteriaExplanation: params.reason,
      calculatedAt: nowIso,
    },
    pollutants: {
      pm25: null,
      pm10: null,
      no2: null,
      so2: null,
      co: null,
      o3: null,
      nh3: null,
      pb: null,
    },
  };
}
