import { IAirQualityProvider } from './types';
import { AirQualityData, PollutantKey, PollutantReading } from '../aqi/types';
import { calculateCpcbAqi, calculateSubIndex, evaluateFreshness } from '../aqi/cpcb';
import { POLLUTANT_METADATA, CPCB_CATEGORIES } from '../aqi/constants';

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

    // Convert Open-Meteo values to standard units:
    // PM2.5: µg/m³
    // PM10: µg/m³
    // NO2: µg/m³
    // SO2: µg/m³
    // CO: Open-Meteo delivers CO in µg/m³. CPCB NAQI standard uses mg/m³. 1 mg/m³ = 1000 µg/m³
    // O3: µg/m³
    const rawPm25 = typeof current.pm2_5 === 'number' ? current.pm2_5 : undefined;
    const rawPm10 = typeof current.pm10 === 'number' ? current.pm10 : undefined;
    const rawNo2 = typeof current.nitrogen_dioxide === 'number' ? current.nitrogen_dioxide : undefined;
    const rawSo2 = typeof current.sulphur_dioxide === 'number' ? current.sulphur_dioxide : undefined;
    const rawCoMg = typeof current.carbon_monoxide === 'number' ? current.carbon_monoxide / 1000 : undefined;
    const rawO3 = typeof current.ozone === 'number' ? current.ozone : undefined;

    // Calculate Indian CPCB NAQI Breakpoint Sub-indices
    // CAMS Global is a numerical atmospheric composition forecast (~45 km resolution).
    // It is explicitly marked as non-ground-station to yield an Indicative Breakpoint Estimate,
    // not an official regulatory CPCB NAQI.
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

    // Build pollutant readings dictionary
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
      nh3: null, // Open-Meteo does not provide NH3 in this stream
    };

    // Parse observation time (Asia/Kolkata timezone format)
    const observationIso = new Date(current.time + ':00+05:30').toISOString();
    const freshness = evaluateFreshness(observationIso, retrievalTime);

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
      freshnessStatus: freshness.status,
      freshnessNote: freshness.note,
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
