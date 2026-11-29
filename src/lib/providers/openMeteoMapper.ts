// ============================================================
// src/lib/providers/openMeteoMapper.ts
// Maps Copernicus CAMS atmospheric forecast & Open-Meteo meteorology
// responses into calibrated non-regulatory indicative CPCB telemetry
// ============================================================

import { AirQualityData, PollutantKey, PollutantReading } from '../aqi/types';
import { calculateCpcbAqi, calculateSubIndex, evaluateFreshness } from '../aqi/cpcb';
import { CPCB_CATEGORIES, POLLUTANT_METADATA } from '../aqi/constants';
import { extractHourlyForecast, getWeatherDescription } from './openMeteoUtils';

export interface OpenMeteoCurrentPayload {
  time: string;
  pm2_5?: number;
  pm10?: number;
  nitrogen_dioxide?: number;
  sulphur_dioxide?: number;
  carbon_monoxide?: number;
  ozone?: number;
  european_aqi?: number;
}

/**
 * Safely parses meteorology fields from settled Open-Meteo weather response.
 */
export async function parseOpenMeteoWeather(
  weatherResult: PromiseSettledResult<Response>
): Promise<AirQualityData['weather']> {
  if (weatherResult.status !== 'fulfilled' || !weatherResult.value.ok) return undefined;
  try {
    const wJson = (await weatherResult.value.json()) as {
      current?: {
        temperature_2m: number;
        relative_humidity_2m: number;
        wind_speed_10m: number;
        weather_code: number;
      };
    };
    if (!wJson.current) return undefined;
    return {
      temperatureC: Math.round(wJson.current.temperature_2m * 10) / 10,
      relativeHumidityPct: Math.round(wJson.current.relative_humidity_2m),
      windSpeedKmph: Math.round(wJson.current.wind_speed_10m * 10) / 10,
      weatherCodeDescription: getWeatherDescription(wJson.current.weather_code),
    };
  } catch {
    return undefined;
  }
}

function buildCamsReading(
  key: PollutantKey,
  concentration: number | undefined,
  unit: 'µg/m³' | 'mg/m³'
): PollutantReading | null {
  if (concentration === undefined || isNaN(concentration) || concentration < 0) return null;
  const sub = calculateSubIndex(key, concentration, {
    averagingPeriod: key === 'pb' ? 'Instantaneous/Hourly' : undefined,
  });
  const meta = POLLUTANT_METADATA[key];
  return {
    key,
    name: meta.name,
    formula: meta.formula,
    concentration: unit === 'mg/m³' ? Math.round(concentration * 100) / 100 : Math.round(concentration * 10) / 10,
    unit,
    averagingPeriod: meta.averagingPeriod,
    averagingNote: 'CAMS Global 3-hourly atmospheric composition forecast step.',
    subIndex: sub ? sub.subIndex : null,
    category: sub ? sub.category : null,
    healthImpact: sub ? CPCB_CATEGORIES[sub.category].healthStatement : 'No sub-index available.',
  };
}

function buildOpenMeteoPollutants(current: OpenMeteoCurrentPayload) {
  const rawPm25 = typeof current.pm2_5 === 'number' ? current.pm2_5 : undefined;
  const rawPm10 = typeof current.pm10 === 'number' ? current.pm10 : undefined;
  const rawNo2 = typeof current.nitrogen_dioxide === 'number' ? current.nitrogen_dioxide : undefined;
  const rawSo2 = typeof current.sulphur_dioxide === 'number' ? current.sulphur_dioxide : undefined;
  const rawCoMg =
    typeof current.carbon_monoxide === 'number'
      ? Math.round((current.carbon_monoxide / 1000) * 100) / 100
      : undefined;
  const rawO3 = typeof current.ozone === 'number' ? current.ozone : undefined;

  const calculatedAqi = calculateCpcbAqi(
    { pm25: rawPm25, pm10: rawPm10, no2: rawNo2, so2: rawSo2, co: rawCoMg, o3: rawO3 },
    { isGroundStation: false, hasSufficientAveraging: false }
  );

  const pollutants: Record<PollutantKey, PollutantReading | null> = {
    pm25: buildCamsReading('pm25', rawPm25, 'µg/m³'),
    pm10: buildCamsReading('pm10', rawPm10, 'µg/m³'),
    no2: buildCamsReading('no2', rawNo2, 'µg/m³'),
    so2: buildCamsReading('so2', rawSo2, 'µg/m³'),
    co: buildCamsReading('co', rawCoMg, 'mg/m³'),
    o3: buildCamsReading('o3', rawO3, 'µg/m³'),
    nh3: null,
    pb: null,
  };

  return { calculatedAqi, pollutants };
}

/**
 * Builds complete Copernicus CAMS Global AirQualityData structure.
 */
export function mapOpenMeteoPayload(params: {
  current: OpenMeteoCurrentPayload;
  hourly: { time?: string[]; pm2_5?: Array<number | null>; pm10?: Array<number | null> } | undefined;
  weather: AirQualityData['weather'];
  lat: number;
  lon: number;
  locationName?: string;
  retrievalTime: string;
  providerName: string;
  providerWebsite: string;
}): AirQualityData {
  const { current, hourly, weather, lat, lon, locationName, retrievalTime, providerName, providerWebsite } =
    params;
  const { calculatedAqi, pollutants } = buildOpenMeteoPollutants(current);

  const hasMeasurements =
    calculatedAqi.officialAqi !== null ||
    calculatedAqi.indicativeIndex !== null ||
    calculatedAqi.provisionalAqi !== null;
  const observationIso = new Date(current.time + ':00+05:30').toISOString();
  const freshness = evaluateFreshness(observationIso, retrievalTime);

  return {
    id: `cams-${lat.toFixed(3)}-${lon.toFixed(3)}-${Date.now()}`,
    provider: providerName,
    providerWebsite,
    attributionText: 'Copernicus Atmosphere Monitoring Service (CAMS Global) & Open-Meteo',
    dataType: 'cams-global-forecast',
    stationName: locationName
      ? `${locationName} CAMS Global Forecast Grid (Lat ${lat.toFixed(2)}°, Lon ${lon.toFixed(2)}°)`
      : `CAMS Global Forecast Grid (Lat ${lat.toFixed(3)}°, Lon ${lon.toFixed(3)}°)`,
    locationName: locationName || `Coordinates (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`,
    coordinates: { latitude: lat, longitude: lon },
    spatialResolution: '~45 km (0.4°) CAMS Global Grid',
    modelUpdateCycle: 'Three-hourly forecast steps, ~12-hour assimilation update cycle',
    spatialLimitation:
      'Gridded numerical atmospheric composition forecast (~45 km resolution) from ECMWF CAMS Global IFS-AER model. Represents regional column-averaged atmospheric concentrations, not micro-local roadside or street-canyon sensor readings.',
    observationTime: observationIso,
    retrievalTime,
    freshnessStatus: hasMeasurements ? freshness.status : 'insufficient-measurements',
    freshnessNote: hasMeasurements
      ? freshness.note
      : 'Open-Meteo CAMS forecast returned no valid pollutant concentrations for this grid cell.',
    calculatedAqi,
    providerReportedAqi: current.european_aqi
      ? {
          value: current.european_aqi,
          scaleName: 'European AQI (EAQI - Model Reported)',
          note: 'Native European AQI reported directly by the numerical model. Distinct from Indian CPCB NAQI breakpoints.',
        }
      : undefined,
    pollutants,
    weather,
    hourlyForecast: extractHourlyForecast(hourly, current.time),
  };
}
