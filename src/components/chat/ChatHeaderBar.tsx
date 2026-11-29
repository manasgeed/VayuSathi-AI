// ============================================================
// src/components/chat/ChatHeaderBar.tsx
// Top header & quick evaluator prompt strip for GeminiChat
// ============================================================

'use client';

import React, { memo } from 'react';
import { AirQualityData } from '@/lib/aqi/types';
import { CpcbCategory } from '@/lib/aqi/types';
import { HouseholdProfile } from '@/lib/store/household';
import { Translations } from '@/lib/i18n';
import { Bot, Sparkles } from 'lucide-react';

interface ChatHeaderBarProps {
  aqData: AirQualityData;
  profile: HouseholdProfile;
  currentAqi: number | null;
  currentCat: CpcbCategory | null;
  isLoading: boolean;
  onQuickPrompt: (query: string) => void;
  t: Translations;
}

/**
 * Displays grounded telemetry badge and quick evaluator test prompts for AI Q&A.
 */
export const ChatHeaderBar: React.FC<ChatHeaderBarProps> = memo(function ChatHeaderBar({
  aqData,
  profile,
  currentAqi,
  currentCat,
  isLoading,
  onQuickPrompt,
  t,
}) {
  const badgeLabel =
    aqData.dataType === 'ground-station-observation'
      ? 'Ground Telemetry'
      : aqData.dataType === 'cams-global-forecast'
      ? 'CAMS Forecast'
      : 'Telemetry Unavailable';

  return (
    <>
      <div className="p-4 sm:px-5 bg-gradient-to-r from-[#071B2B] to-[#0D2838] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-cyan-500/20">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#10B981] to-[#14D4BD] flex items-center justify-center text-[#071B2B] shadow-sm shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-extrabold flex flex-wrap items-center gap-2">
              <span className="truncate">{t.chat.title}</span>
              <span className="text-[10px] font-bold bg-[#14D4BD]/15 text-[#14D4BD] border border-[#14D4BD]/30 px-2.5 py-0.5 rounded-full shrink-0">
                {badgeLabel}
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
              onClick={() => onQuickPrompt(q)}
              disabled={isLoading}
              className="text-[11px] text-left font-medium bg-white hover:bg-[#ECFDF5] text-[#071B2B] hover:text-[#047857] border border-[#C8DBE4] hover:border-[#10B981] px-3 py-1.5 rounded-xl transition-all max-w-full disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </>
  );
});
