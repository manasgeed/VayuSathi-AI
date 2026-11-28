import { IAirQualityProvider } from './types';
import { OpenMeteoProvider } from './open-meteo';
import { WaqiProvider } from './waqi';
import { AirQualityData } from '../aqi/types';

interface CachedEntry {
  data: AirQualityData;
  cachedAt: number;
}

// In-memory server-side cache ONLY for open-access numerical forecasts (Open-Meteo CAMS Global, CC BY 4.0).
// STRICT WAQI API TERMS COMPLIANCE:
// WAQI prohibits redistribution of cached or archived API data ("The data can not be redistributed as cached or archived data").
// Therefore, WAQI responses are NEVER read from cache or written to cache.
const cache = new Map<string, CachedEntry>();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes TTL for Open-Meteo model forecasts only

function isCacheableProvider(providerId: string): boolean {
  return providerId !== 'waqi';
}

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

    // Cache key uses rounded coords (~1 km precision) for open-access forecast models only
    const roundedLat = Math.round(lat * 100) / 100;
    const roundedLon = Math.round(lon * 100) / 100;
    const explicitProvider =
      preferredProvider && preferredProvider !== 'auto' ? preferredProvider : undefined;
    const targetProviderId =
      explicitProvider || (this.providers.get('waqi')?.isAvailable() ? 'waqi' : 'open-meteo');
    const cacheKey = `${targetProviderId}:${roundedLat}:${roundedLon}`;

    if (!bypassCache && isCacheableProvider(targetProviderId)) {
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

      // Only cache non-WAQI open-access model forecasts; never cache WAQI ground telemetry
      if (isCacheableProvider(provider.id) && result.dataType !== 'ground-station-observation') {
        cache.set(cacheKey, {
          data: result,
          cachedAt: Date.now(),
        });
      }

      // Attach regional 24-hour Open-Meteo CAMS forecast trajectory when using point WAQI feed
      // (strictly non-fatal and cached only under open-meteo key)
      if (!result.hourlyForecast && provider.id === 'waqi') {
        try {
          const camsKey = `open-meteo:${roundedLat}:${roundedLon}`;
          const cachedCams = !bypassCache ? cache.get(camsKey) : undefined;
          if (cachedCams && Date.now() - cachedCams.cachedAt < CACHE_TTL_MS && cachedCams.data.hourlyForecast) {
            result.hourlyForecast = cachedCams.data.hourlyForecast;
          } else {
            const openMeteo = this.providers.get('open-meteo')!;
            const camsData = await Promise.race([
              openMeteo.fetchAirQuality(lat, lon, locationName),
              new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500)),
            ]);
            if (camsData) {
              cache.set(camsKey, { data: camsData, cachedAt: Date.now() });
              if (camsData.hourlyForecast) {
                result.hourlyForecast = camsData.hourlyForecast;
              }
            }
          }
        } catch {
          // Non-fatal if forecast trajectory fetch times out
        }
      }

      return {
        data: result,
        isFromCache: false,
        providerUsed: provider.id,
      };
    } catch (err: unknown) {
      // If WAQI failed or returned an upstream error, fallback cleanly to Open-Meteo CAMS Global forecast
      if (targetProviderId !== 'open-meteo') {
        const fallback = this.providers.get('open-meteo')!;
        const fallbackKey = `open-meteo:${roundedLat}:${roundedLon}`;
        if (!bypassCache) {
          const cachedFallback = cache.get(fallbackKey);
          if (cachedFallback && Date.now() - cachedFallback.cachedAt < CACHE_TTL_MS) {
            return {
              data: cachedFallback.data,
              isFromCache: true,
              providerUsed: 'open-meteo (fallback)',
            };
          }
        }
        const fallbackResult = await fallback.fetchAirQuality(lat, lon, locationName);
        cache.set(fallbackKey, {
          data: fallbackResult,
          cachedAt: Date.now(),
        });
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
