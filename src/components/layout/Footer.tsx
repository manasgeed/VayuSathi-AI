import React from 'react';
import { Translations } from '@/lib/i18n';
import { ShieldAlert, ExternalLink, Info } from 'lucide-react';

interface FooterProps {
  t: Translations;
}

export const Footer: React.FC<FooterProps> = ({ t }) => {
  return (
    <footer
      aria-label="Application footer"
      className="bg-slate-900 text-slate-300 mt-16 border-t border-slate-800 text-xs"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand & Purpose */}
          <div>
            <div className="text-sm font-bold text-white mb-2">{t.appName}</div>
            <p className="text-slate-400 leading-relaxed text-xs">
              A household-first environmental intelligence and decision-support platform engineered
              specifically for Indian families navigating severe winter smog and urban air pollution.
            </p>
            <div className="mt-3 text-[11px] text-emerald-400 font-medium">
              PromptWars Virtual 2026 | Challenge 06: Urban Air Quality Assistant
            </div>
          </div>

          {/* Scientific Standards & Attribution */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-emerald-400" />
              Scientific Standards & Data
            </div>
            <ul className="space-y-1.5 text-slate-400 text-xs">
              <li>
                • <strong className="text-slate-200">CPCB NAQI Breakpoints:</strong> Indian National
                Air Quality Index standard (Oct 2014) computed mathematically.
              </li>
              <li>
                • <strong className="text-slate-200">Atmospheric Model:</strong> Copernicus CAMS
                Global (~45 km grid forecast) via Open-Meteo API.
              </li>
              <li>
                • <strong className="text-slate-200">Ground Monitors:</strong> Agency station feeds
                (such as CPCB / State PCBs) relayed live without caching via WAQI API when
                configured.
              </li>
            </ul>
          </div>

          {/* Environmental Health Disclaimer */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              Regulatory & Health Notice
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              VayuSathi AI provides environmental risk reduction guidance and decision support. It
              does not provide clinical medical diagnosis. Individuals with severe chronic
              respiratory conditions should follow their pulmonologist’s prescribed medical care.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <div>
            © 2026 VayuSathi AI • Built with Next.js, TypeScript, Tailwind & Google Gemini SDK.
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://cpcb.nic.in/National-Air-Quality-Index/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-emerald-400 flex items-center gap-1 transition-colors"
            >
              CPCB India Guidelines <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
