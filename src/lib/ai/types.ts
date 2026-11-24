import { z } from 'zod';

export const aiResponseSchema = z.object({
  answer: z.string().min(1),
  keyActions: z.array(z.string()).default([]),
  affectedMembers: z.array(z.string()).default([]),
  scientificReasoning: z.string().min(1),
  limitations: z.string().min(1),
  groundedDataUsed: z.object({
    station: z.string(),
    cpcbAqi: z.number(),
    cpcbCategory: z.string(),
    prominentPollutant: z.string(),
    observationTime: z.string(),
  }),
  mode: z.enum(['gemini-live', 'deterministic-fallback']),
  modelUsed: z.string(),
});

export type AiAssistantResponse = z.infer<typeof aiResponseSchema>;

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  structuredData?: AiAssistantResponse;
  timestamp: string;
}
