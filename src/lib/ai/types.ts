// ============================================================
// src/lib/ai/types.ts
// Canonical Zod-validated AI response schemas separating official vs indicative AQI
// ============================================================

import { z } from 'zod';
import { AirQualityData } from '../aqi/types';
import { extractSafeAqiMetric } from '../aqi/cpcb';

export const groundedDataUsedSchema = z.object({
  station: z.string(),
  dataProvider: z.string(),
  dataType: z.enum(['ground-station-observation', 'cams-global-forecast', 'unavailable']),
  indexTypeLabel: z.string(),
  officialCpcbNaqi: z.number().nullable(),
  officialCpcbCategory: z.string().nullable(),
  indicativeCpcbEstimate: z.number().nullable(),
  indicativeCpcbCategory: z.string().nullable(),
  providerNativeAqi: z.number().nullable(),
  providerNativeScale: z.string().nullable(),
  prominentPollutant: z.string().nullable(),
  observationTime: z.string(),
  availabilityStatus: z.enum([
    'fresh',
    'delayed',
    'stale',
    'insufficient-measurements',
    'location-unavailable',
    'provider-unavailable',
  ]),
});

export type GroundedDataUsed = z.infer<typeof groundedDataUsedSchema>;

export const aiResponseSchema = z.object({
  answer: z.string().min(1),
  keyActions: z.array(z.string()).default([]),
  affectedMembers: z.array(z.string()).default([]),
  scientificReasoning: z.string().min(1),
  limitations: z.string().min(1),
  groundedDataUsed: groundedDataUsedSchema,
  mode: z.enum(['gemini-live', 'deterministic-fallback']),
  modelUsed: z.string(),
});

export type AiAssistantResponse = z.infer<typeof aiResponseSchema>;

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
  structuredData?: AiAssistantResponse;
}

export function buildCanonicalGroundedData(aqData: AirQualityData): GroundedDataUsed {
  const cpcb = aqData.calculatedAqi;
  const safeMetric = extractSafeAqiMetric(aqData);

  return {
    station: aqData.stationName,
    dataProvider: aqData.provider,
    dataType: aqData.dataType,
    indexTypeLabel: cpcb.indexTypeLabel,
    officialCpcbNaqi: safeMetric.isOfficial ? cpcb.officialAqi : null,
    officialCpcbCategory: safeMetric.isOfficial ? cpcb.officialCategory : null,
    indicativeCpcbEstimate:
      safeMetric.isAvailable && !safeMetric.isOfficial ? cpcb.indicativeIndex ?? cpcb.provisionalAqi : null,
    indicativeCpcbCategory:
      safeMetric.isAvailable && !safeMetric.isOfficial
        ? cpcb.indicativeCategory ?? cpcb.provisionalCategory
        : null,
    providerNativeAqi: aqData.providerReportedAqi ? aqData.providerReportedAqi.value : null,
    providerNativeScale: aqData.providerReportedAqi ? aqData.providerReportedAqi.scaleName : null,
    prominentPollutant: safeMetric.isAvailable ? (cpcb.prominentPollutant?.name ?? null) : null,
    observationTime: aqData.observationTime,
    availabilityStatus: aqData.freshnessStatus,
  };
}
