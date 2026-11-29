// ============================================================
// src/lib/ai/__tests__/aiFallback.test.ts
// Deterministic fallback assistant & telemetry-separation assertions
// ============================================================

import { describe, it, expect } from 'vitest';
import { generateDeterministicAiResponse } from '../fallback';
import { aiResponseSchema } from '../types';
import { JUDGE_PERSONAS } from '../../store/household';
import { AirQualityData } from '../../aqi/types';
import { buildUnavailableAirQualityData } from '../../aqi/cpcb';
import { mockOfficialGroundAqData, mockIndicativeWaqiData } from './aiFixtures';

describe('Deterministic Fallback Assistant Engine', () => {
  it('separates Official CPCB NAQI, Indicative Estimate, and Provider Native AQI in groundedDataUsed', () => {
    const officialRes = generateDeterministicAiResponse(
      'Should my children play outdoor sports today?',
      mockOfficialGroundAqData,
      JUDGE_PERSONAS.scenarioA
    );
    expect(aiResponseSchema.safeParse(officialRes).success).toBe(true);
    expect(officialRes.groundedDataUsed.officialCpcbNaqi).toBe(285);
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
  });

  it('strictly grounds children outdoor play & window ventilation answers in live CPCB readings', () => {
    const kidsRes = generateDeterministicAiResponse(
      'Can the children play cricket outside?',
      mockOfficialGroundAqData,
      JUDGE_PERSONAS.scenarioA
    );
    expect(kidsRes.answer).toContain('children should NOT participate in vigorous outdoor play');
    expect(kidsRes.scientificReasoning).toContain('nasal cilia');

    const winRes = generateDeterministicAiResponse(
      'Should I open my bedroom windows right now?',
      mockOfficialGroundAqData,
      JUDGE_PERSONAS.scenarioA
    );
    expect(winRes.answer).toContain('Do NOT open windows right now');
    expect(winRes.limitations).toContain('Indoor CO2');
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
    expect(res.answer).toContain('will NOT assume');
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
});
