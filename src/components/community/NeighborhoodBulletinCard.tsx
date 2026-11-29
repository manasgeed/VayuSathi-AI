// ============================================================
// src/components/community/NeighborhoodBulletinCard.tsx
// WhatsApp-ready bilingual neighborhood smog alert card with copy action
// ============================================================

'use client';

import React, { memo } from 'react';
import { Language } from '@/lib/i18n';
import { Check, Copy, Share2, Sparkles } from 'lucide-react';

interface NeighborhoodBulletinCardProps {
  lang: Language;
  advisoryText: string | null;
  copied: boolean;
  onGenerate: () => void;
  onCopy: () => void;
}

/**
 * Generates and copies live telemetry-grounded RWA WhatsApp advisories.
 */
export const NeighborhoodBulletinCard: React.FC<NeighborhoodBulletinCardProps> = memo(
  function NeighborhoodBulletinCard({ lang, advisoryText, copied, onGenerate, onCopy }) {
    return (
      <div className="atmo-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-[#071B2B] text-[#38BDF8] shrink-0 mt-0.5">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#071B2B]">
                {lang === 'hi' ? 'सोसाइटी व स्कूल व्हाट्सएप सूचना जनरेटर' : 'Live Society / School Bulletin Generator'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Draft a grounded alert for your neighborhood WhatsApp group or school board using real local air
                telemetry.
              </p>
            </div>
          </div>

          <button type="button" onClick={onGenerate} className="atmo-btn-primary shrink-0 self-start sm:self-auto">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{lang === 'hi' ? 'लाइव सूचना तैयार करें' : 'Generate Society Bulletin'}</span>
          </button>
        </div>

        {advisoryText && (
          <div className="mt-4 p-4 sm:p-5 rounded-xl bg-[#071B2B] text-slate-100 text-xs space-y-3 border border-cyan-500/20 shadow-sm">
            <pre className="whitespace-pre-wrap font-sans leading-relaxed">{advisoryText}</pre>
            <div className="flex justify-end pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={onCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied to Clipboard' : 'Copy Bulletin'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }
);
