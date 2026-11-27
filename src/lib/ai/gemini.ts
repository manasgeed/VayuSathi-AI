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
    keyActions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    affectedMembers: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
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
        'station',
        'dataProvider',
        'dataType',
        'indexTypeLabel',
        'officialCpcbNaqi',
        'officialCpcbCategory',
        'indicativeCpcbEstimate',
        'indicativeCpcbCategory',
        'providerNativeAqi',
        'providerNativeScale',
        'prominentPollutant',
        'observationTime',
        'availabilityStatus',
      ],
    },
  },
  required: [
    'answer',
    'keyActions',
    'affectedMembers',
    'scientificReasoning',
    'limitations',
    'groundedDataUsed',
  ],
};

function isRetryableWithFallbackModel(err: unknown): boolean {
  const errObj = err as { status?: number; code?: number; message?: string };
  const status = Number(errObj?.status || errObj?.code || 0);
  const msg = String(errObj?.message || '').toUpperCase();
  // Do not retry auth failures across models
  if (
    status === 401 ||
    status === 403 ||
    msg.includes('API_KEY_INVALID') ||
    msg.includes('PERMISSION_DENIED')
  ) {
    return false;
  }
  return true;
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

  const responseText = response.text;
  if (!responseText) {
    throw new Error('Gemini returned an empty response.');
  }

  const parsed = JSON.parse(responseText);
  const canonical = buildCanonicalGroundedData(aqData);

  const validated = aiResponseSchema.safeParse({
    ...parsed,
    // Always anchor provenance metadata strictly to server-verified environmental telemetry
    groundedDataUsed: canonical,
    mode: 'gemini-live',
    modelUsed: modelName,
  });

  if (!validated.success) {
    console.warn(`Gemini response from '${modelName}' failed Zod schema validation.`);
    return null;
  }

  return validated.data;
}

export async function askVayuSathiAssistant(params: {
  query: string;
  aqData: AirQualityData;
  profile: HouseholdProfile;
}): Promise<AiAssistantResponse> {
  const { query, aqData, profile } = params;
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return generateDeterministicAiResponse(query, aqData, profile);
  }

  const primaryModel = process.env.GEMINI_MODEL?.trim() || 'gemini-3.8-flash';
  const fallbackModel = process.env.GEMINI_FALLBACK_MODEL?.trim() || 'gemini-3.5-flash-lite';
  const ai = new GoogleGenAI({ apiKey });

  try {
    // Gemini API enforces a minimum 10s server deadline; 15000 ms avoids 400 INVALID_ARGUMENT
    const primaryRes = await invokeGeminiModel(ai, primaryModel, query, aqData, profile, 15000);
    if (primaryRes) {
      return primaryRes;
    }
  } catch (err: unknown) {
    const errObj = err as { status?: number; name?: string };
    console.warn(`Primary Gemini model '${primaryModel}' failed (${errObj?.status || errObj?.name || 'Error'}).`);

    if (isRetryableWithFallbackModel(err) && fallbackModel && fallbackModel !== primaryModel) {
      try {
        const secondaryRes = await invokeGeminiModel(ai, fallbackModel, query, aqData, profile, 15000);
        if (secondaryRes) {
          return secondaryRes;
        }
      } catch (fallbackErr: unknown) {
        const fbObj = fallbackErr as { status?: number; name?: string };
        console.warn(`Secondary Gemini model '${fallbackModel}' failed (${fbObj?.status || fbObj?.name || 'Error'}).`);
      }
    }
  }

  return generateDeterministicAiResponse(query, aqData, profile);
}
