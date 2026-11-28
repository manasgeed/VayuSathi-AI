import { describe, it, expect, vi, afterEach } from 'vitest';
import { generateDeterministicAiResponse } from '../fallback';
import { askVayuSathiAssistant } from '../gemini';
import { buildSystemPrompt, buildContextualUserPrompt } from '../prompt';
import { aiResponseSchema } from '../types';
import { JUDGE_PERSONAS } from '../../store/household';
import { AirQualityData } from '../../aqi/types';
import { buildUnavailableAirQualityData } from '../../aqi/cpcb';

const { generateContentMock } = vi.hoisted(() => ({
  generateContentMock: vi.fn(),
}));

vi.mock('@google/genai', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@google/genai')>();
  return {
    ...actual,
    GoogleGenAI: class MockGoogleGenAI {
      models = {
        generateContent: generateContentMock,
      };
    },
  };
});

describe('Gemini AI Assistant & Deterministic Fallback Engine', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  // Valid CPCB compliant fixture (>= 3 pollutants including PM2.5 and PM10 from continuous ground station)
  const mockOfficialGroundAqData: AirQualityData = {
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
        key: 'pm25',
        name: 'Fine Particulate Matter (PM2.5)',
        formula: 'PM₂.₅',
        concentration: 115,
        unit: 'µg/m³',
        averagingPeriod: '24-hour',
        subIndex: 285,
        category: 'Poor',
        healthImpact: 'Breathing discomfort to most people',
      },
      pm10: {
        key: 'pm10',
        name: 'Respirable Particulate Matter (PM10)',
        formula: 'PM₁₀',
        concentration: 240,
        unit: 'µg/m³',
        averagingPeriod: '24-hour',
        subIndex: 193,
        category: 'Moderate',
        healthImpact: 'May cause mild irritation',
      },
      no2: {
        key: 'no2',
        name: 'Nitrogen Dioxide (NO2)',
        formula: 'NO₂',
        concentration: 40,
        unit: 'µg/m³',
        averagingPeriod: '24-hour',
        subIndex: 50,
        category: 'Good',
        healthImpact: 'Minimal impact',
      },
      so2: {
        key: 'so2',
        name: 'Sulfur Dioxide (SO2)',
        formula: 'SO₂',
        concentration: 16,
        unit: 'µg/m³',
        averagingPeriod: '24-hour',
        subIndex: 20,
        category: 'Good',
        healthImpact: 'Minimal impact',
      },
      co: null,
      o3: null,
      nh3: null,
      pb: null,
    },
  };

  const mockIndicativeWaqiData: AirQualityData = {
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

  it('keeps Official CPCB NAQI, Indicative Estimate, and Provider Native AQI clearly separated in groundedDataUsed', () => {
    const officialRes = generateDeterministicAiResponse(
      'Should my children play outdoor sports today?',
      mockOfficialGroundAqData,
      JUDGE_PERSONAS.scenarioA
    );

    expect(aiResponseSchema.safeParse(officialRes).success).toBe(true);
    expect(officialRes.groundedDataUsed.officialCpcbNaqi).toBe(285);
    expect(officialRes.groundedDataUsed.officialCpcbCategory).toBe('Poor');
    expect(officialRes.groundedDataUsed.indicativeCpcbEstimate).toBeNull();
    expect(officialRes.mode).toBe('deterministic-fallback');

    const proxyRes = generateDeterministicAiResponse(
      'Can children play outdoors?',
      mockIndicativeWaqiData,
      JUDGE_PERSONAS.scenarioA
    );
    expect(aiResponseSchema.safeParse(proxyRes).success).toBe(true);
    expect(proxyRes.groundedDataUsed.officialCpcbNaqi).toBeNull();
    expect(proxyRes.groundedDataUsed.indicativeCpcbEstimate).toBe(285);
    expect(proxyRes.groundedDataUsed.providerNativeAqi).toBe(182);
    expect(proxyRes.groundedDataUsed.providerNativeScale).toContain('US EPA-scale AQI reported by WAQI');
  });

  it('strictly grounds answer in outdoor CPCB reading and advises against outdoor sports in Poor air', () => {
    const res = generateDeterministicAiResponse(
      'Can the children play cricket outside?',
      mockOfficialGroundAqData,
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
      mockOfficialGroundAqData,
      JUDGE_PERSONAS.scenarioA
    );

    expect(res.answer).toContain('Do NOT open windows right now');
    expect(res.limitations).toContain('Indoor CO2');
  });

  it('refuses to fabricate fake 50 / 0 / Moderate / Good air when telemetry is unavailable', () => {
    const unavailable = buildUnavailableAirQualityData({
      state: 'provider-unavailable',
      locationName: 'Delhi (Anand Vihar)',
      reason: 'All external providers timed out.',
    });

    const res = generateDeterministicAiResponse(
      'Should I open windows right now?',
      unavailable,
      JUDGE_PERSONAS.scenarioA
    );

    expect(aiResponseSchema.safeParse(res).success).toBe(true);
    expect(res.groundedDataUsed.officialCpcbNaqi).toBeNull();
    expect(res.groundedDataUsed.indicativeCpcbEstimate).toBeNull();
    expect(res.groundedDataUsed.availabilityStatus).toBe('provider-unavailable');
    expect(res.answer).toContain('will NOT assume');
    expect(res.answer).not.toContain('Moderate (0)');
    expect(res.answer).not.toContain('safely open windows');
  });

  it('surfaces explicit freshness warning when telemetry is delayed or stale', () => {
    const staleData: AirQualityData = {
      ...mockIndicativeWaqiData,
      freshnessStatus: 'stale',
      freshnessNote: 'Reading is 12 hours old (historical/stale). Exercise caution.',
    };

    const res = generateDeterministicAiResponse(
      'Should I open my bedroom windows right now?',
      staleData,
      JUDGE_PERSONAS.scenarioA
    );

    expect(res.groundedDataUsed.availabilityStatus).toBe('stale');
    expect(res.limitations).toContain('12 hours old');
    expect(res.answer).toContain('Do NOT open windows right now');
  });

  it('gracefully uses deterministic-fallback when GEMINI_API_KEY is missing', async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;

    const res = await askVayuSathiAssistant({
      query: 'What mask should I wear for commuting?',
      aqData: mockOfficialGroundAqData,
      profile: JUDGE_PERSONAS.scenarioC,
    });

    expect(aiResponseSchema.safeParse(res).success).toBe(true);
    expect(res.mode).toBe('deterministic-fallback');

    if (prevKey !== undefined) {
      process.env.GEMINI_API_KEY = prevKey;
    }
  });

  it('gracefully falls back to deterministic-fallback when Gemini API models fail', async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = 'test-fake-key-for-failure-fallback-check';

    generateContentMock.mockRejectedValue(new Error('503 Service Unavailable'));

    const res = await askVayuSathiAssistant({
      query: 'Should I open windows today?',
      aqData: mockOfficialGroundAqData,
      profile: JUDGE_PERSONAS.scenarioA,
    });

    expect(generateContentMock).toHaveBeenCalled();
    expect(aiResponseSchema.safeParse(res).success).toBe(true);
    expect(res.mode).toBe('deterministic-fallback');
    expect(res.groundedDataUsed.officialCpcbNaqi).toBe(285);

    if (prevKey !== undefined) {
      process.env.GEMINI_API_KEY = prevKey;
    } else {
      delete process.env.GEMINI_API_KEY;
    }
  });

  it('uses accurate WAQI US EPA-scale wording without NowCast claims and marks missing Pb Unmonitored in prompts', () => {
    const sysPrompt = buildSystemPrompt();
    expect(sysPrompt).not.toMatch(/nowcast/i);
    expect(sysPrompt).toContain('US EPA-scale AQI and pollutant-specific indices');

    const userPrompt = buildContextualUserPrompt(
      'How is air quality today?',
      mockIndicativeWaqiData,
      JUDGE_PERSONAS.scenarioA
    );
    expect(userPrompt).toContain('US EPA-scale AQI reported by WAQI');
    expect(userPrompt).toContain('Pb (24-hr): Unmonitored');
  });
});

