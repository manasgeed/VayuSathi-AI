// ============================================================
// src/lib/providers/openMeteoUtils.ts
// Open-Meteo hourly CAMS array parser and WMO weather descriptions
// ============================================================

import { AirQualityData } from '../aqi/types';

/**
 * Extracts 24-hour particulate trajectory points from Open-Meteo hourly CAMS arrays.
 */
export function extractHourlyForecast(
  hourlyJson:
    | {
        time?: string[];
        pm2_5?: Array<number | null>;
        pm10?: Array<number | null>;
      }
    | undefined,
  currentTimeStr?: string
): AirQualityData['hourlyForecast'] {
  if (!hourlyJson || !Array.isArray(hourlyJson.time) || !Array.isArray(hourlyJson.pm2_5)) {
    return undefined;
  }

  let startIdx = 0;
  if (currentTimeStr) {
    const curHourPrefix = currentTimeStr.slice(0, 13);
    const matchIdx = hourlyJson.time.findIndex((t) => t.startsWith(curHourPrefix));
    if (matchIdx >= 0) startIdx = matchIdx;
  }

  const points: NonNullable<AirQualityData['hourlyForecast']>['points'] = [];
  const endIdx = Math.min(hourlyJson.time.length, startIdx + 24);

  for (let i = startIdx; i < endIdx; i++) {
    const rawTime = hourlyJson.time[i];
    const pm25Val = hourlyJson.pm2_5[i];
    const pm10Val = hourlyJson.pm10?.[i];
    if (
      typeof rawTime === 'string' &&
      typeof pm25Val === 'number' &&
      !isNaN(pm25Val) &&
      pm25Val >= 0
    ) {
      const hourPart = rawTime.slice(11, 16) || rawTime;
      points.push({
        timeIso: `${rawTime}:00+05:30`,
        hourLabel: hourPart,
        pm25: Math.round(pm25Val * 10) / 10,
        pm10:
          typeof pm10Val === 'number' && !isNaN(pm10Val) && pm10Val >= 0
            ? Math.round(pm10Val * 10) / 10
            : Math.round(pm25Val * 1.6 * 10) / 10,
      });
    }
  }

  if (points.length < 3) {
    return undefined;
  }

  return {
    source: 'Copernicus CAMS Global (via Open-Meteo)',
    spatialResolution: '~45 km (0.4°) Grid Forecast',
    points,
  };
}

const WMO_WEATHER_LABELS: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast / Smoggy haze',
  45: 'Fog / Inversion Smog',
  48: 'Fog / Inversion Smog',
  51: 'Drizzle',
  53: 'Drizzle',
  55: 'Drizzle',
  61: 'Rain',
  63: 'Rain',
  65: 'Rain',
  71: 'Snow',
  73: 'Snow',
  75: 'Snow',
  80: 'Rain showers',
  81: 'Rain showers',
  82: 'Rain showers',
  95: 'Thunderstorm',
};

/**
 * Maps WMO weather code into concise atmospheric description.
 */
export function getWeatherDescription(code: number): string {
  return WMO_WEATHER_LABELS[code] || 'Moderate weather';
}
