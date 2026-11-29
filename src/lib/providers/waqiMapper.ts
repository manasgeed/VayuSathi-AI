// ============================================================
// src/lib/providers/waqiMapper.ts
// Maps and validates WAQI station feeds against 50 km proximity guardrails
// and converts US-EPA particulate IAQIs into indicative CPCB estimates
// ============================================================

import { AirQualityData, PollutantKey, PollutantReading } from '../aqi/types';
import { calculateCpcbAqi, calculateSubIndex, evaluateFreshness } from '../aqi/cpcb';
import { CPCB_CATEGORIES, POLLUTANT_METADATA } from '../aqi/constants';
import {
  MAX_WAQI_STATION_DISTANCE_KM,
  calculateDistanceKm,
  invertUsEpaPm10Iaqi,
  invertUsEpaPm25Iaqi,
  resolveWaqiAttribution,
} from './waqiUtils';

export interface WaqiRawStationData {
  idx?: number;
  aqi?: number;
  time?: { iso?: string };
  city?: { name?: string; geo?: unknown[] };
  attributions?: Array<{ url?: string; name?: string }>;
  iaqi?: Record<string, { v?: number } | undefined>;
}

/**
 * Enforces the 50 km maximum radial proximity guard against misrouted stations.
 */
export function assertStationWithinRadius(
  lat: number,
  lon: number,
  stationGeo: unknown[] | undefined
): void {
  if (!Array.isArray(stationGeo) || stationGeo.length < 2) return;
  const [stLat, stLon] = stationGeo;
  if (typeof stLat !== 'number' || typeof stLon !== 'number') return;
  if (!Number.isFinite(stLat) || !Number.isFinite(stLon)) return;

  const distanceKm = calculateDistanceKm(lat, lon, stLat, stLon);
  if (distanceKm > MAX_WAQI_STATION_DISTANCE_KM) {
    throw new Error(
      `WAQI resolved distant station (${Math.round(distanceKm)} km > ${MAX_WAQI_STATION_DISTANCE_KM} km radius); falling back to regional CAMS forecast.`
    );
  }
}

function buildInvertedReading(
  key: 'pm25' | 'pm10',
  concentration: number | undefined,
  sourceIaqi: number | undefined
): PollutantReading | null {
  if (concentration === undefined || isNaN(concentration) || concentration < 0) return null;
  const sub = calculateSubIndex(key, concentration);
  const meta = POLLUTANT_METADATA[key];
  return {
    key,
    name: meta.name,
    formula: meta.formula,
    concentration,
    unit: 'µg/m³',
    averagingPeriod: meta.averagingPeriod,
    averagingNote: `Estimated by inverting WAQI US-EPA IAQI (${sourceIaqi}) to µg/m³; not a raw 24-hr CPCB average.`,
    subIndex: sub ? sub.subIndex : null,
    category: sub ? sub.category : null,
    healthImpact: sub ? CPCB_CATEGORIES[sub.category].healthStatement : 'No sub-index available.',
  };
}

function extractWaqiWeather(iaqi: Record<string, { v?: number } | undefined>): AirQualityData['weather'] {
  if (iaqi.t?.v === undefined && iaqi.h?.v === undefined) return undefined;
  return {
    temperatureC: typeof iaqi.t?.v === 'number' ? Math.round(iaqi.t.v * 10) / 10 : undefined,
    relativeHumidityPct: typeof iaqi.h?.v === 'number' ? Math.round(iaqi.h.v) : undefined,
    windSpeedKmph: typeof iaqi.w?.v === 'number' ? Math.round(iaqi.w.v * 3.6 * 10) / 10 : undefined,
  };
}

function resolveStationCoords(stationGeo: unknown[] | undefined, lat: number, lon: number) {
  const validPair =
    Array.isArray(stationGeo) && typeof stationGeo[0] === 'number' && typeof stationGeo[1] === 'number';
  return {
    latitude: validPair ? (stationGeo[0] as number) : lat,
    longitude: validPair ? (stationGeo[1] as number) : lon,
  };
}

function buildProviderReportedAqi(aqi: number | undefined, cityName: string | undefined) {
  if (typeof aqi !== 'number') return undefined;
  return {
    value: aqi,
    scaleName: 'US EPA-scale AQI reported by WAQI',
    note: `Live reading reported directly by WAQI for ${cityName || 'station'} on the US EPA 0–500 scale (not Indian CPCB NAQI).`,
  };
}

function buildWaqiCalculatedAqi(estPm25: number | undefined, estPm10: number | undefined) {
  return calculateCpcbAqi(
    { pm25: estPm25, pm10: estPm10 },
    {
      isGroundStation: true,
      hasSufficientAveraging: false,
      nonRegulatoryLabel: 'Indicative CPCB Breakpoint Estimate (Ground Station US-EPA Proxy)',
      criteriaReasonOverride:
        'Verified physical ground station via WAQI, which reports a US EPA-scale AQI and pollutant-specific indices rather than raw 24-hr/8-hr CPCB concentrations (≥16 hrs). The reported US EPA-scale AQI is displayed separately alongside an indicative CPCB-breakpoint PM estimate.',
    }
  );
}

function resolveWaqiFreshness(
  calculatedAqi: ReturnType<typeof buildWaqiCalculatedAqi>,
  observationIso: string,
  retrievalTime: string
) {
  const hasParticulate =
    calculatedAqi.officialAqi !== null ||
    calculatedAqi.indicativeIndex !== null ||
    calculatedAqi.provisionalAqi !== null;
  const freshness = evaluateFreshness(observationIso, retrievalTime);
  return {
    freshnessStatus: hasParticulate ? freshness.status : ('insufficient-measurements' as const),
    freshnessNote: hasParticulate
      ? freshness.note
      : 'Station feed did not include usable PM2.5 or PM10 measurements for CPCB indicative calculation.',
  };
}

/**
 * Maps verified WAQI station JSON payload into VayuSathi telemetry structure.
 */
export function mapWaqiStationPayload(params: {
  data: WaqiRawStationData;
  lat: number;
  lon: number;
  locationName?: string;
  retrievalTime: string;
  defaultWebsite: string;
}): AirQualityData {
  const { data, lat, lon, locationName, retrievalTime, defaultWebsite } = params;
  const iaqi = data.iaqi || {};
  const attributions = Array.isArray(data.attributions) ? data.attributions : [];
  const { originatingAgency, attributionText, primaryAgencyUrl } = resolveWaqiAttribution(attributions, defaultWebsite);

  const estPm25 = typeof iaqi.pm25?.v === 'number' ? invertUsEpaPm25Iaqi(iaqi.pm25.v) : undefined;
  const estPm10 = typeof iaqi.pm10?.v === 'number' ? invertUsEpaPm10Iaqi(iaqi.pm10.v) : undefined;
  const calculatedAqi = buildWaqiCalculatedAqi(estPm25, estPm10);

  const pollutants: Record<PollutantKey, PollutantReading | null> = {
    pm25: buildInvertedReading('pm25', estPm25, iaqi.pm25?.v),
    pm10: buildInvertedReading('pm10', estPm10, iaqi.pm10?.v),
    no2: null, so2: null, co: null, o3: null, nh3: null, pb: null,
  };

  const observationIso = data.time?.iso || new Date().toISOString();
  const { freshnessStatus, freshnessNote } = resolveWaqiFreshness(calculatedAqi, observationIso, retrievalTime);
  const cityName = data.city?.name;

  return {
    id: `waqi-ground-${data.idx || Date.now()}`,
    provider: originatingAgency,
    providerWebsite: primaryAgencyUrl,
    attributionText,
    dataType: 'ground-station-observation',
    stationName: cityName || `${originatingAgency} Monitoring Station`,
    locationName: locationName || cityName || 'Local Area',
    coordinates: resolveStationCoords(data.city?.geo, lat, lon),
    spatialResolution: 'Point Sensor (< 50m)',
    spatialLimitation:
      'Point measurement from physical in-situ continuous ambient air quality monitoring station (CAAQMS) relayed via WAQI (no server caching/archiving). Reflects local microclimate at intake height.',
    observationTime: observationIso,
    retrievalTime,
    freshnessStatus,
    freshnessNote,
    calculatedAqi,
    providerReportedAqi: buildProviderReportedAqi(data.aqi, cityName),
    pollutants,
    weather: extractWaqiWeather(iaqi),
  };
}
