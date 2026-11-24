import { describe, it, expect } from 'vitest';
import { generateDeterministicAiResponse } from '../fallback';
import { aiResponseSchema } from '../types';
import { JUDGE_PERSONAS } from '../../store/household';
import { AirQualityData } from '../../aqi/types';

describe('Gemini AI Assistant & Deterministic Fallback Engine', () => {
  const mockAqData: AirQualityData = {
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
      subIndices: { pm25: 285, pm10: 190, no2: 50, so2: 20, co: 40, o3: 30, nh3: null },
      meetsOfficialCriteria: true,
      criteriaExplanation: 'Compliant with CPCB NAQI standard',
      calculatedAt: '2026-11-24T12:02:00Z',
    },
    pollutants: {
      pm25: {
        key: 'pm25',
        name: 'PM2.5',
        formula: 'PM₂.₅',
        concentration: 115,
        unit: 'µg/m³',
        averagingPeriod: '24-hour',
        subIndex: 285,
        category: 'Poor',
        healthImpact: 'Breathing discomfort to most people',
      },
      pm10: null,
      no2: null,
      so2: null,
      co: null,
      o3: null,
      nh3: null,
    },
  };

  it('generates fully schema-compliant responses matching Zod validator', () => {
    const res = generateDeterministicAiResponse(
      'Should my children play outdoor sports today?',
      mockAqData,
      JUDGE_PERSONAS.scenarioA
    );

    const validation = aiResponseSchema.safeParse(res);
    expect(validation.success).toBe(true);

    expect(res.groundedDataUsed.cpcbAqi).toBe(285);
    expect(res.groundedDataUsed.cpcbCategory).toBe('Poor');
    expect(res.mode).toBe('deterministic-fallback');
  });

  it('strictly grounds answer in outdoor CPCB reading and advises against outdoor sports in Poor air', () => {
    const res = generateDeterministicAiResponse(
      'Can the children play cricket outside?',
      mockAqData,
      JUDGE_PERSONAS.scenarioA
    );

    expect(res.answer).toContain('children should NOT participate in vigorous outdoor play');
    expect(res.keyActions.length).toBeGreaterThan(0);
    expect(res.affectedMembers.length).toBeGreaterThan(0);
    expect(res.scientificReasoning).toContain('nasal cilia');
  });

  it('correctly addresses window opening questions based on live AQI', () => {
    const res = generateDeterministicAiResponse(
      'Should I open my bedroom windows right now?',
      mockAqData,
      JUDGE_PERSONAS.scenarioA
    );

    expect(res.answer).toContain('Do NOT open windows right now');
    expect(res.limitations).toContain('Indoor CO2');
  });
});
