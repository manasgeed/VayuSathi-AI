// ============================================================
// src/lib/ai/gemini.ts
// Google GenAI SDK v3 structured-output orchestrator with retry & safe fallback
// ============================================================

import { GoogleGenAI, Type } from '@google/genai';
import { AirQualityData } from '../aqi/types';
import { HouseholdProfile } from '../store/household';
import { AiAssistantResponse, aiResponseSchema, buildCanonicalGroundedData } from './types';
import { buildSystemPrompt, buildContextualUserPrompt } from './prompt';
import { generateDeterministicAiResponse } from './fallback';

const GEMINI_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    answer: { type: Type.STRING },
    keyActions: { type: Type.ARRAY, items: { type: Type.STRING } },
    affectedMembers: { type: Type.ARRAY, items: { type: Type.STRING } },
    scientificReasoning: { type: Type.STRING },
    limitations: { type: Type.STRING },
    groundedDataUsed: {
      type: Type.OBJECT,
      properties: {
        station: { type: Type.STRING },
        dataProvider: { type: Type.STRING },
        dataType: { type: Type.STRING },
        indexTypeLabel: { type: Type.STRING },
        officialCpcbNaqi: { type: Type.NUMBER, nullable: true },
        officialCpcbCategory: { type: Type.STRING, nullable: true },
        indicativeCpcbEstimate: { type: Type.NUMBER, nullable: true },
        indicativeCpcbCategory: { type: Type.STRING, nullable: true },
        providerNativeAqi: { type: Type.NUMBER, nullable: true },
        providerNativeScale: { type: Type.STRING, nullable: true },
        prominentPollutant: { type: Type.STRING, nullable: true },
        observationTime: { type: Type.STRING },
        availabilityStatus: { type: Type.STRING },
      },
      required: [
        'station', 'dataProvider', 'dataType', 'indexTypeLabel',
        'officialCpcbNaqi', 'officialCpcbCategory', 'indicativeCpcbEstimate',
        'indicativeCpcbCategory', 'providerNativeAqi', 'providerNativeScale',
        'prominentPollutant', 'observationTime', 'availabilityStatus',
      ],
    },
  },
  required: ['answer', 'keyActions', 'affectedMembers', 'scientificReasoning', 'limitations', 'groundedDataUsed'],
};

function isRetryableWithFallbackModel(err: unknown): boolean {
  const errObj = err as { status?: number; code?: number; message?: string };
  const status = Number(errObj?.status || errObj?.code || 0);
  const msg = String(errObj?.message || '').toUpperCase();
  return !(
    status === 401 ||
    status === 403 ||
    msg.includes('API_KEY_INVALID') ||
    msg.includes('PERMISSION_DENIED')
  );
}

async function invokeGeminiModel(
  ai: GoogleGenAI,
  modelName: string,
  query: string,
  aqData: AirQualityData,
  profile: HouseholdProfile,
  timeoutMs: number
): Promise<AiAssistantResponse | null> {
  const prompt = buildContextualUserPrompt(query, aqData, profile, modelName);
  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,
    config: {
      systemInstruction: buildSystemPrompt(),
      responseMimeType: 'application/json',
      responseSchema: GEMINI_RESPONSE_SCHEMA,
      temperature: 0.2,
      httpOptions: { timeout: timeoutMs },
    },
  });

  if (!response.text) throw new Error('Gemini returned an empty response.');
  const parsed = JSON.parse(response.text);
  const validated = aiResponseSchema.safeParse({
    ...parsed,
    groundedDataUsed: buildCanonicalGroundedData(aqData),
    mode: 'gemini-live',
    modelUsed: modelName,
  });

  if (!validated.success) {
    console.warn(`Gemini response from '${modelName}' failed Zod schema validation.`);
    return null;
  }
  return validated.data;
}

async function tryModelSafe(
  ai: GoogleGenAI,
  modelName: string,
  label: string,
  params: { query: string; aqData: AirQualityData; profile: HouseholdProfile }
): Promise<{ result: AiAssistantResponse | null; error?: unknown }> {
  try {
    const result = await invokeGeminiModel(ai, modelName, params.query, params.aqData, params.profile, 15000);
    return { result };
  } catch (error: unknown) {
    const errObj = error as { status?: number; name?: string };
    console.warn(`${label} Gemini model '${modelName}' failed (${errObj?.status || errObj?.name || 'Error'}).`);
    return { result: null, error };
  }
}

/**
 * Generates grounded assistant advice via Gemini 3.8 Flash / fallback or deterministic rules.
 */
export async function askVayuSathiAssistant(params: {
  query: string;
  aqData: AirQualityData;
  profile: HouseholdProfile;
}): Promise<AiAssistantResponse> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return generateDeterministicAiResponse(params.query, params.aqData, params.profile);

  const primaryModel = process.env.GEMINI_MODEL?.trim() || 'gemini-3.8-flash';
  const fallbackModel = process.env.GEMINI_FALLBACK_MODEL?.trim() || 'gemini-3.5-flash-lite';
  const ai = new GoogleGenAI({ apiKey });

  const primary = await tryModelSafe(ai, primaryModel, 'Primary', params);
  if (primary.result) return primary.result;

  const canRetry = !primary.error || isRetryableWithFallbackModel(primary.error);
  if (canRetry && fallbackModel && fallbackModel !== primaryModel) {
    const secondary = await tryModelSafe(ai, fallbackModel, 'Secondary', params);
    if (secondary.result) return secondary.result;
  }

  return generateDeterministicAiResponse(params.query, params.aqData, params.profile);
}
