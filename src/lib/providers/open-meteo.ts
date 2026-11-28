import { IAirQualityProvider } from './types';
import { AirQualityData, PollutantKey, PollutantReading } from '../aqi/types';
import { calculateCpcbAqi, calculateSubIndex, evaluateFreshness } from '../aqi/cpcb';
import { POLLUTANT_METADATA, CPCB_CATEGORIES } from '../aqi/constants';

export function extractHourlyForecast(
  hourlyJson: {
    time?: string[];
    pm2_5?: Array<number | null>;
    pm10?: Array<number | null>;
  } | undefined,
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
    if (typeof rawTime === 'string' && typeof pm25Val === 'number' && !isNaN(pm25Val) && pm25Val >= 0) {
      const hourPart = rawTime.slice(11, 16) || rawTime;
      points.push({
        timeIso: `${rawTime}:00+05:30`,
        hourLabel: hourPart,
        pm25: Math.round(pm25Val * 10) / 10,
        pm10: typeof pm10Val === 'number' && !isNaN(pm10Val) && pm10Val >= 0 ? Math.round(pm10Val * 10) / 10 : Math.round(pm25Val * 1.6 * 10) / 10,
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

export class OpenMeteoProvider implements IAirQualityProvider {
  readonly id = 'open-meteo';
  readonly displayName = 'Open-Meteo & Copernicus CAMS Global (ECMWF)';
  readonly attribution = 'Copernicus Atmosphere Monitoring Service (CAMS Global IFS-AER) & Open-Meteo';
  readonly website = 'https://open-meteo.com/en/docs/air-quality-api';

  isAvailable(): boolean {
    return true; // Open-access public API with no secret key required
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

    const aqJson = await aqRes.value.json();
    const current = aqJson.current;
    if (!current) {
      throw new Error('Open-Meteo response did not contain current readings.');
    }

    let weatherData: AirQualityData['weather'] = undefined;
    if (weatherRes.status === 'fulfilled' && weatherRes.value.ok) {
      try {
        const wJson = await weatherRes.value.json();
        if (wJson.current) {
          weatherData = {
            temperatureC: Math.round(wJson.current.temperature_2m * 10) / 10,
            relativeHumidityPct: Math.round(wJson.current.relative_humidity_2m),
            windSpeedKmph: Math.round(wJson.current.wind_speed_10m * 10) / 10,
            weatherCodeDescription: getWeatherDescription(wJson.current.weather_code),
          };
        }
      } catch {
        // Non-fatal if weather parse fails
      }
    }

    const rawPm25 = typeof current.pm2_5 === 'number' ? current.pm2_5 : undefined;
    const rawPm10 = typeof current.pm10 === 'number' ? current.pm10 : undefined;
    const rawNo2 = typeof current.nitrogen_dioxide === 'number' ? current.nitrogen_dioxide : undefined;
    const rawSo2 = typeof current.sulphur_dioxide === 'number' ? current.sulphur_dioxide : undefined;
    const rawCoMg = typeof current.carbon_monoxide === 'number' ? current.carbon_monoxide / 1000 : undefined;
    const rawO3 = typeof current.ozone === 'number' ? current.ozone : undefined;

    const calculatedAqi = calculateCpcbAqi(
      {
        pm25: rawPm25,
        pm10: rawPm10,
        no2: rawNo2,
        so2: rawSo2,
        co: rawCoMg !== undefined ? Math.round(rawCoMg * 100) / 100 : undefined,
        o3: rawO3,
      },
      {
        isGroundStation: false,
        hasSufficientAveraging: false,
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
      const sub = calculateSubIndex(key, concentration, {
        averagingPeriod: key === 'pb' ? 'Instantaneous/Hourly' : undefined,
      });
      const meta = POLLUTANT_METADATA[key];
      return {
        key,
        name: meta.name,
        formula: meta.formula,
        concentration:
          unit === 'mg/m³' ? Math.round(concentration * 100) / 100 : Math.round(concentration * 10) / 10,
        unit,
        averagingPeriod: meta.averagingPeriod,
        averagingNote: 'CAMS Global 3-hourly atmospheric composition forecast step.',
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
      co: buildReading('co', rawCoMg !== undefined ? Math.round(rawCoMg * 100) / 100 : undefined, 'mg/m³'),
      o3: buildReading('o3', rawO3, 'µg/m³'),
      nh3: null,
      // Open-Meteo CAMS does not provide Lead (Pb); 24-hr averaging is required for Pb AQI sub-index.
      pb: null,
    };

    const hasMeasurements =
      calculatedAqi.officialAqi !== null ||
      calculatedAqi.indicativeIndex !== null ||
      calculatedAqi.provisionalAqi !== null;
    const observationIso = new Date(current.time + ':00+05:30').toISOString();
    const freshness = evaluateFreshness(observationIso, retrievalTime);
    const effectiveFreshnessStatus = hasMeasurements ? freshness.status : 'insufficient-measurements';
    const effectiveFreshnessNote = hasMeasurements
      ? freshness.note
      : 'Open-Meteo CAMS forecast returned no valid pollutant concentrations for this grid cell.';
    const hourlyForecast = extractHourlyForecast(aqJson.hourly, current.time);

    return {
      id: `cams-${lat.toFixed(3)}-${lon.toFixed(3)}-${Date.now()}`,
      provider: this.displayName,
      providerWebsite: this.website,
      attributionText: 'Copernicus Atmosphere Monitoring Service (CAMS Global) & Open-Meteo',
      dataType: 'cams-global-forecast',
      stationName: locationName
        ? `${locationName} CAMS Global Forecast Grid (Lat ${lat.toFixed(2)}°, Lon ${lon.toFixed(2)}°)`
        : `CAMS Global Forecast Grid (Lat ${lat.toFixed(3)}°, Lon ${lon.toFixed(3)}°)`,
      locationName: locationName || `Coordinates (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`,
      coordinates: {
        latitude: lat,
        longitude: lon,
      },
      spatialResolution: '~45 km (0.4°) CAMS Global Grid',
      modelUpdateCycle: 'Three-hourly forecast steps, ~12-hour assimilation update cycle',
      spatialLimitation:
        'Gridded numerical atmospheric composition forecast (~45 km resolution) from ECMWF CAMS Global IFS-AER model. Represents regional column-averaged atmospheric concentrations, not micro-local roadside or street-canyon sensor readings.',
      observationTime: observationIso,
      retrievalTime,
      freshnessStatus: effectiveFreshnessStatus,
      freshnessNote: effectiveFreshnessNote,
      calculatedAqi,
      providerReportedAqi: current.european_aqi
        ? {
            value: current.european_aqi,
            scaleName: 'European AQI (EAQI - Model Reported)',
            note: 'Native European AQI reported directly by the numerical model. Distinct from Indian CPCB NAQI breakpoints.',
          }
        : undefined,
      pollutants,
      weather: weatherData,
      hourlyForecast,
    };
  }
}

function getWeatherDescription(code: number): string {
  switch (code) {
    case 0:
      return 'Clear sky';
    case 1:
      return 'Mainly clear';
    case 2:
      return 'Partly cloudy';
    case 3:
      return 'Overcast / Smoggy haze';
    case 45:
    case 48:
      return 'Fog / Inversion Smog';
    case 51:
    case 53:
    case 55:
      return 'Drizzle';
    case 61:
    case 63:
    case 65:
      return 'Rain';
    case 71:
    case 73:
    case 75:
      return 'Snow';
    case 80:
    case 81:
    case 82:
      return 'Rain showers';
    case 95:
      return 'Thunderstorm';
    default:
      return 'Moderate weather';
  }
}
