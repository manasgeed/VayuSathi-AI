// ============================================================
// src/components/chat/GeminiChat.tsx
// Interactive server-grounded Gemini AI assistant interface
// ============================================================

'use client';

import React, { memo, useState } from 'react';
import { AirQualityData, CpcbCategory } from '@/lib/aqi/types';
import { extractSafeAqiMetric } from '@/lib/aqi/cpcb';
import { HouseholdProfile } from '@/lib/store/household';
import { ChatMessage, AiAssistantResponse } from '@/lib/ai/types';
import { Language, Translations } from '@/lib/i18n';
import { Loader2, Send } from 'lucide-react';
import { ChatMessageCard } from './ChatMessageCard';
import { ChatHeaderBar } from './ChatHeaderBar';

interface GeminiChatProps {
  aqData: AirQualityData;
  profile: HouseholdProfile;
  lang: Language;
  t: Translations;
}

function createWelcomeMessage(
  aqData: AirQualityData,
  profile: HouseholdProfile,
  lang: Language,
  currentAqi: number | null,
  currentCat: CpcbCategory | null,
  isOfficial: boolean
): ChatMessage {
  const statusLabel =
    aqData.dataType === 'ground-station-observation'
      ? `ground station telemetry (${aqData.stationName})`
      : aqData.dataType === 'cams-global-forecast'
      ? `Copernicus CAMS Global forecast (${aqData.locationName})`
      : `unavailable environmental status (${aqData.locationName})`;

  const summaryBadge =
    currentAqi !== null && currentCat !== null
      ? isOfficial
        ? `Official CPCB NAQI: ${currentAqi} - ${currentCat}`
        : `Indicative Estimate: ${currentAqi} - ${currentCat}`
      : `Telemetry Unavailable (${aqData.freshnessStatus})`;

  return {
    id: 'welcome-msg',
    sender: 'assistant',
    content:
      lang === 'hi'
        ? `नमस्ते! मैं वायुसाथी AI हूँ। मैंने ${aqData.locationName} की जानकारी (${statusLabel}, ${summaryBadge}) और ${profile.name} की पारिवारिक प्रोफ़ाइल के साथ सिंक किया है। आज मैं आपकी कैसे मदद कर सकता हूँ?`
        : `Namaste! I am VayuSathi AI. I have synchronized with ${statusLabel} (${summaryBadge}) and your household profile for ${profile.name}. How can I assist your family today?`,
    timestamp: 'Live Context',
  };
}

async function postGroundedChatQuery(
  query: string,
  aqData: AirQualityData,
  profile: HouseholdProfile
): Promise<AiAssistantResponse> {
  const locationPayload =
    profile.location.coordinatesAvailable !== false
      ? {
          location: {
            latitude: profile.location.latitude,
            longitude: profile.location.longitude,
            locationName:
              aqData.locationName || profile.location.displayName || profile.location.name,
          },
        }
      : {};

  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, profile, ...locationPayload }),
  });
  const json = (await res.json()) as { success?: boolean; data?: AiAssistantResponse; error?: string };
  if (!json.success || !json.data) throw new Error(json.error || 'Failed to get response');
  return json.data;
}

/**
 * Interactive server-grounded Gemini AI assistant interface with quick evaluation prompts.
 */
export const GeminiChat: React.FC<GeminiChatProps> = memo(function GeminiChat({ aqData, profile, lang, t }) {
  const safeMetric = extractSafeAqiMetric(aqData);
  const welcomeMessage = createWelcomeMessage(
    aqData,
    profile,
    lang,
    safeMetric.aqi,
    safeMetric.category,
    safeMetric.isOfficial
  );

  const [conversation, setConversation] = useState<ChatMessage[]>([]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async (queryToSend?: string) => {
    const text = (queryToSend || inputQuery).trim();
    if (!text || isLoading) return;
    const nowTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    setConversation((prev) => [...prev, { id: `user-${Date.now()}`, sender: 'user', content: text, timestamp: nowTime }]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const assistantData = await postGroundedChatQuery(text, aqData, profile);
      setConversation((prev) => [
        ...prev,
        { id: `ai-${Date.now()}`, sender: 'assistant', content: assistantData.answer, structuredData: assistantData, timestamp: nowTime },
      ]);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Request failed';
      setConversation((prev) => [
        ...prev,
        { id: `err-${Date.now()}`, sender: 'assistant', content: `I encountered an issue connecting to the AI endpoint: ${message}. Please try again.`, timestamp: nowTime },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section
      aria-label="VayuSathi Environmental AI Assistant"
      className="atmo-card overflow-hidden flex flex-col h-[640px] sm:h-[700px] max-h-[82vh]"
    >
      <ChatHeaderBar
        aqData={aqData}
        profile={profile}
        currentAqi={safeMetric.aqi}
        currentCat={safeMetric.category}
        isLoading={isLoading}
        onQuickPrompt={handleSend}
        t={t}
      />

      <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 bg-[#F1F7F9]/60">
        {[welcomeMessage, ...conversation].map((msg) => (
          <ChatMessageCard key={msg.id} msg={msg} />
        ))}

        {isLoading && (
          <div className="flex items-center gap-2.5 text-xs text-[#071B2B] bg-white p-3.5 rounded-xl border border-[#DCE8EE] max-w-sm shadow-atmo-card">
            <Loader2 className="w-4 h-4 animate-spin text-[#10B981] shrink-0" />
            <span className="font-medium">Retrieving server-verified air telemetry and household context...</span>
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 sm:px-5 bg-white border-t border-[#DCE8EE] flex items-center gap-2.5"
      >
        <input
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          placeholder={t.chat.placeholder}
          disabled={isLoading}
          className="atmo-input flex-1 text-xs py-2.5"
        />
        <button type="submit" disabled={isLoading || !inputQuery.trim()} className="atmo-btn-primary shrink-0 px-4 py-2.5">
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{t.chat.send}</span>
        </button>
      </form>
    </section>
  );
});
