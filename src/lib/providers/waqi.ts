import { IAirQualityProvider } from './types';
import { AirQualityData, PollutantKey, PollutantReading } from '../aqi/types';
import { calculateCpcbAqi, calculateSubIndex, evaluateFreshness } from '../aqi/cpcb';
import { POLLUTANT_METADATA, CPCB_CATEGORIES } from '../aqi/constants';

export class WaqiProvider implements IAirQualityProvider {
  readonly id = 'waqi';
  readonly displayName = 'World Air Quality Index (WAQI) / Ground Monitoring Stations';
  readonly attribution = 'Central Pollution Control Board (CPCB) / State PCBs via WAQI Project';
  readonly website = 'https://waqi.info/';

  private token: string | undefined;

  constructor() {
    this.token = process.env.WAQI_API_TOKEN;
  }

  isAvailable(): boolean {
    return Boolean(this.token && this.token.trim().length > 0);
  }

  async fetchAirQuality(
    lat: number,
    lon: number,
    locationName?: string
  ): Promise<AirQualityData> {
    if (!this.token) {
      throw new Error('WAQI_API_TOKEN is not configured.');
    }

    const url = `https://api.waqi.info/feed/geo:${lat};${lon}/?token=${this.token}`;
    const retrievalTime = new Date().toISOString();

    const response = await fetch(url, { next: { revalidate: 300 } });
    if (!response.ok) {
      throw new Error(`WAQI HTTP error: ${response.statusText}`);
    }

    const json = await response.json();
    if (json.status !== 'ok' || !json.data) {
      throw new Error(`WAQI data error: ${json.data || 'Unknown error'}`);
    }

    const data = json.data;
    const iaqi = data.iaqi || {};

    const rawPm25 = iaqi.pm25?.v;
    const rawPm10 = iaqi.pm10?.v;
    const rawNo2 = iaqi.no2?.v;
    const rawSo2 = iaqi.so2?.v;
    const rawCo = iaqi.co?.v; // note: WAQI iaqi.co is typically in mg/m³
    const rawO3 = iaqi.o3?.v;

    // Inspect official agency attributions from WAQI payload
    const attributions: Array<{ url?: string; name?: string }> = Array.isArray(data.attributions)
      ? data.attributions
      : [];
    const attributionNames = attributions.map((a) => a.name || '').filter(Boolean);
    const isCpcbOrigin = attributionNames.some((n) => /CPCB|Central Pollution Control Board/i.test(n));
    const isSpcbOrigin = attributionNames.some((n) => /Pollution Control|DPCC|MPCB|UPPCB|KSPCB|TNPCB|WBPCB|RSPCB/i.test(n));

    const originatingAgency = isCpcbOrigin
      ? 'Central Pollution Control Board (CPCB)'
      : isSpcbOrigin
      ? attributionNames.find((n) => /Pollution Control|DPCC|MPCB/i.test(n)) || 'State Pollution Control Board'
      : (attributionNames[0] || 'Local Ground Monitoring Agency');

    const attributionText = `${originatingAgency} via World Air Quality Index (WAQI) Project`;

    // Calculate Indian CPCB NAQI for Ground Station Data
    const calculatedAqi = calculateCpcbAqi(
      {
        pm25: typeof rawPm25 === 'number' ? rawPm25 : undefined,
        pm10: typeof rawPm10 === 'number' ? rawPm10 : undefined,
        no2: typeof rawNo2 === 'number' ? rawNo2 : undefined,
        so2: typeof rawSo2 === 'number' ? rawSo2 : undefined,
        co: typeof rawCo === 'number' ? rawCo : undefined,
        o3: typeof rawO3 === 'number' ? rawO3 : undefined,
      },
      {
        isGroundStation: true,
        hasSufficientAveraging: true,
      }
    );

    const buildReading = (
      key: PollutantKey,
      concentration: number | undefined,
      unit: 'µg/m³' | 'mg/m³'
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
        concentration:
          unit === 'mg/m³' ? Math.round(concentration * 100) / 100 : Math.round(concentration * 10) / 10,
        unit,
        averagingPeriod: meta.averagingPeriod,
        averagingNote: 'Continuous ground monitor telemetry stream.',
        subIndex: sub ? sub.subIndex : null,
        category: sub ? sub.category : null,
        healthImpact: sub ? CPCB_CATEGORIES[sub.category].healthStatement : 'No sub-index available.',
      };
    };

    const pollutants: Record<PollutantKey, PollutantReading | null> = {
      pm25: buildReading('pm25', rawPm25, 'µg/m³'),
      pm10: buildReading('pm10', rawPm10, 'µg/m³'),
      no2: buildReading('no2', rawNo2, 'µg/m³'),
      so2: buildReading('so2', rawSo2, 'µg/m³'),
      co: buildReading('co', rawCo, 'mg/m³'),
      o3: buildReading('o3', rawO3, 'µg/m³'),
      nh3: null,
    };

    const observationIso = data.time?.iso || new Date().toISOString();
    const freshness = evaluateFreshness(observationIso, retrievalTime);

    return {
      id: `cpcb-ground-${data.idx || Date.now()}`,
      provider: originatingAgency,
      providerWebsite: attributions[0]?.url || this.website,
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
        'Point measurement from physical in-situ continuous ambient air quality monitoring station (CAAQMS); reflects local microclimate at intake height (~3-10m).',
      observationTime: observationIso,
      retrievalTime,
      freshnessStatus: freshness.status,
      freshnessNote: freshness.note,
      calculatedAqi,
      providerReportedAqi: typeof data.aqi === 'number'
        ? {
            value: data.aqi,
            scaleName: 'WAQI Instantaneous Index',
            note: 'Reported directly by WAQI station feed. Compare with CPCB NAQI calculated by VayuSathi.',
          }
        : undefined,
      pollutants,
      weather: iaqi.t?.v !== undefined || iaqi.h?.v !== undefined
        ? {
            temperatureC: iaqi.t?.v,
            relativeHumidityPct: iaqi.h?.v,
            windSpeedKmph: iaqi.w?.v ? iaqi.w.v * 3.6 : undefined,
          }
        : undefined,
    };
  }
}
