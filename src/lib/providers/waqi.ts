// ============================================================
// src/lib/providers/waqi.ts
// WAQI physical ground-station air quality provider (cache: no-store)
// ============================================================

import { IAirQualityProvider } from './types';
import { AirQualityData } from '../aqi/types';
import {
  assertStationWithinRadius,
  mapWaqiStationPayload,
  WaqiRawStationData,
} from './waqiMapper';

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
    if (!token) throw new Error('WAQI_API_TOKEN is not configured.');

    const url = `https://api.waqi.info/feed/geo:${lat};${lon}/?token=${encodeURIComponent(token)}`;
    const retrievalTime = new Date().toISOString();
    // STRICT WAQI COMPLIANCE: cache: 'no-store' disables Next.js Data Cache.
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`WAQI HTTP error: ${response.status} ${response.statusText}`);
    }

    const json = (await response.json()) as { status?: string; data?: WaqiRawStationData | string };
    if (json.status !== 'ok' || !json.data || typeof json.data === 'string') {
      const errDetail = typeof json.data === 'string' ? json.data : 'Unknown WAQI API error';
      throw new Error(`WAQI data error: ${errDetail}`);
    }

    assertStationWithinRadius(lat, lon, json.data.city?.geo);
    return mapWaqiStationPayload({
      data: json.data,
      lat,
      lon,
      locationName,
      retrievalTime,
      defaultWebsite: this.website,
    });
  }
}
