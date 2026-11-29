// ============================================================
// src/components/indoor/IndoorAirHub.tsx
// Indoor air quality mitigation hub pairing CADR, ventilation & IAQ hacks
// ============================================================

'use client';

import React from 'react';
import { AirQualityData } from '@/lib/aqi/types';
import { extractSafeAqiMetric } from '@/lib/aqi/cpcb';
import { Translations, Language } from '@/lib/i18n';
import { CadrCalculatorSection } from './CadrCalculatorSection';
import { WindowVentilationCard } from './WindowVentilationCard';
import { IaqHacksGrid } from './IaqHacksGrid';

interface IndoorAirHubProps {
  aqData: AirQualityData;
  lang: Language;
  t: Translations;
}

/**
 * Indoor Air Quality hub composing room CADR calculation, ventilation timing, and IAQ hacks.
 */
export const IndoorAirHub: React.FC<IndoorAirHubProps> = ({ aqData, lang: _lang, t }) => {
  const safeMetric = extractSafeAqiMetric(aqData);

  return (
    <div className="space-y-6">
      <CadrCalculatorSection t={t} />
      <WindowVentilationCard
        aqData={aqData}
        outdoorAqi={safeMetric.aqi}
        outdoorCategory={safeMetric.category}
        isAvailable={safeMetric.isAvailable}
        t={t}
      />
      <IaqHacksGrid t={t} />
    </div>
  );
};
