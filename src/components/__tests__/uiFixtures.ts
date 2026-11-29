// ============================================================
// src/components/__tests__/uiFixtures.ts
// Shared Copernicus CAMS air quality fixture for JSDOM component suites
// ============================================================

import { AirQualityData } from '@/lib/aqi/types';

export const mockCamsData: AirQualityData = {
  id: 'cams-test-delhi',
  provider: 'Open-Meteo & Copernicus CAMS Global (ECMWF)',
  providerWebsite: 'https://open-meteo.com/en/docs/air-quality-api',
  attributionText: 'Copernicus Atmosphere Monitoring Service (CAMS Global) & Open-Meteo',
  dataType: 'cams-global-forecast',
  stationName: 'Delhi (Anand Vihar) CAMS Global Forecast Grid (Lat 28.65°, Lon 77.31°)',
  locationName: 'Delhi (Anand Vihar, NCT)',
  coordinates: { latitude: 28.6502, longitude: 77.315 },
  spatialResolution: '~45 km (0.4°) CAMS Global Grid',
  modelUpdateCycle: 'Three-hourly forecast steps, ~12-hour assimilation update cycle',
  spatialLimitation: 'Gridded numerical atmospheric forecast (~45 km grid), not point sensor.',
  observationTime: '2026-11-27T12:00:00Z',
  retrievalTime: '2026-11-27T12:05:00Z',
  freshnessStatus: 'fresh',
  freshnessNote: 'Live reading observed 10 minutes ago.',
  calculatedAqi: {
    officialAqi: null,
    officialCategory: null,
    indicativeIndex: 185,
    indicativeCategory: 'Moderate',
    aqi: null,
    category: null,
    provisionalAqi: 185,
    provisionalCategory: 'Moderate',
    isOfficialRegulatory: false,
    indexTypeLabel: 'Indicative CPCB Breakpoint Estimate (Non-Regulatory Model Forecast)',
    prominentPollutant: { key: 'pm25', name: 'Fine Particulate Matter (PM2.5)', subIndex: 185 },
    subIndices: { pm25: 185, pm10: 140, no2: 45, so2: 20, co: 35, o3: 40, nh3: null, pb: null },
    meetsOfficialCriteria: false,
    criteriaExplanation: 'Copernicus CAMS Global non-regulatory model forecast.',
    calculatedAt: '2026-11-27T12:05:00Z',
  },
  pollutants: {
    pm25: {
      key: 'pm25',
      name: 'Fine Particulate Matter (PM2.5)',
      formula: 'PM₂.₅',
      concentration: 85.5,
      unit: 'µg/m³',
      averagingPeriod: '24-hour',
      subIndex: 185,
      category: 'Moderate',
      healthImpact: 'Breathing discomfort',
    },
    pm10: null,
    no2: null,
    so2: null,
    co: null,
    o3: null,
    nh3: null,
    pb: null,
  },
  hourlyForecast: {
    source: 'Copernicus CAMS Global (via Open-Meteo)',
    spatialResolution: '~45 km (0.4°) Grid Forecast',
    points: [
      { timeIso: '2026-11-27T10:00:00+05:30', hourLabel: '10:00', pm25: 92, pm10: 150 },
      { timeIso: '2026-11-27T14:00:00+05:30', hourLabel: '14:00', pm25: 68, pm10: 112 },
      { timeIso: '2026-11-27T18:00:00+05:30', hourLabel: '18:00', pm25: 105, pm10: 175 },
    ],
  },
};
