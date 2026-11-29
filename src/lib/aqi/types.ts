// ============================================================
// src/lib/aqi/types.ts
// Core TypeScript interfaces for air telemetry, CPCB results & unavailability
// ============================================================

export type CpcbCategory = 
  | 'Good'
  | 'Satisfactory'
  | 'Moderate'
  | 'Poor'
  | 'Very Poor'
  | 'Severe';

export type PollutantKey = 'pm25' | 'pm10' | 'no2' | 'so2' | 'co' | 'o3' | 'nh3' | 'pb';

export type EnvironmentalDataType =
  | 'ground-station-observation' // Verified physical ground station (e.g. CPCB / SPCB)
  | 'cams-global-forecast'       // Copernicus CAMS Global numerical composition forecast (~45 km grid)
  | 'unavailable';               // No verified measurements or forecast retrieved

export type EnvironmentalAvailabilityState =
  | 'fresh'
  | 'delayed'
  | 'stale'
  | 'insufficient-measurements'
  | 'location-unavailable'
  | 'provider-unavailable';

export interface PollutantBreakpoint {
  bLow: number;
  bHigh: number;
  iLow: number;
  iHigh: number;
  category: CpcbCategory;
}

export interface PollutantReading {
  key: PollutantKey;
  name: string;
  formula: string;
  concentration: number; // in standard unit: µg/m³ (or mg/m³ for CO)
  unit: 'µg/m³' | 'mg/m³';
  averagingPeriod: '24-hour' | '8-hour' | '1-hour' | 'Instantaneous/Hourly';
  averagingNote?: string;
  subIndex: number | null;
  category: CpcbCategory | null;
  healthImpact: string;
}

export interface CpcbCalculationResult {
  // Official CPCB NAQI: ONLY populated when data comes from verified ground monitoring
  // with adequate 24-hr/8-hr averaging data meeting CPCB criteria (>=16 hrs, >=3 pollutants with PM2.5/PM10).
  officialAqi: number | null;
  officialCategory: CpcbCategory | null;

  // Indicative CPCB Breakpoint Estimate (Non-Regulatory Model Forecast Proxy)
  indicativeIndex: number | null;
  indicativeCategory: CpcbCategory | null;

  // Backward compatibility alias for UI consumers
  aqi: number | null;
  category: CpcbCategory | null;
  provisionalAqi: number | null;
  provisionalCategory: CpcbCategory | null;

  isOfficialRegulatory: boolean;
  indexTypeLabel:
    | 'Official CPCB NAQI (Regulatory)'
    | 'Indicative CPCB Breakpoint Estimate (Non-Regulatory Model Forecast)'
    | 'Indicative CPCB Breakpoint Estimate (Ground Station US-EPA Proxy)'
    | 'Official CPCB NAQI Unavailable (Insufficient Criteria)';

  prominentPollutant: {
    key: PollutantKey;
    name: string;
    subIndex: number;
  } | null;
  subIndices: Record<PollutantKey, number | null>;
  meetsOfficialCriteria: boolean;
  criteriaExplanation: string;
  calculatedAt: string;
}

export interface AirQualityData {
  // Identification & Provenance
  id: string;
  provider: string; // e.g. 'Open-Meteo & Copernicus CAMS Global (ECMWF)' or 'Central Pollution Control Board (CPCB) via WAQI'
  providerWebsite?: string;
  attributionText: string;
  dataType: EnvironmentalDataType;
  stationName: string;
  locationName: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  distanceKm?: number;

  // Spatial & Atmospheric Model Specifics
  spatialResolution: string; // '~45 km (0.4°) CAMS Global' or 'Point Sensor (< 50m)'
  modelUpdateCycle?: string; // 'Three-hourly forecast steps, ~12-hour assimilation update cycle'
  spatialLimitation: string; // Explicit disclosure of grid area vs in-situ point sensor

  // Timestamps & availability state
  observationTime: string; // For model: Forecast valid timestamp (IST); for station: Sensor reading timestamp
  retrievalTime: string;   // Time our server queried the external provider (IST)
  freshnessStatus: EnvironmentalAvailabilityState;
  freshnessNote: string;

  // CPCB Calculated Metrics
  calculatedAqi: CpcbCalculationResult;

  // Provider Reported Native AQI (if any)
  providerReportedAqi?: {
    value: number;
    scaleName: string; // e.g. "European AQI (EAQI - Model Reported)", "US EPA-scale AQI reported by WAQI"
    note: string;
  };

  pollutants: Record<PollutantKey, PollutantReading | null>;

  weather?: {
    temperatureC?: number;
    relativeHumidityPct?: number;
    windSpeedKmph?: number;
    weatherCodeDescription?: string;
  };

  // Optional 24-hour regional numerical dispersion forecast (Open-Meteo CAMS Global ~45 km)
  // Always labeled separately from point ground station observations.
  hourlyForecast?: {
    source: string;
    spatialResolution: string;
    points: Array<{
      timeIso: string;
      hourLabel: string;
      pm25: number;
      pm10: number;
    }>;
  };
}
