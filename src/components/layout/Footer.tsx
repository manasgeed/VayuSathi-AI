// ============================================================
// src/components/layout/Footer.tsx
// Application footer displaying CPCB attribution and regulatory notices
// ============================================================

import React, { memo } from 'react';
import { Translations } from '@/lib/i18n';
import { ShieldAlert, ExternalLink, Info, Wind } from 'lucide-react';

interface FooterProps {
  t: Translations;
}

/**
 * Renders scientific standards attribution and medical non-diagnosis disclaimer footer.
 */
export const Footer: React.FC<FooterProps> = memo(function Footer({ t }) {
  return (
    <footer
      aria-label="Application footer"
      className="bg-[#071B2B] text-slate-300 mt-12 border-t border-cyan-500/15 text-xs"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#10B981] to-[#14D4BD] flex items-center justify-center text-[#071B2B]">
                <Wind className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="text-sm font-extrabold tracking-tight text-white">{t.appName}</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-xs">
              A household-first atmospheric intelligence and decision-support platform engineered
              specifically for Indian families navigating severe winter smog and urban air pollution.
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0D2838] border border-cyan-500/20 text-[11px] text-[#14D4BD] font-semibold">
              PromptWars Virtual 2026 | Challenge 06
            </div>
          </div>

          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[#14D4BD]" aria-hidden="true" />
              Scientific Standards & Telemetry
            </div>
            <ul className="space-y-2 text-slate-400 text-xs leading-relaxed">
              <li>
                • <strong className="text-slate-100">CPCB NAQI Breakpoints:</strong> Indian National
                Air Quality Index standard (Oct 2014) computed mathematically across 8 pollutants.
              </li>
              <li>
                • <strong className="text-slate-100">Atmospheric Model:</strong> Copernicus CAMS
                Global (~45 km grid forecast) via Open-Meteo API.
              </li>
              <li>
                • <strong className="text-slate-100">Ground Monitors:</strong> Agency station feeds
                (such as CPCB / State PCBs) relayed live without caching via WAQI API when
                configured.
              </li>
            </ul>
          </div>

          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              Regulatory & Health Notice
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              VayuSathi AI provides environmental risk reduction guidance and decision support. It
              does not provide clinical medical diagnosis. Individuals with severe chronic
              respiratory conditions should follow their pulmonologist’s prescribed medical care.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400">
          <div>
            © 2026 VayuSathi AI • Engineered with Next.js, TypeScript, Tailwind & Google Gemini SDK.
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://cpcb.nic.in/National-Air-Quality-Index/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#38BDF8] hover:text-[#14D4BD] inline-flex items-center gap-1 font-medium transition-colors"
            >
              CPCB India Guidelines <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
});
