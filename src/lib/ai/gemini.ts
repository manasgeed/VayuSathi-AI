import { GoogleGenerativeAI } from '@google/generative-ai';
import { AirQualityData } from '../aqi/types';
import { HouseholdProfile } from '../store/household';
import { AiAssistantResponse, aiResponseSchema } from './types';
import { buildSystemPrompt, buildContextualUserPrompt } from './prompt';
import { generateDeterministicAiResponse } from './fallback';

export async function askVayuSathiAssistant(params: {
  query: string;
  aqData: AirQualityData;
  profile: HouseholdProfile;
}): Promise<AiAssistantResponse> {
  const { query, aqData, profile } = params;
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  // If no API key configured, use high-precision deterministic expert engine
  if (!apiKey) {
    return generateDeterministicAiResponse(query, aqData, profile);
  }

  // Use environment-configured model or modern supported default
  const modelName = process.env.GEMINI_MODEL?.trim() || 'gemini-2.0-flash';

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: buildSystemPrompt(),
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.2, // Low temperature for high factual precision and grounding
      },
    });

    const prompt = buildContextualUserPrompt(query, aqData, profile, modelName);
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    if (!responseText) {
      throw new Error('Gemini returned an empty response.');
    }

    const parsed = JSON.parse(responseText);
    const validated = aiResponseSchema.safeParse(parsed);

    if (validated.success) {
      return {
        ...validated.data,
        mode: 'gemini-live',
        modelUsed: modelName,
      };
    } else {
      console.warn('Gemini response failed strict Zod schema validation. Falling back.', validated.error);
      return generateDeterministicAiResponse(query, aqData, profile);
    }
  } catch (err: any) {
    console.error(`Gemini API invocation error for model '${modelName}', using deterministic fallback:`, err.message || err);
    return generateDeterministicAiResponse(query, aqData, profile);
  }
}
