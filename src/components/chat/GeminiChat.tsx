'use client';

import React, { useState } from 'react';
import { AirQualityData } from '@/lib/aqi/types';
import { extractSafeAqiMetric } from '@/lib/aqi/cpcb';
import { HouseholdProfile } from '@/lib/store/household';
import { ChatMessage, AiAssistantResponse } from '@/lib/ai/types';
import { Language, Translations } from '@/lib/i18n';
import { Bot, Loader2, Send, Sparkles } from 'lucide-react';
import { ChatMessageCard } from './ChatMessageCard';

interface GeminiChatProps {
  aqData: AirQualityData;
  profile: HouseholdProfile;
  lang: Language;
  t: Translations;
}

/**
 * Interactive server-grounded Gemini AI assistant interface with quick evaluation prompts.
 */
export const GeminiChat: React.FC<GeminiChatProps> = ({ aqData, profile, lang, t }) => {
  const safeMetric = extractSafeAqiMetric(aqData);
  const currentAqi = safeMetric.aqi;
  const currentCat = safeMetric.category;

  const statusLabel =
    aqData.dataType === 'ground-station-observation'
      ? `ground station telemetry (${aqData.stationName})`
      : aqData.dataType === 'cams-global-forecast'
      ? `Copernicus CAMS Global forecast (${aqData.locationName})`
      : `unavailable environmental status (${aqData.locationName})`;

  const summaryBadgeText =
    currentAqi !== null && currentCat !== null
      ? safeMetric.isOfficial
        ? `Official CPCB NAQI: ${currentAqi} - ${currentCat}`
        : `Indicative Estimate: ${currentAqi} - ${currentCat}`
      : `Telemetry Unavailable (${aqData.freshnessStatus})`;

  const welcomeMessage: ChatMessage = {
    id: 'welcome-msg',
    sender: 'assistant',
    content:
      lang === 'hi'
        ? `नमस्ते! मैं वायुसाथी AI हूँ। मैंने ${aqData.locationName} की जानकारी (${statusLabel}, ${summaryBadgeText}) और ${profile.name} की पारिवारिक प्रोफ़ाइल के साथ सिंक किया है। आज मैं आपकी कैसे मदद कर सकता हूँ?`
        : `Namaste! I am VayuSathi AI. I have synchronized with ${statusLabel} (${summaryBadgeText}) and your household profile for ${profile.name}. How can I assist your family today?`,
    timestamp: 'Live Context',
  };

  const [conversation, setConversation] = useState<ChatMessage[]>([]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const displayMessages: ChatMessage[] = [welcomeMessage, ...conversation];

  const handleSend = async (queryToSend?: string) => {
    const text = (queryToSend || inputQuery).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    };

    setConversation((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: text,
          profile,
          ...(profile.location.coordinatesAvailable !== false
            ? {
                location: {
                  latitude: profile.location.latitude,
                  longitude: profile.location.longitude,
                  locationName:
                    aqData.locationName || profile.location.displayName || profile.location.name,
                },
              }
            : {}),
        }),
      });

      const json = (await res.json()) as { success?: boolean; data?: AiAssistantResponse; error?: string };
      if (json.success && json.data) {
        const assistantData = json.data;
        const assistantMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          content: assistantData.answer,
          structuredData: assistantData,
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        };
        setConversation((prev) => [...prev, assistantMsg]);
      } else {
        throw new Error(json.error || 'Failed to get response');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Request failed';
      setConversation((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          content: `I encountered an issue connecting to the AI endpoint: ${message}. Please try again.`,
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        },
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
      <div className="p-4 sm:px-5 bg-gradient-to-r from-[#071B2B] to-[#0D2838] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-cyan-500/20">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#10B981] to-[#14D4BD] flex items-center justify-center text-[#071B2B] shadow-sm shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-extrabold flex flex-wrap items-center gap-2">
              <span className="truncate">{t.chat.title}</span>
              <span className="text-[10px] font-bold bg-[#14D4BD]/15 text-[#14D4BD] border border-[#14D4BD]/30 px-2.5 py-0.5 rounded-full shrink-0">
                {aqData.dataType === 'ground-station-observation'
                  ? 'Ground Telemetry'
                  : aqData.dataType === 'cams-global-forecast'
                  ? 'CAMS Forecast'
                  : 'Telemetry Unavailable'}
              </span>
            </div>
            <p className="text-[11px] text-slate-300 truncate mt-0.5 tabular-nums">
              {aqData.locationName} (Index: {currentAqi ?? 'Unavailable'}
              {currentCat ? ` - ${currentCat}` : ''}) • Household: {profile.name}
            </p>
          </div>
        </div>
      </div>

      <div className="p-3 sm:px-5 bg-[#F6FAFC] border-b border-[#DCE8EE]">
        <div className="text-[10px] font-extrabold text-[#0D2838] uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-[#10B981]" />
          Evaluator Quick-Test Prompts:
        </div>
        <div className="flex flex-wrap gap-1.5">
          {t.chat.suggestedQueries.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSend(q)}
              disabled={isLoading}
              className="text-[11px] text-left font-medium bg-white hover:bg-[#ECFDF5] text-[#071B2B] hover:text-[#047857] border border-[#C8DBE4] hover:border-[#10B981] px-3 py-1.5 rounded-xl transition-all max-w-full disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 bg-[#F1F7F9]/60">
        {displayMessages.map((msg) => (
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
};
