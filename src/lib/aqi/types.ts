export type CpcbCategory = 
  | 'Good'
  | 'Satisfactory'
  | 'Moderate'
  | 'Poor'
  | 'Very Poor'
  | 'Severe';

export type PollutantKey = 'pm25' | 'pm10' | 'no2' | 'so2' | 'co' | 'o3' | 'nh3';

export type EnvironmentalDataType =
  | 'ground-station-observation'
  | 'model-atmospheric-reanalysis'
  | 'atmospheric-forecast';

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
  // Official CPCB AQI is null if official criteria are not met (e.g. <3 pollutants or no PM2.5/PM10)
  aqi: number | null;
  category: CpcbCategory | null;

  // Highest sub-index for reference when official NAQI cannot be published
  provisionalAqi: number | null;
  provisionalCategory: CpcbCategory | null;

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
  provider: string; // e.g. 'Open-Meteo (Copernicus CAMS Reanalysis)' or 'CPCB Ground Station'
  providerWebsite?: string;
  dataType: EnvironmentalDataType;
  stationName: string;
  locationName: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  distanceKm?: number;

  // Spatial & Atmospheric Model Limitations
  spatialLimitation?: string;
  modelResolution?: string;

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
    scaleName: string; // e.g. "European AQI (EAQI)", "US EPA AQI", or "Reported CPCB"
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
