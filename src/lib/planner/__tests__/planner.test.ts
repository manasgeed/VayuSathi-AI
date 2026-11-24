import { describe, it, expect } from 'vitest';
import { generateDailyActionPlan } from '../generator';
import { JUDGE_PERSONAS } from '../../store/household';
import { AirQualityData } from '../../aqi/types';

describe('Personalized Household Daily Action Planner', () => {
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
      subIndices: { pm25: 312, pm10: 210, no2: 65, so2: 25, co: 45, o3: 35, nh3: null },
      meetsOfficialCriteria: true,
      criteriaExplanation: 'Compliant with CPCB NAQI standard',
      calculatedAt: '2026-11-24T12:05:00Z',
    },
    pollutants: {
      pm25: {
        key: 'pm25',
        name: 'PM2.5',
        formula: 'PM₂.₅',
        concentration: 185,
        unit: 'µg/m³',
        averagingPeriod: '24-hour',
        subIndex: 312,
        category: 'Very Poor',
        healthImpact: 'Severe',
      },
      pm10: null,
      no2: null,
      so2: null,
      co: null,
      o3: null,
      nh3: null,
    },
  };

  it('generates children and school specific guidance for Scenario A', () => {
    const plan = generateDailyActionPlan(mockHighPollutionData, JUDGE_PERSONAS.scenarioA);
    const morningActions = plan.items.morning.map((i) => i.title);
    const eveningActions = plan.items.evening.map((i) => i.title);

    // Should include school commute mask guidance
    expect(morningActions.some((t) => t.includes('School Commute') || t.includes('Mask'))).toBe(true);
    // Should advise canceling outdoor sports in evening
    expect(eveningActions.some((t) => t.includes('Cancel Outdoor Sports'))).toBe(true);
  });

  it('generates elderly walk postponement for Scenario B', () => {
    const plan = generateDailyActionPlan(mockHighPollutionData, JUDGE_PERSONAS.scenarioB);
    const morningActions = plan.items.morning.map((i) => i.title);

    // Should advise postponing elderly walk due to thermal inversion
    expect(morningActions.some((t) => t.includes('Elderly Morning Walk'))).toBe(true);
  });

  it('generates two-wheeler respirator protection for Scenario C commuter', () => {
    const plan = generateDailyActionPlan(mockHighPollutionData, JUDGE_PERSONAS.scenarioC);
    const afternoonActions = plan.items.afternoon.map((i) => i.title);

    // Should include two-wheeler specific protective protocol
    expect(afternoonActions.some((t) => t.includes('Two-Wheeler Commute'))).toBe(true);
  });
});
