// ============================================================
// src/components/chat/ChatMessageCard.tsx
// Structured AI chat bubble showing grounded CPCB/Indicative badges & citations
// ============================================================

'use client';

import React, { memo } from 'react';
import { ChatMessage } from '@/lib/ai/types';
import { AlertTriangle, Bot, CheckCircle2, Cpu, Database, Info, User } from 'lucide-react';

interface ChatMessageCardProps {
  msg: ChatMessage;
}

/**
 * Renders an individual user or structured Gemini AI assistant message card.
 */
export const ChatMessageCard: React.FC<ChatMessageCardProps> = memo(function ChatMessageCard({ msg }) {
  const isUser = msg.sender === 'user';
  const s = msg.structuredData;

  return (
    <div className={`flex gap-3 max-w-3xl ${isUser ? 'ml-auto flex-row-reverse' : ''}`}>
      <div
        className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center shadow-sm ${
          isUser ? 'bg-[#071B2B] text-[#38BDF8]' : 'bg-gradient-to-br from-[#059669] to-[#14D4BD] text-white'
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

        {s && (
          <div className="space-y-3 pt-3 border-t border-[#E8F1F5]">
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
                  {s.mode === 'gemini-live' ? `Live Gemini AI (${s.modelUsed})` : `Fallback Engine (${s.modelUsed})`}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="text-[10px] text-right tabular-nums text-slate-400">{msg.timestamp}</div>
      </div>
    </div>
  );
});
