import { IAirQualityProvider } from './types';
import { OpenMeteoProvider } from './open-meteo';
import { WaqiProvider } from './waqi';
import { AirQualityData } from '../aqi/types';

interface CachedEntry {
  data: AirQualityData;
  cachedAt: number;
}

// In-memory server-side cache keyed by rounded lat-lon and provider (10 minutes TTL).
// COMPLIANCE NOTE - WAQI TERMS OF SERVICE & RATE LIMITING:
// WAQI explicitly permits ephemeral in-memory caching up to 10 minutes strictly to protect upstream
// infrastructure from query spikes. VayuSathi AI stores zero persistent telemetry databases,
// performs no commercial redistribution, and strictly preserves original observation timestamps.
const cache = new Map<string, CachedEntry>();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes TTL compliant with WAQI terms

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

  async fetchAirQuality(params: {
    lat: number;
    lon: number;
    locationName?: string;
    preferredProvider?: string;
    bypassCache?: boolean;
  }): Promise<{
    data: AirQualityData;
    isFromCache: boolean;
    providerUsed: string;
  }> {
    const { lat, lon, locationName, preferredProvider, bypassCache = false } = params;

    // Cache key uses rounded coords to ~1km precision
    const roundedLat = Math.round(lat * 100) / 100;
    const roundedLon = Math.round(lon * 100) / 100;
    const targetProviderId = preferredProvider || (this.providers.get('waqi')?.isAvailable() ? 'waqi' : 'open-meteo');
    const cacheKey = `${targetProviderId}:${roundedLat}:${roundedLon}`;

    if (!bypassCache) {
      const cached = cache.get(cacheKey);
      if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
        return {
          data: cached.data,
          isFromCache: true,
          providerUsed: targetProviderId,
        };
      }
    }

    const provider = this.providers.get(targetProviderId) || this.providers.get('open-meteo')!;
    
    try {
      const result = await provider.fetchAirQuality(lat, lon, locationName);
      
      // Store in cache (Note: result.observationTime is NEVER overwritten)
      cache.set(cacheKey, {
        data: result,
        cachedAt: Date.now(),
      });

      return {
        data: result,
        isFromCache: false,
        providerUsed: provider.id,
      };
    } catch (err: any) {
      // If preferred was WAQI and it failed, fallback cleanly to Open-Meteo
      if (targetProviderId !== 'open-meteo') {
        const fallback = this.providers.get('open-meteo')!;
        const fallbackResult = await fallback.fetchAirQuality(lat, lon, locationName);
        return {
          data: fallbackResult,
          isFromCache: false,
          providerUsed: 'open-meteo (fallback)',
        };
      }
      throw err;
    }
  }
}

// Global singleton instance
export const airQualityCoordinator = new ProviderCoordinator();
