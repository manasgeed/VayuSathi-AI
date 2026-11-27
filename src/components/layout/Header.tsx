'use client';

import React from 'react';
import { GeocodeLocation } from '@/lib/geocoding';
import { HouseholdProfile } from '@/lib/store/household';
import { Language, Translations } from '@/lib/i18n';
import { Wind, MapPin, Users, Globe, Sliders } from 'lucide-react';

interface HeaderProps {
  currentLocation: GeocodeLocation;
  currentProfile: HouseholdProfile;
  lang: Language;
  onToggleLang: () => void;
  onOpenLocationModal: () => void;
  onOpenProfileModal: () => void;
  t: Translations;
}

export const Header: React.FC<HeaderProps> = ({
  currentLocation,
  currentProfile,
  lang,
  onToggleLang,
  onOpenLocationModal,
  onOpenProfileModal,
  t,
}) => {
  return (
    <header
      aria-label="VayuSathi AI application header"
      className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-1.5 sm:gap-2">
          {/* Logo & Product Identity */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1 overflow-hidden">
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-emerald-700 to-teal-500 flex items-center justify-center text-white shadow-xs shrink-0">
              <Wind className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 flex-1 overflow-hidden">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs sm:text-base font-extrabold tracking-tight text-slate-900 truncate">
                  {t.appName}
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 whitespace-nowrap shrink-0">
                  CPCB Scale
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block truncate">{t.tagline}</p>
            </div>
          </div>

          {/* Location & Household Quick Controls */}
          <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            {/* Location Pill */}
            <button
              onClick={onOpenLocationModal}
              className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40 text-slate-700 transition-colors text-[11px] sm:text-xs font-medium"
              title="Change monitoring location"
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="truncate max-w-[74px] sm:max-w-[200px]">
                {currentLocation.name}
              </span>
            </button>

            {/* Profile Pill */}
            <button
              onClick={onOpenProfileModal}
              className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 transition-colors text-xs font-medium shrink-0"
              title="Customize household profile"
            >
              <Users className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="truncate max-w-[100px] sm:max-w-[140px] hidden md:inline">
                {currentProfile.name}
              </span>
              <Sliders className="w-3 h-3 text-slate-400 hidden sm:inline md:hidden shrink-0" />
            </button>

            {/* Language Toggle */}
            <button
              onClick={onToggleLang}
              className="flex items-center gap-1 px-1.5 sm:px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11px] sm:text-xs font-semibold shrink-0 whitespace-nowrap"
              title="Switch Language / भाषा बदलें"
            >
              <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>{lang === 'en' ? 'हिन्दी' : 'EN'}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
