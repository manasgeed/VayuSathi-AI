// ============================================================
// src/components/layout/Header.tsx
// Sticky top atmospheric console header with location, profile & language toggles
// ============================================================

'use client';

import React, { memo } from 'react';
import { GeocodeLocation } from '@/lib/geocoding';
import { HouseholdProfile } from '@/lib/store/household';
import { Language, Translations } from '@/lib/i18n';
import { Wind, MapPin, Users, Globe, Sliders, ChevronDown } from 'lucide-react';

interface HeaderProps {
  currentLocation: GeocodeLocation;
  currentProfile: HouseholdProfile;
  lang: Language;
  onToggleLang: () => void;
  onOpenLocationModal: () => void;
  onOpenProfileModal: () => void;
  t: Translations;
}

/**
 * Renders top bar with location selector, household editor, and EN/HI switcher.
 */
export const Header: React.FC<HeaderProps> = memo(function Header({
  currentLocation,
  currentProfile,
  lang,
  onToggleLang,
  onOpenLocationModal,
  onOpenProfileModal,
  t,
}) {
  return (
    <header
      aria-label="VayuSathi AI application header"
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#DCE8EE]"
    >
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-1.5 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0 lg:shrink lg:flex-1 overflow-hidden">
            <div className="lg:hidden w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-gradient-to-br from-[#071B2B] via-[#0D2838] to-[#10B981] flex items-center justify-center text-[#14D4BD] shadow-sm ring-1 ring-[#14D4BD]/30 shrink-0">
              <Wind className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 min-w-0">
                <span className="lg:hidden text-xs sm:text-base font-extrabold tracking-tight text-[#071B2B] whitespace-nowrap">
                  {t.appName}
                </span>
                <span className="hidden lg:inline-block text-sm font-bold tracking-tight text-[#071B2B] whitespace-nowrap">
                  {lang === 'hi'
                    ? 'वायुमंडलीय बुद्धिमत्ता कंसोल'
                    : 'Atmospheric Intelligence Console'}
                </span>
                <span className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#10B981]/10 text-[#047857] border border-[#10B981]/25 whitespace-nowrap shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                  CPCB Scale
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden md:block truncate">{t.tagline}</p>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 min-w-0 shrink-0">
            <button
              type="button"
              onClick={onOpenLocationModal}
              className="group flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 min-h-[36px] sm:min-h-[38px] rounded-xl border border-[#C8DBE4] bg-[#F6FAFC] hover:bg-white hover:border-[#10B981] text-[#071B2B] transition-all text-[11px] sm:text-xs font-semibold shadow-sm"
              title="Change monitoring location"
            >
              <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-md bg-[#10B981]/15 text-[#047857] flex items-center justify-center shrink-0">
                <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
              </span>
              <span className="truncate max-w-[68px] sm:max-w-[140px] xl:max-w-[175px]">
                {currentLocation.name}
              </span>
              <ChevronDown className="w-3 h-3 text-slate-400 group-hover:text-[#047857] hidden sm:inline shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenProfileModal}
              className="group flex items-center gap-1.5 px-2 sm:px-3 py-1.5 min-h-[36px] sm:min-h-[38px] rounded-xl border border-[#C8DBE4] bg-white hover:bg-[#F6FAFC] hover:border-[#38BDF8] text-[#071B2B] transition-all text-xs font-semibold shrink-0"
              title="Customize household profile"
            >
              <Users className="w-3.5 h-3.5 text-[#0D2838] shrink-0" aria-hidden="true" />
              <span className="truncate max-w-[110px] xl:max-w-[145px] hidden md:inline">
                {currentProfile.name}
              </span>
              <Sliders className="w-3 h-3 text-slate-400 group-hover:text-[#0D2838] hidden sm:inline shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 min-h-[36px] sm:min-h-[38px] rounded-xl border border-[#0D2838]/15 bg-[#071B2B] hover:bg-[#0D2838] text-white text-[11px] sm:text-xs font-bold shrink-0 whitespace-nowrap transition-colors shadow-sm"
              title="Switch Language / भाषा बदलें"
            >
              <Globe className="w-3.5 h-3.5 text-[#14D4BD] shrink-0" aria-hidden="true" />
              <span>{lang === 'en' ? 'हिन्दी' : 'EN'}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
});
