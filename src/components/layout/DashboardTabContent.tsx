// ============================================================
// src/components/layout/DashboardTabContent.tsx
// Renders loading, error recovery banners, and active dashboard module views
// ============================================================

'use client';

import React, { memo } from 'react';
import { AirQualityData } from '@/lib/aqi/types';
import { extractSafeAqiMetric } from '@/lib/aqi/cpcb';
import { HouseholdProfile } from '@/lib/store/household';
import { GeocodeLocation } from '@/lib/geocoding';
import { Language, Translations } from '@/lib/i18n';
import { DailyHouseholdPlan } from '@/lib/planner/types';
import { TabKey } from '@/hooks/useAirQualityDashboard';
import { AqiHeroCard } from '@/components/aqi/AqiHeroCard';
import { PollutantGrid } from '@/components/aqi/PollutantGrid';
import { HourlyTrendCard } from '@/components/aqi/HourlyTrendCard';
import { CpcbScaleGuide } from '@/components/aqi/CpcbScaleGuide';
import { DailyActionPlan } from '@/components/planner/DailyActionPlan';
import { IndoorAirHub } from '@/components/indoor/IndoorAirHub';
import { CommuteAssistant } from '@/components/commute/CommuteAssistant';
import { CommunityHub } from '@/components/community/CommunityHub';
import { GeminiChat } from '@/components/chat/GeminiChat';
import { AlertOctagon, Loader2, RefreshCw } from 'lucide-react';

interface DashboardTabContentProps {
  activeTab: TabKey;
  location: GeocodeLocation;
  profile: HouseholdProfile;
  aqData: AirQualityData | null;
  dailyPlan: DailyHouseholdPlan | null;
  safeMetric: ReturnType<typeof extractSafeAqiMetric> | null;
  isLoadingAq: boolean;
  aqError: string | null;
  onRefresh: () => void;
  lang: Language;
  t: Translations;
}

/**
 * Displays loading/error states and routes the active tab to its domain workspace module.
 */
export const DashboardTabContent: React.FC<DashboardTabContentProps> = memo(
  function DashboardTabContent({
    activeTab,
    location,
    profile,
    aqData,
    dailyPlan,
    safeMetric,
    isLoadingAq,
    aqError,
    onRefresh,
    lang,
    t,
  }) {
    if (isLoadingAq && !aqData) {
      return (
        <div
          role="status"
          aria-live="polite"
          className="p-12 sm:p-16 bg-gradient-to-br from-[#071B2B] to-[#0D2838] text-white rounded-2xl border border-cyan-500/20 text-center space-y-3 shadow-atmo-hero"
        >
          <Loader2 className="w-8 h-8 animate-spin text-[#14D4BD] mx-auto" />
          <div className="text-sm font-bold text-white">
            Retrieving live atmospheric telemetry from {location.displayName}...
          </div>
          <p className="text-xs text-slate-300">
            Evaluating Indian CPCB NAQI breakpoints across available particulate and gaseous feeds.
          </p>
        </div>
      );
    }

    if (aqError && !aqData) {
      return (
        <div className="p-8 bg-red-50 rounded-2xl border border-red-200 text-center space-y-3 shadow-atmo-card">
          <AlertOctagon className="w-8 h-8 text-red-600 mx-auto" />
          <div className="text-sm font-bold text-red-950">Environmental Monitoring Feed Unavailable</div>
          <p className="text-xs text-red-700 max-w-md mx-auto">{aqError}</p>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry Live Connection
          </button>
        </div>
      );
    }

    if (activeTab === 'commute') {
      return <CommuteAssistant currentProfile={profile} lang={lang} t={t} />;
    }
    if (!aqData) return null;

    if (activeTab === 'overview' && safeMetric) {
      return (
        <div className="space-y-6">
          <AqiHeroCard data={aqData} isLoading={isLoadingAq} onRefresh={onRefresh} lang={lang} t={t} />
          <PollutantGrid data={aqData} lang={lang} t={t} />
          <HourlyTrendCard data={aqData} lang={lang} />
          <CpcbScaleGuide currentAqi={safeMetric.aqi} currentCategory={safeMetric.category} lang={lang} t={t} />
        </div>
      );
    }
    if (activeTab === 'actionPlan' && dailyPlan) {
      return <DailyActionPlan plan={dailyPlan} lang={lang} t={t} />;
    }
    if (activeTab === 'indoor') return <IndoorAirHub aqData={aqData} lang={lang} t={t} />;
    if (activeTab === 'community') return <CommunityHub aqData={aqData} profile={profile} lang={lang} />;
    if (activeTab === 'chat') return <GeminiChat aqData={aqData} profile={profile} lang={lang} t={t} />;
    return null;
  }
);
