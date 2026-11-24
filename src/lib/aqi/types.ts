export type CpcbCategory = 
  | 'Good'
  | 'Satisfactory'
  | 'Moderate'
  | 'Poor'
  | 'Very Poor'
  | 'Severe';

export type PollutantKey = 'pm25' | 'pm10' | 'no2' | 'so2' | 'co' | 'o3' | 'nh3';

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
  subIndex: number | null;
  category: CpcbCategory | null;
  healthImpact: string;
}

export interface CpcbCalculationResult {
  aqi: number;
  category: CpcbCategory;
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
  provider: string; // e.g., 'Open-Meteo CAMS / Copernicus' or 'CPCB Ground Station'
  providerWebsite?: string;
  stationName: string;
  locationName: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  distanceKm?: number;

  // Timestamps
  observationTime: string; // Time the sensor or model recorded the air condition
  retrievalTime: string;   // Time our server fetched it from provider
  freshnessStatus: 'fresh' | 'delayed' | 'stale';
  freshnessNote: string;

  // CPCB Calculated Metrics
  calculatedAqi: CpcbCalculationResult;

  // Provider Reported AQI (if any)
  providerReportedAqi?: {
    value: number;
    scaleName: string; // e.g. "US EPA AQI", "European AQI", or "Reported CPCB"
    note: string;
  };

  // Raw Normalized Pollutants
  pollutants: Record<PollutantKey, PollutantReading | null>;

  // Weather (optional but helpful for ventilation & smog assessment)
  weather?: {
    temperatureC?: number;
    relativeHumidityPct?: number;
    windSpeedKmph?: number;
    weatherCodeDescription?: string;
  };
}
