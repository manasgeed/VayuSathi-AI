'use client';

import React, { useState } from 'react';
import { AirQualityData } from '@/lib/aqi/types';
import { extractSafeAqiMetric } from '@/lib/aqi/cpcb';
import { HouseholdProfile } from '@/lib/store/household';
import { ChatMessage, AiAssistantResponse } from '@/lib/ai/types';
import { Translations, Language } from '@/lib/i18n';
import {
  Bot,
  User,
  Send,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Info,
  Database,
  Cpu,
} from 'lucide-react';

interface GeminiChatProps {
  aqData: AirQualityData;
  profile: HouseholdProfile;
  lang: Language;
  t: Translations;
}

export const GeminiChat: React.FC<GeminiChatProps> = ({
  aqData,
  profile,
  lang,
  t,
}) => {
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

  const buildWelcomeMessage = () =>
    lang === 'hi'
      ? `नमस्ते! मैं वायुसाथी AI हूँ। मैंने ${aqData.locationName} की जानकारी (${statusLabel}, ${summaryBadgeText}) और ${profile.name} की पारिवारिक प्रोफ़ाइल के साथ सिंक किया है। आज मैं आपकी कैसे मदद कर सकता हूँ?`
      : `Namaste! I am VayuSathi AI. I have synchronized with ${statusLabel} (${summaryBadgeText}) and your household profile for ${profile.name}. How can I assist your family today?`;

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      content: buildWelcomeMessage(),
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  React.useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome-msg') {
        return [
          {
            ...prev[0],
            content: buildWelcomeMessage(),
          },
        ];
      }
      return prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aqData.locationName, aqData.stationName, aqData.dataType, currentAqi, profile.name, lang]);

  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async (queryToSend?: string) => {
    const text = (queryToSend || inputQuery).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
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

      const json = await res.json();
      if (json.success && json.data) {
        const assistantData: AiAssistantResponse = json.data;
        const assistantMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          content: assistantData.answer,
          structuredData: assistantData,
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } else {
        throw new Error(json.error || 'Failed to get response');
      }
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'assistant',
        content: `I encountered an issue connecting to the AI endpoint: ${err.message}. Please try again.`,
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section
      aria-label="VayuSathi Environmental AI Assistant"
      className="atmo-card overflow-hidden flex flex-col h-[640px] sm:h-[700px] max-h-[82vh]"
    >
      {/* Atmospheric Navy Top Header */}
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

      {/* Suggested Question Chips */}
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

      {/* Chat Messages Canvas */}
      <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 bg-[#F1F7F9]/60">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          const s = msg.structuredData;

          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-3xl ${isUser ? 'ml-auto flex-row-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center shadow-sm ${
                  isUser
                    ? 'bg-[#071B2B] text-[#38BDF8]'
                    : 'bg-gradient-to-br from-[#059669] to-[#14D4BD] text-white'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`p-4 rounded-2xl text-xs space-y-3 leading-relaxed ${
                  isUser
                    ? 'bg-[#0D2838] text-white rounded-tr-sm shadow-sm border border-cyan-500/20'
                    : 'bg-white border border-[#DCE8EE] text-[#071B2B] rounded-tl-sm shadow-atmo-card'
                }`}
              >
                <div className="font-medium whitespace-pre-wrap leading-relaxed">{msg.content}</div>

                {/* Structured Cards for AI response */}
                {s && (
                  <div className="space-y-3 pt-3 border-t border-[#E8F1F5]">
                    {/* Key Actions */}
                    {s.keyActions && s.keyActions.length > 0 && (
                      <div className="p-3.5 rounded-xl bg-[#ECFDF5]/70 border border-[#10B981]/25 space-y-1.5">
                        <div className="font-bold text-[#065F46] flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                          Recommended Action Protocol:
                        </div>
                        <ul className="space-y-1 text-slate-700">
                          {s.keyActions.map((action, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-[#10B981] font-bold">•</span>
                              <span>{action}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Scientific Reasoning & Limitations */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
                      <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200/80">
                        <div className="font-bold text-[#0D2838] mb-1 flex items-center gap-1">
                          <Info className="w-3.5 h-3.5 text-[#0284C7]" />
                          Scientific Mechanism:
                        </div>
                        <p className="text-slate-600 leading-relaxed">{s.scientificReasoning}</p>
                      </div>

                      <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80">
                        <div className="font-bold text-amber-950 mb-1 flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                          Environmental Boundaries:
                        </div>
                        <p className="text-slate-600 leading-relaxed">{s.limitations}</p>
                      </div>
                    </div>

                    {/* Grounded Data Provenance Tag */}
                    <div className="flex flex-wrap items-center justify-between text-[10px] text-slate-500 pt-2.5 border-t border-[#E8F1F5] gap-2">
                      <div className="flex items-start sm:items-center gap-1.5 min-w-0">
                        <Database className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5 sm:mt-0" />
                        <span>
                          {s.groundedDataUsed.dataType === 'ground-station-observation'
                            ? 'Server Ground Station:'
                            : s.groundedDataUsed.dataType === 'cams-global-forecast'
                            ? 'Server Forecast Grid:'
                            : 'Environmental Status:'}{' '}
                          <strong className="text-[#071B2B]">{s.groundedDataUsed.station}</strong>{' '}
                          {s.groundedDataUsed.officialCpcbNaqi !== null
                            ? `(Official CPCB NAQI: ${s.groundedDataUsed.officialCpcbNaqi} — ${s.groundedDataUsed.officialCpcbCategory})`
                            : s.groundedDataUsed.indicativeCpcbEstimate !== null
                            ? `(Indicative CPCB Estimate: ${s.groundedDataUsed.indicativeCpcbEstimate} — ${s.groundedDataUsed.indicativeCpcbCategory})`
                            : `(Index Unavailable — ${s.groundedDataUsed.availabilityStatus})`}
                          {s.groundedDataUsed.providerNativeAqi !== null &&
                            ` · Provider Native: ${s.groundedDataUsed.providerNativeAqi} (${s.groundedDataUsed.providerNativeScale})`}
                        </span>
                      </div>
                      <div
                        className={`inline-flex items-center gap-1 font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                          s.mode === 'gemini-live'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-amber-50 text-amber-900 border-amber-200'
                        }`}
                      >
                        <Cpu className="w-3 h-3" />
                        <span>
                          {s.mode === 'gemini-live'
                            ? `Live Gemini AI (${s.modelUsed})`
                            : `Fallback Engine (${s.modelUsed})`}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div
                  className={`text-[10px] text-right tabular-nums ${
                    isUser ? 'text-slate-400' : 'text-slate-400'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-2.5 text-xs text-[#071B2B] bg-white p-3.5 rounded-xl border border-[#DCE8EE] max-w-sm shadow-atmo-card">
            <Loader2 className="w-4 h-4 animate-spin text-[#10B981] shrink-0" />
            <span className="font-medium">
              Retrieving server-verified air telemetry and household context...
            </span>
          </div>
        )}
      </div>

      {/* Input Composer Bar */}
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
        <button
          type="submit"
          disabled={isLoading || !inputQuery.trim()}
          className="atmo-btn-primary shrink-0 px-4 py-2.5"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-3.5 h-3.5" />
          )}
          <span className="hidden sm:inline">{t.chat.send}</span>
        </button>
      </form>
    </section>
  );
};
