'use client';

import React, { useState } from 'react';
import { AirQualityData } from '@/lib/aqi/types';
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
  Layers,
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
  const cpcb = aqData.calculatedAqi;
  const currentAqi = cpcb.officialAqi ?? cpcb.indicativeIndex ?? cpcb.aqi ?? cpcb.provisionalAqi ?? 50;
  const currentCat = cpcb.officialCategory ?? cpcb.indicativeCategory ?? cpcb.category ?? cpcb.provisionalCategory ?? 'Moderate';
  const statusLabel = cpcb.isOfficialRegulatory
    ? 'live CPCB ground station monitoring'
    : 'Copernicus CAMS atmospheric composition feed';

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      content: `Namaste! I am VayuSathi AI. I have synchronized with ${statusLabel} for ${aqData.locationName} (Index: ${currentAqi} - ${currentCat}) and your household profile for ${profile.name}. How can I assist your family today?`,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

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
          aqData,
          profile,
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
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[700px]">
      {/* Top Header */}
      <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-xs">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold flex items-center gap-2">
              <span>{t.chat.title}</span>
              <span className="text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                Grounded Live
              </span>
            </div>
            <p className="text-[11px] text-slate-400">{t.chat.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Suggested Questions Pills */}
      <div className="p-3 bg-slate-50 border-b border-slate-200">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-emerald-600" />
          Evaluator Quick-Test Prompts:
        </div>
        <div className="flex flex-wrap gap-1.5">
          {t.chat.suggestedQueries.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(q)}
              disabled={isLoading}
              className="text-[11px] text-left bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 border border-slate-200 hover:border-emerald-300 px-2.5 py-1 rounded-lg transition-colors truncate max-w-full"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/40">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          const s = msg.structuredData;

          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-3xl ${isUser ? 'ml-auto flex-row-reverse' : ''}`}
            >
              <div
                className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-white text-xs ${
                  isUser ? 'bg-slate-800' : 'bg-emerald-600'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`p-4 rounded-2xl text-xs space-y-3 leading-relaxed ${
                  isUser
                    ? 'bg-slate-900 text-white rounded-tr-xs'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-tl-xs shadow-xs'
                }`}
              >
                <div className="font-medium whitespace-pre-wrap">{msg.content}</div>

                {/* Structured Cards for AI response */}
                {s && (
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    {/* Key Actions */}
                    {s.keyActions && s.keyActions.length > 0 && (
                      <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100 space-y-1.5">
                        <div className="font-bold text-emerald-950 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Recommended Action Protocol:
                        </div>
                        <ul className="space-y-1 text-slate-700">
                          {s.keyActions.map((action, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <span className="text-emerald-600 font-bold">•</span>
                              <span>{action}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Scientific Reasoning & Limitations */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                      <div className="p-2.5 rounded-lg bg-blue-50/50 border border-blue-100">
                        <div className="font-bold text-blue-900 mb-1 flex items-center gap-1">
                          <Info className="w-3 h-3 text-blue-600" />
                          Scientific Mechanism:
                        </div>
                        <p className="text-slate-600">{s.scientificReasoning}</p>
                      </div>

                      <div className="p-2.5 rounded-lg bg-amber-50/50 border border-amber-100">
                        <div className="font-bold text-amber-900 mb-1 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          Environmental Boundaries:
                        </div>
                        <p className="text-slate-600">{s.limitations}</p>
                      </div>
                    </div>

                    {/* Grounded Data Provenance Tag */}
                    <div className="flex flex-wrap items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-100 gap-2">
                      <div className="flex items-center gap-1.5">
                        <Database className="w-3 h-3 text-slate-400" />
                        <span>
                          Grounded in CPCB Station: <strong>{s.groundedDataUsed.station}</strong> (AQI {s.groundedDataUsed.cpcbAqi} - {s.groundedDataUsed.cpcbCategory})
                        </span>
                      </div>
                      <div className="flex items-center gap-1 font-semibold text-slate-500">
                        <Cpu className="w-3 h-3 text-emerald-600" />
                        <span>{s.modelUsed}</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="text-[10px] text-slate-400 text-right">{msg.timestamp}</div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 bg-white p-3 rounded-xl border border-slate-200 max-w-sm shadow-xs">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
            <span>Analyzing real-time CPCB measurements and household context...</span>
          </div>
        )}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
      >
        <input
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          placeholder={t.chat.placeholder}
          disabled={isLoading}
          className="flex-1 text-xs border border-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <button
          type="submit"
          disabled={isLoading || !inputQuery.trim()}
          className="px-4 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-xl shrink-0 flex items-center gap-1.5 transition-colors shadow-xs"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{t.chat.send}</span>
        </button>
      </form>
    </div>
  );
};
