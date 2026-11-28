import { IAirQualityProvider } from './types';
import { AirQualityData, PollutantKey, PollutantReading } from '../aqi/types';
import { calculateCpcbAqi, calculateSubIndex, evaluateFreshness } from '../aqi/cpcb';
import { POLLUTANT_METADATA, CPCB_CATEGORIES } from '../aqi/constants';

/**
 * Inverts a US EPA-scale pollutant-specific index (0-500) reported by WAQI `iaqi`
 * back into approximate concentration (µg/m³) for indicative CPCB breakpoint comparison.
 * Note: Generic WAQI feed payloads do not confirm a specific averaging formula for these indices,
 * so indices are described strictly as US EPA-scale AQI and pollutant-specific indices reported by WAQI.
 *
 * US EPA PM2.5 (2024 EPA Breakpoints, µg/m³):
 * 0-50: 0.0-9.0 | 51-100: 9.1-35.4 | 101-150: 35.5-55.4 | 151-200: 55.5-125.4
 * 201-300: 125.5-225.4 | 301-400: 225.5-325.4 | 401-500: 325.5-500.4
 */
function invertUsEpaPm25Iaqi(iaqi: number): number | undefined {
  if (typeof iaqi !== 'number' || isNaN(iaqi) || iaqi < 0) return undefined;
  const clamped = Math.min(500, iaqi);
  const ranges: Array<[number, number, number, number]> = [
    [0, 50, 0.0, 9.0],
    [51, 100, 9.1, 35.4],
    [101, 150, 35.5, 55.4],
    [151, 200, 55.5, 125.4],
    [201, 300, 125.5, 225.4],
    [301, 400, 225.5, 325.4],
    [401, 500, 325.5, 500.4],
  ];
  for (const [iLow, iHigh, cLow, cHigh] of ranges) {
    if (clamped <= iHigh) {
      return Math.round((cLow + ((clamped - iLow) / (iHigh - iLow)) * (cHigh - cLow)) * 10) / 10;
    }
  }
  return undefined;
}

/**
 * Inverts US EPA PM10 IAQI (0-500) back into approximate concentration (µg/m³).
 */
function invertUsEpaPm10Iaqi(iaqi: number): number | undefined {
  if (typeof iaqi !== 'number' || isNaN(iaqi) || iaqi < 0) return undefined;
  const clamped = Math.min(500, iaqi);
  const ranges: Array<[number, number, number, number]> = [
    [0, 50, 0, 54],
    [51, 100, 55, 154],
    [101, 150, 155, 254],
    [151, 200, 255, 354],
    [201, 300, 355, 424],
    [301, 400, 425, 504],
    [401, 500, 505, 604],
  ];
  for (const [iLow, iHigh, cLow, cHigh] of ranges) {
    if (clamped <= iHigh) {
      return Math.round((cLow + ((clamped - iLow) / (iHigh - iLow)) * (cHigh - cLow)) * 10) / 10;
    }
  }
  return undefined;
}

const MAX_WAQI_STATION_DISTANCE_KM = 50;

/**
 * Computes great-circle distance (km) between two WGS-84 coordinates.
 */
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export class WaqiProvider implements IAirQualityProvider {
  readonly id = 'waqi';
  readonly displayName = 'World Air Quality Index (WAQI) / Ground Monitoring Stations';
  readonly attribution = 'World Air Quality Index Project (waqi.info) & Originating Environmental Agencies';
  readonly website = 'https://waqi.info/';

  private getToken(): string | undefined {
    const token = process.env.WAQI_API_TOKEN?.trim();
    return token && token.length > 0 ? token : undefined;
  }

  isAvailable(): boolean {
    return Boolean(this.getToken());
  }

  async fetchAirQuality(
    lat: number,
    lon: number,
    locationName?: string
  ): Promise<AirQualityData> {
    const token = this.getToken();
    if (!token) {
      throw new Error('WAQI_API_TOKEN is not configured.');
    }

    const url = `https://api.waqi.info/feed/geo:${lat};${lon}/?token=${encodeURIComponent(token)}`;
    const retrievalTime = new Date().toISOString();

    // STRICT WAQI COMPLIANCE: cache: 'no-store' disables Next.js Data Cache.
    // WAQI Terms prohibit redistributing cached or archived API data.
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`WAQI HTTP error: ${response.status} ${response.statusText}`);
    }

    const json = await response.json();
    if (json.status !== 'ok' || !json.data) {
      const errDetail = typeof json.data === 'string' ? json.data : 'Unknown WAQI API error';
      throw new Error(`WAQI data error: ${errDetail}`);
    }

    const data = json.data;
    if (
      Array.isArray(data.city?.geo) &&
      data.city.geo.length >= 2 &&
      typeof data.city.geo[0] === 'number' &&
      typeof data.city.geo[1] === 'number' &&
      Number.isFinite(data.city.geo[0]) &&
      Number.isFinite(data.city.geo[1])
    ) {
      const distanceKm = calculateDistanceKm(lat, lon, data.city.geo[0], data.city.geo[1]);
      if (distanceKm > MAX_WAQI_STATION_DISTANCE_KM) {
        throw new Error(
          `WAQI resolved distant station (${Math.round(distanceKm)} km > ${MAX_WAQI_STATION_DISTANCE_KM} km radius); falling back to regional CAMS forecast.`
        );
      }
    }

    const iaqi = data.iaqi || {};

    // Extract originating agency attributions & WAQI attribution as mandated by WAQI Terms
    const attributions: Array<{ url?: string; name?: string }> = Array.isArray(data.attributions)
      ? data.attributions
      : [];
    const attributionNames = attributions.map((a) => (a.name || '').trim()).filter(Boolean);
    const nonWaqiNames = attributionNames.filter((n) => !/World Air Quality Index/i.test(n));

    const isCpcbOrigin = nonWaqiNames.some((n) => /CPCB|Central Pollution Control Board/i.test(n));
    const isSpcbOrigin = nonWaqiNames.some((n) =>
      /Pollution Control|DPCC|MPCB|UPPCB|KSPCB|TNPCB|WBPCB|RSPCB/i.test(n)
    );

    const originatingAgency =
      nonWaqiNames.length > 0
        ? nonWaqiNames.join(' & ')
        : isCpcbOrigin
        ? 'Central Pollution Control Board (CPCB)'
        : isSpcbOrigin
        ? 'State Pollution Control Board'
        : 'Local Environmental Monitoring Agency';

    const attributionText = `${originatingAgency} via World Air Quality Index Project (waqi.info)`;

    // WAQI `iaqi` values are US EPA-scale pollutant-specific indices (NOT raw µg/m³ or mg/m³ concentrations).
    // Invert particulate IAQI back to estimated µg/m³ so CPCB breakpoints never double-convert an index.
    const estPm25 = typeof iaqi.pm25?.v === 'number' ? invertUsEpaPm25Iaqi(iaqi.pm25.v) : undefined;
    const estPm10 = typeof iaqi.pm10?.v === 'number' ? invertUsEpaPm10Iaqi(iaqi.pm10.v) : undefined;

    // Because WAQI reports a US EPA-scale AQI and pollutant-specific indices rather than statutory 24-hr raw CPCB averages (>=16 hrs),
    // `officialAqi` remains null and an Indicative CPCB Breakpoint Estimate is reported alongside native US EPA-scale AQI.
    const calculatedAqi = calculateCpcbAqi(
      {
        pm25: estPm25,
        pm10: estPm10,
      },
      {
        isGroundStation: true,
        hasSufficientAveraging: false,
        nonRegulatoryLabel: 'Indicative CPCB Breakpoint Estimate (Ground Station US-EPA Proxy)',
        criteriaReasonOverride:
          'Verified physical ground station via WAQI, which reports a US EPA-scale AQI and pollutant-specific indices rather than raw 24-hr/8-hr CPCB concentrations (≥16 hrs). The reported US EPA-scale AQI is displayed separately alongside an indicative CPCB-breakpoint PM estimate.',
      }
    );

    const buildInvertedReading = (
      key: 'pm25' | 'pm10',
      concentration: number | undefined,
      sourceIaqi: number | undefined
    ): PollutantReading | null => {
      if (concentration === undefined || isNaN(concentration) || concentration < 0) {
        return null;
      }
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
    };

    const pollutants: Record<PollutantKey, PollutantReading | null> = {
      pm25: buildInvertedReading('pm25', estPm25, iaqi.pm25?.v),
      pm10: buildInvertedReading('pm10', estPm10, iaqi.pm10?.v),
      // Gaseous WAQI iaqi values are US-EPA pollutant-specific indices (ppm/ppb); omitted here to avoid mixed-scale unit errors.
      // Pb is Unmonitored in WAQI feeds and must never be calculated from non-24-hour instantaneous indices.
      no2: null,
      so2: null,
      co: null,
      o3: null,
      nh3: null,
      pb: null,
    };

    const hasParticulateMeasurements =
      calculatedAqi.officialAqi !== null ||
      calculatedAqi.indicativeIndex !== null ||
      calculatedAqi.provisionalAqi !== null;
    const observationIso = data.time?.iso || new Date().toISOString();
    const freshness = evaluateFreshness(observationIso, retrievalTime);
    const effectiveFreshnessStatus = hasParticulateMeasurements
      ? freshness.status
      : 'insufficient-measurements';
    const effectiveFreshnessNote = hasParticulateMeasurements
      ? freshness.note
      : 'Station feed did not include usable PM2.5 or PM10 measurements for CPCB indicative calculation.';

    const primaryAgencyUrl =
      attributions.find((a) => a.url && !/waqi\.info/i.test(a.url))?.url || this.website;

    return {
      id: `waqi-ground-${data.idx || Date.now()}`,
      provider: originatingAgency,
      providerWebsite: primaryAgencyUrl,
      attributionText,
      dataType: 'ground-station-observation',
      stationName: data.city?.name || `${originatingAgency} Monitoring Station`,
      locationName: locationName || data.city?.name || 'Local Area',
      coordinates: {
        latitude: data.city?.geo ? data.city.geo[0] : lat,
        longitude: data.city?.geo ? data.city.geo[1] : lon,
      },
      spatialResolution: 'Point Sensor (< 50m)',
      spatialLimitation:
        'Point measurement from physical in-situ continuous ambient air quality monitoring station (CAAQMS) relayed via WAQI (no server caching/archiving). Reflects local microclimate at intake height.',
      observationTime: observationIso,
      retrievalTime,
      freshnessStatus: effectiveFreshnessStatus,
      freshnessNote: effectiveFreshnessNote,
      calculatedAqi,
      providerReportedAqi: typeof data.aqi === 'number'
        ? {
            value: data.aqi,
            scaleName: 'US EPA-scale AQI reported by WAQI',
            note: `Live reading reported directly by WAQI for ${data.city?.name || 'station'} on the US EPA 0–500 scale (not Indian CPCB NAQI).`,
          }
        : undefined,
      pollutants,
      weather: iaqi.t?.v !== undefined || iaqi.h?.v !== undefined
        ? {
            temperatureC: typeof iaqi.t?.v === 'number' ? Math.round(iaqi.t.v * 10) / 10 : undefined,
            relativeHumidityPct: typeof iaqi.h?.v === 'number' ? Math.round(iaqi.h.v) : undefined,
            windSpeedKmph: typeof iaqi.w?.v === 'number' ? Math.round(iaqi.w.v * 3.6 * 10) / 10 : undefined,
          }
        : undefined,
    };
  }
}
