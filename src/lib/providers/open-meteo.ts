// ============================================================
// src/lib/providers/open-meteo.ts
// Open-Meteo Copernicus CAMS Global (~45 km grid) numerical forecast provider
// ============================================================

import { IAirQualityProvider } from './types';
import { AirQualityData } from '../aqi/types';
import { extractHourlyForecast } from './openMeteoUtils';
import {
  mapOpenMeteoPayload,
  OpenMeteoCurrentPayload,
  parseOpenMeteoWeather,
} from './openMeteoMapper';

export { extractHourlyForecast };

/**
 * Open-Meteo Copernicus CAMS Global (~45 km grid) numerical forecast provider.
 */
export class OpenMeteoProvider implements IAirQualityProvider {
  readonly id = 'open-meteo';
  readonly displayName = 'Open-Meteo & Copernicus CAMS Global (ECMWF)';
  readonly attribution = 'Copernicus Atmosphere Monitoring Service (CAMS Global IFS-AER) & Open-Meteo';
  readonly website = 'https://open-meteo.com/en/docs/air-quality-api';

  isAvailable(): boolean {
    return true;
  }

  async fetchAirQuality(
    lat: number,
    lon: number,
    locationName?: string
  ): Promise<AirQualityData> {
    const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,european_aqi,us_aqi&hourly=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone&timezone=Asia%2FKolkata`;
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=Asia%2FKolkata`;
    const retrievalTime = new Date().toISOString();

    const [aqRes, weatherRes] = await Promise.allSettled([
      fetch(aqUrl, { next: { revalidate: 300 } }),
      fetch(weatherUrl, { next: { revalidate: 300 } }),
    ]);

    if (aqRes.status !== 'fulfilled' || !aqRes.value.ok) {
      throw new Error(
        `Failed to fetch air quality data from Open-Meteo: ${
          aqRes.status === 'fulfilled' ? aqRes.value.statusText : aqRes.reason
        }`
      );
    }

    const aqJson = (await aqRes.value.json()) as {
      current?: OpenMeteoCurrentPayload;
      hourly?: { time?: string[]; pm2_5?: Array<number | null>; pm10?: Array<number | null> };
    };
    if (!aqJson.current) {
      throw new Error('Open-Meteo response did not contain current readings.');
    }

    const weather = await parseOpenMeteoWeather(weatherRes);
    return mapOpenMeteoPayload({
      current: aqJson.current,
      hourly: aqJson.hourly,
      weather,
      lat,
      lon,
      locationName,
      retrievalTime,
      providerName: this.displayName,
      providerWebsite: this.website,
    });
  }
}
