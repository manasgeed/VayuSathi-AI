// ============================================================
// src/lib/ai/__tests__/aiGeminiService.test.ts
// Gemini SDK orchestration, prompt construction, and telemetry-pinned LRU cache tests
// ============================================================

import { describe, it, expect, vi, afterEach } from 'vitest';
import { askVayuSathiAssistant } from '../gemini';
import { buildSystemPrompt, buildContextualUserPrompt } from '../prompt';
import { buildChatCacheKey, getCachedChatResponse, resetChatCacheForTests, setCachedChatResponse } from '../chatCache';
import { aiResponseSchema } from '../types';
import { JUDGE_PERSONAS } from '../../store/household';
import { mockOfficialGroundAqData, mockIndicativeWaqiData } from './aiFixtures';

const { generateContentMock } = vi.hoisted(() => ({
  generateContentMock: vi.fn(),
}));

vi.mock('@google/genai', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@google/genai')>();
  return {
    ...actual,
    GoogleGenAI: class MockGoogleGenAI {
      models = { generateContent: generateContentMock };
    },
  };
});

describe('Gemini Service & Telemetry-Pinned Cache', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    resetChatCacheForTests();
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

    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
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
    expect(res.mode).toBe('deterministic-fallback');
    expect(res.groundedDataUsed.officialCpcbNaqi).toBe(285);

    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    else delete process.env.GEMINI_API_KEY;
  });

  it('uses accurate WAQI US EPA-scale wording without NowCast claims and marks missing Pb Unmonitored', () => {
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

  it('pins chat cache keys to live observation time so changing AQI telemetry invalidates stale cache entries', async () => {
    const key1 = buildChatCacheKey('Open windows?', JUDGE_PERSONAS.scenarioA, mockOfficialGroundAqData);
    const updatedAq = { ...mockOfficialGroundAqData, observationTime: '2026-11-24T13:00:00Z' };
    const key2 = buildChatCacheKey('Open windows?', JUDGE_PERSONAS.scenarioA, updatedAq);
    expect(key1).not.toBe(key2);

    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    const res = await askVayuSathiAssistant({
      query: 'Open windows?',
      aqData: mockOfficialGroundAqData,
      profile: JUDGE_PERSONAS.scenarioA,
    });
    setCachedChatResponse(key1, res);
    expect(getCachedChatResponse(key1)?.answer).toBe(res.answer);
    expect(getCachedChatResponse(key2)).toBeNull();
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
  });
});
