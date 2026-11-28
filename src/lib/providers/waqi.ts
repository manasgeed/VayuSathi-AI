import { IAirQualityProvider } from './types';
import { AirQualityData, PollutantKey, PollutantReading } from '../aqi/types';
import { calculateCpcbAqi, calculateSubIndex, evaluateFreshness } from '../aqi/cpcb';
import { POLLUTANT_METADATA, CPCB_CATEGORIES } from '../aqi/constants';
import {
  MAX_WAQI_STATION_DISTANCE_KM,
  calculateDistanceKm,
  invertUsEpaPm10Iaqi,
  invertUsEpaPm25Iaqi,
  resolveWaqiAttribution,
} from './waqiUtils';

/**
 * Physical ground-station air quality provider via WAQI (never server-cached).
 */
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
    const attributions: Array<{ url?: string; name?: string }> = Array.isArray(data.attributions)
      ? data.attributions
      : [];
    const { originatingAgency, attributionText, primaryAgencyUrl } = resolveWaqiAttribution(
      attributions,
      this.website
    );

    const estPm25 = typeof iaqi.pm25?.v === 'number' ? invertUsEpaPm25Iaqi(iaqi.pm25.v) : undefined;
    const estPm10 = typeof iaqi.pm10?.v === 'number' ? invertUsEpaPm10Iaqi(iaqi.pm10.v) : undefined;

    const calculatedAqi = calculateCpcbAqi(
      { pm25: estPm25, pm10: estPm10 },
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
    };

    const pollutants: Record<PollutantKey, PollutantReading | null> = {
      pm25: buildInvertedReading('pm25', estPm25, iaqi.pm25?.v),
      pm10: buildInvertedReading('pm10', estPm10, iaqi.pm10?.v),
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
      freshnessStatus: hasParticulateMeasurements ? freshness.status : 'insufficient-measurements',
      freshnessNote: hasParticulateMeasurements
        ? freshness.note
        : 'Station feed did not include usable PM2.5 or PM10 measurements for CPCB indicative calculation.',
      calculatedAqi,
      providerReportedAqi:
        typeof data.aqi === 'number'
          ? {
              value: data.aqi,
              scaleName: 'US EPA-scale AQI reported by WAQI',
              note: `Live reading reported directly by WAQI for ${data.city?.name || 'station'} on the US EPA 0–500 scale (not Indian CPCB NAQI).`,
            }
          : undefined,
      pollutants,
      weather:
        iaqi.t?.v !== undefined || iaqi.h?.v !== undefined
          ? {
              temperatureC: typeof iaqi.t?.v === 'number' ? Math.round(iaqi.t.v * 10) / 10 : undefined,
              relativeHumidityPct: typeof iaqi.h?.v === 'number' ? Math.round(iaqi.h.v) : undefined,
              windSpeedKmph: typeof iaqi.w?.v === 'number' ? Math.round(iaqi.w.v * 3.6 * 10) / 10 : undefined,
            }
          : undefined,
    };
  }
}
