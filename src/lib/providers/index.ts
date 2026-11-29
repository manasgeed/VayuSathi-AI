// ============================================================
// src/lib/providers/index.ts
// Coordinated multi-provider environmental telemetry dispatcher
// (WAQI live cache:no-store + 10-minute Copernicus CAMS cache fallback)
// ============================================================

import { IAirQualityProvider } from './types';
import { OpenMeteoProvider } from './open-meteo';
import { WaqiProvider } from './waqi';
import { AirQualityData } from '../aqi/types';

interface CachedEntry {
  data: AirQualityData;
  cachedAt: number;
}

// STRICT WAQI COMPLIANCE: only open-access forecast feeds (Open-Meteo CAMS) are cached.
const cache = new Map<string, CachedEntry>();
const CACHE_TTL_MS = 10 * 60 * 1000;

function isCacheableProvider(providerId: string): boolean {
  return providerId !== 'waqi';
}

function getValidCached(cacheKey: string, bypassCache: boolean): AirQualityData | null {
  if (bypassCache) return null;
  const entry = cache.get(cacheKey);
  return entry && Date.now() - entry.cachedAt < CACHE_TTL_MS ? entry.data : null;
}

/**
 * Coordinates ground monitoring (WAQI) and Copernicus CAMS forecast fallback.
 */
export class ProviderCoordinator {
  private providers: Map<string, IAirQualityProvider> = new Map();

  constructor() {
    const openMeteo = new OpenMeteoProvider();
    const waqi = new WaqiProvider();
    this.providers.set(openMeteo.id, openMeteo);
    this.providers.set(waqi.id, waqi);
  }

  getAvailableProviders(): { id: string; name: string; isAvailable: boolean; attribution: string }[] {
    return Array.from(this.providers.values()).map((p) => ({
      id: p.id,
      name: p.displayName,
      isAvailable: p.isAvailable(),
      attribution: p.attribution,
    }));
  }

  private async attachCamsHourlyTrajectory(
    result: AirQualityData,
    lat: number,
    lon: number,
    roundedKey: string,
    locationName: string | undefined,
    bypassCache: boolean
  ): Promise<void> {
    if (result.hourlyForecast) return;
    const cachedCams = getValidCached(roundedKey, bypassCache);
    if (cachedCams?.hourlyForecast) {
      result.hourlyForecast = cachedCams.hourlyForecast;
      return;
    }

    try {
      const openMeteo = this.providers.get('open-meteo')!;
      const camsData = await Promise.race([
        openMeteo.fetchAirQuality(lat, lon, locationName),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500)),
      ]);
      if (!camsData) return;
      cache.set(roundedKey, { data: camsData, cachedAt: Date.now() });
      if (camsData.hourlyForecast) result.hourlyForecast = camsData.hourlyForecast;
    } catch {
      // Non-fatal if regional hourly trajectory times out
    }
  }

  private async fetchOpenMeteoFallback(
    lat: number,
    lon: number,
    fallbackKey: string,
    locationName: string | undefined,
    bypassCache: boolean
  ) {
    const cachedFallback = getValidCached(fallbackKey, bypassCache);
    if (cachedFallback) {
      return { data: cachedFallback, isFromCache: true, providerUsed: 'open-meteo (fallback)' };
    }
    const fallback = this.providers.get('open-meteo')!;
    const fallbackResult = await fallback.fetchAirQuality(lat, lon, locationName);
    cache.set(fallbackKey, { data: fallbackResult, cachedAt: Date.now() });
    return { data: fallbackResult, isFromCache: false, providerUsed: 'open-meteo (fallback)' };
  }

  async fetchAirQuality(params: {
    lat: number;
    lon: number;
    locationName?: string;
    preferredProvider?: string;
    bypassCache?: boolean;
  }): Promise<{ data: AirQualityData; isFromCache: boolean; providerUsed: string }> {
    const { lat, lon, locationName, preferredProvider, bypassCache = false } = params;
    const rLat = Math.round(lat * 100) / 100;
    const rLon = Math.round(lon * 100) / 100;
    const explicit = preferredProvider && preferredProvider !== 'auto' ? preferredProvider : undefined;
    const targetId = explicit || (this.providers.get('waqi')?.isAvailable() ? 'waqi' : 'open-meteo');
    const cacheKey = `${targetId}:${rLat}:${rLon}`;

    if (isCacheableProvider(targetId)) {
      const cached = getValidCached(cacheKey, bypassCache);
      if (cached) return { data: cached, isFromCache: true, providerUsed: targetId };
    }

    const provider = this.providers.get(targetId) || this.providers.get('open-meteo')!;
    try {
      const result = await provider.fetchAirQuality(lat, lon, locationName);
      if (isCacheableProvider(provider.id) && result.dataType !== 'ground-station-observation') {
        cache.set(cacheKey, { data: result, cachedAt: Date.now() });
      }
      if (provider.id === 'waqi') {
        await this.attachCamsHourlyTrajectory(result, lat, lon, `open-meteo:${rLat}:${rLon}`, locationName, bypassCache);
      }
      return { data: result, isFromCache: false, providerUsed: provider.id };
    } catch (err: unknown) {
      if (targetId !== 'open-meteo') {
        return this.fetchOpenMeteoFallback(lat, lon, `open-meteo:${rLat}:${rLon}`, locationName, bypassCache);
      }
      throw err;
    }
  }
}

export const airQualityCoordinator = new ProviderCoordinator();
