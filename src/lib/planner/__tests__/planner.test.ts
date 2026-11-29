// ============================================================
// src/lib/planner/__tests__/planner.test.ts
// Unit tests for vulnerable-family planner rules & unavailable plans
// ============================================================

import { describe, it, expect } from 'vitest';
import { generateDailyActionPlan } from '../generator';
import { JUDGE_PERSONAS } from '../../store/household';
import { AirQualityData } from '../../aqi/types';
import { buildUnavailableAirQualityData } from '../../aqi/cpcb';

describe('Personalized Household Daily Action Planner', () => {
  // Valid CPCB NAQI fixture (>= 3 pollutants including PM2.5 and PM10)
  const mockHighPollutionData: AirQualityData = {
    id: 'test-delhi',
    provider: 'CPCB Ground Station Network',
    attributionText: 'CPCB & DPCC Ground Network',
    dataType: 'ground-station-observation',
    stationName: 'Anand Vihar CPCB Continuous Ground Monitor',
    locationName: 'Delhi Anand Vihar',
    coordinates: { latitude: 28.65, longitude: 77.31 },
    spatialResolution: 'Point Sensor (< 50m)',
    spatialLimitation: 'In-situ continuous point sensor',
    observationTime: '2026-11-24T12:00:00Z',
    retrievalTime: '2026-11-24T12:05:00Z',
    freshnessStatus: 'fresh',
    freshnessNote: 'Live in-situ monitoring telemetry',
    calculatedAqi: {
      officialAqi: 312,
      officialCategory: 'Very Poor',
      indicativeIndex: null,
      indicativeCategory: null,
      aqi: 312,
      category: 'Very Poor',
      provisionalAqi: 312,
      provisionalCategory: 'Very Poor',
      isOfficialRegulatory: true,
      indexTypeLabel: 'Official CPCB NAQI (Regulatory)',
      prominentPollutant: { key: 'pm25', name: 'PM2.5', subIndex: 312 },
      subIndices: { pm25: 312, pm10: 210, no2: 65, so2: 25, co: null, o3: null, nh3: null, pb: null },
      meetsOfficialCriteria: true,
      criteriaExplanation: 'Compliant with CPCB NAQI standard (4 monitored pollutants including PM2.5 & PM10).',
      calculatedAt: '2026-11-24T12:05:00Z',
    },
    pollutants: {
      pm25: {
        key: 'pm25',
        name: 'Fine Particulate Matter (PM2.5)',
        formula: 'PM₂.₅',
        concentration: 135,
        unit: 'µg/m³',
        averagingPeriod: '24-hour',
        subIndex: 312,
        category: 'Very Poor',
        healthImpact: 'Respiratory illness on prolonged exposure',
      },
      pm10: {
        key: 'pm10',
        name: 'Respirable Particulate Matter (PM10)',
        formula: 'PM₁₀',
        concentration: 260,
        unit: 'µg/m³',
        averagingPeriod: '24-hour',
        subIndex: 210,
        category: 'Poor',
        healthImpact: 'Breathing discomfort on prolonged exposure',
      },
      no2: {
        key: 'no2',
        name: 'Nitrogen Dioxide (NO2)',
        formula: 'NO₂',
        concentration: 52,
        unit: 'µg/m³',
        averagingPeriod: '24-hour',
        subIndex: 65,
        category: 'Satisfactory',
        healthImpact: 'Minor breathing discomfort',
      },
      so2: {
        key: 'so2',
        name: 'Sulfur Dioxide (SO2)',
        formula: 'SO₂',
        concentration: 20,
        unit: 'µg/m³',
        averagingPeriod: '24-hour',
        subIndex: 25,
        category: 'Good',
        healthImpact: 'Minimal impact',
      },
      co: null,
      o3: null,
      nh3: null,
      pb: null,
    },
  };

  it('generates children and school specific guidance for Scenario A', () => {
    const plan = generateDailyActionPlan(mockHighPollutionData, JUDGE_PERSONAS.scenarioA);
    const morningActions = plan.items.morning.map((i) => i.title);
    const eveningActions = plan.items.evening.map((i) => i.title);

    expect(plan.isOfficialAqi).toBe(true);
    expect(plan.cpcbAqi).toBe(312);
    expect(morningActions.some((t) => t.includes('School Commute') || t.includes('Mask'))).toBe(true);
    expect(eveningActions.some((t) => t.includes('Cancel Outdoor Sports'))).toBe(true);
  });

  it('generates elderly walk postponement for Scenario B', () => {
    const plan = generateDailyActionPlan(mockHighPollutionData, JUDGE_PERSONAS.scenarioB);
    const morningActions = plan.items.morning.map((i) => i.title);

    expect(morningActions.some((t) => t.includes('Elderly Morning Walk'))).toBe(true);
  });

  it('generates two-wheeler respirator protection for Scenario C commuter', () => {
    const plan = generateDailyActionPlan(mockHighPollutionData, JUDGE_PERSONAS.scenarioC);
    const afternoonActions = plan.items.afternoon.map((i) => i.title);

    expect(afternoonActions.some((t) => t.includes('Two-Wheeler Commute'))).toBe(true);
  });

  it('labels single-snapshot data cleanly when hourlyForecast is absent vs uses window peaks when present', () => {
    const snapshotOnlyPlan = generateDailyActionPlan(mockHighPollutionData, JUDGE_PERSONAS.scenarioA);
    expect(snapshotOnlyPlan.forecastBasis).toBe('general-schedule-guidance');
    expect(snapshotOnlyPlan.forecastBasisNote).toContain('hourly forecast unavailable');

    const hourlyData: AirQualityData = {
      ...mockHighPollutionData,
      dataType: 'cams-global-forecast',
      hourlyForecast: {
        source: 'Copernicus CAMS Global (via Open-Meteo)',
        spatialResolution: '~45 km (0.4°) Grid Forecast',
        points: [
          { timeIso: '2026-11-27T08:00:00+05:30', hourLabel: '08:00', pm25: 115, pm10: 190 }, // Sub-index ~285 (Poor)
          { timeIso: '2026-11-27T14:00:00+05:30', hourLabel: '14:00', pm25: 45, pm10: 80 },   // Sub-index 75 (Satisfactory)
          { timeIso: '2026-11-27T19:00:00+05:30', hourLabel: '19:00', pm25: 120, pm10: 210 }, // Sub-index 300 (Poor)
        ],
      },
    };

    const hourlyPlan = generateDailyActionPlan(hourlyData, JUDGE_PERSONAS.scenarioA);
    expect(hourlyPlan.forecastBasis).toBe('cams-hourly-forecast');
    expect(hourlyPlan.items.morning.some((i) => i.title.includes('N95'))).toBe(true);
    expect(hourlyPlan.items.evening.some((i) => i.title.includes('Cancel Outdoor Sports'))).toBe(true);
  });

  it('handles missing / unavailable environmental state without fabricating 50 / Good / Moderate defaults', () => {
    const unavailable = buildUnavailableAirQualityData({
      state: 'insufficient-measurements',
      locationName: 'Test Locality',
      reason: 'Missing PM2.5 and PM10 measurements.',
    });

    const plan = generateDailyActionPlan(unavailable, JUDGE_PERSONAS.scenarioA);
    expect(plan.cpcbAqi).toBeNull();
    expect(plan.cpcbCategory).toBe('Unavailable');
    expect(plan.forecastBasis).toBe('unavailable-fallback');
    expect(plan.availabilityStatus).toBe('insufficient-measurements');
    expect(plan.overallAdvisory).toContain('TELEMETRY UNAVAILABLE');
    expect(plan.items.morning[0].action).not.toContain('safe');
  });

  it('adds freshness caution and avoids recommending open windows when data is stale', () => {
    const staleModerateData: AirQualityData = {
      ...mockHighPollutionData,
      freshnessStatus: 'stale',
      freshnessNote: 'Reading is 14 hours old (stale).',
      calculatedAqi: {
        ...mockHighPollutionData.calculatedAqi,
        officialAqi: 90,
        officialCategory: 'Satisfactory',
        aqi: 90,
        category: 'Satisfactory',
        provisionalAqi: 90,
        provisionalCategory: 'Satisfactory',
      },
    };

    const plan = generateDailyActionPlan(staleModerateData, JUDGE_PERSONAS.scenarioA);
    expect(plan.availabilityStatus).toBe('stale');
    expect(plan.forecastBasisNote).toContain('14 hours old');
    expect(plan.items.morning.some((i) => i.id === 'm-vent-closed')).toBe(true);
  });
});

