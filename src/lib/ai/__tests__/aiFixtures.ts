// ============================================================
// src/lib/ai/__tests__/aiFixtures.ts
// Shared telemetry test fixtures for grounded AI & provider unit suites
// ============================================================

import { AirQualityData } from '../../aqi/types';

export const mockOfficialGroundAqData: AirQualityData = {
  id: 'test-delhi-anand',
  provider: 'CPCB Ground Station Network',
  attributionText: 'CPCB & DPCC Ground Network',
  dataType: 'ground-station-observation',
  stationName: 'Anand Vihar CPCB Continuous Station',
  locationName: 'Delhi (Anand Vihar)',
  coordinates: { latitude: 28.65, longitude: 77.31 },
  spatialResolution: 'Point Sensor (< 50m)',
  spatialLimitation: 'In-situ continuous point sensor',
  observationTime: '2026-11-24T12:00:00Z',
  retrievalTime: '2026-11-24T12:02:00Z',
  freshnessStatus: 'fresh',
  freshnessNote: 'Live in-situ monitoring reading',
  calculatedAqi: {
    officialAqi: 285,
    officialCategory: 'Poor',
    indicativeIndex: null,
    indicativeCategory: null,
    aqi: 285,
    category: 'Poor',
    provisionalAqi: 285,
    provisionalCategory: 'Poor',
    isOfficialRegulatory: true,
    indexTypeLabel: 'Official CPCB NAQI (Regulatory)',
    prominentPollutant: { key: 'pm25', name: 'Fine Particulate Matter (PM2.5)', subIndex: 285 },
    subIndices: { pm25: 285, pm10: 193, no2: 50, so2: 20, co: null, o3: null, nh3: null, pb: null },
    meetsOfficialCriteria: true,
    criteriaExplanation: 'Compliant with CPCB NAQI standard (4 monitored pollutants including PM2.5 & PM10).',
    calculatedAt: '2026-11-24T12:02:00Z',
  },
  pollutants: {
    pm25: {
      key: 'pm25', name: 'Fine Particulate Matter (PM2.5)', formula: 'PM₂.₅', concentration: 115,
      unit: 'µg/m³', averagingPeriod: '24-hour', subIndex: 285, category: 'Poor',
      healthImpact: 'Breathing discomfort to most people',
    },
    pm10: {
      key: 'pm10', name: 'Respirable Particulate Matter (PM10)', formula: 'PM₁₀', concentration: 240,
      unit: 'µg/m³', averagingPeriod: '24-hour', subIndex: 193, category: 'Moderate',
      healthImpact: 'May cause mild irritation',
    },
    no2: {
      key: 'no2', name: 'Nitrogen Dioxide (NO2)', formula: 'NO₂', concentration: 40,
      unit: 'µg/m³', averagingPeriod: '24-hour', subIndex: 50, category: 'Good',
      healthImpact: 'Minimal impact',
    },
    so2: {
      key: 'so2', name: 'Sulfur Dioxide (SO2)', formula: 'SO₂', concentration: 16,
      unit: 'µg/m³', averagingPeriod: '24-hour', subIndex: 20, category: 'Good',
      healthImpact: 'Minimal impact',
    },
    co: null, o3: null, nh3: null, pb: null,
  },
};

export const mockIndicativeWaqiData: AirQualityData = {
  ...mockOfficialGroundAqData,
  id: 'test-waqi-proxy',
  provider: 'Delhi Pollution Control Committee via WAQI',
  calculatedAqi: {
    officialAqi: null,
    officialCategory: null,
    indicativeIndex: 285,
    indicativeCategory: 'Poor',
    aqi: null,
    category: null,
    provisionalAqi: 285,
    provisionalCategory: 'Poor',
    isOfficialRegulatory: false,
    indexTypeLabel: 'Indicative CPCB Breakpoint Estimate (Ground Station US-EPA Proxy)',
    prominentPollutant: { key: 'pm25', name: 'Fine Particulate Matter (PM2.5)', subIndex: 285 },
    subIndices: { pm25: 285, pm10: null, no2: null, so2: null, co: null, o3: null, nh3: null, pb: null },
    meetsOfficialCriteria: false,
    criteriaExplanation: 'Partial particulate proxy only; official CPCB NAQI unavailable.',
    calculatedAt: '2026-11-24T12:02:00Z',
  },
  providerReportedAqi: {
    value: 182,
    scaleName: 'US EPA-scale AQI reported by WAQI',
    note: 'US-EPA scale reported by station feed.',
  },
};
