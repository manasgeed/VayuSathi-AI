'use client';

import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SidebarNav } from '@/components/layout/SidebarNav';
import { LocationSearchModal } from '@/components/layout/LocationSearchModal';
import { OnboardingModal } from '@/components/household/OnboardingModal';
import { PersonaSwitcher } from '@/components/household/PersonaSwitcher';
import { AqiHeroCard } from '@/components/aqi/AqiHeroCard';
import { PollutantGrid } from '@/components/aqi/PollutantGrid';
import { HourlyTrendCard } from '@/components/aqi/HourlyTrendCard';
import { CpcbScaleGuide } from '@/components/aqi/CpcbScaleGuide';
import { DailyActionPlan } from '@/components/planner/DailyActionPlan';
import { IndoorAirHub } from '@/components/indoor/IndoorAirHub';
import { CommuteAssistant } from '@/components/commute/CommuteAssistant';
import { CommunityHub } from '@/components/community/CommunityHub';
import { GeminiChat } from '@/components/chat/GeminiChat';
import { extractSafeAqiMetric } from '@/lib/aqi/cpcb';
import { getTranslations } from '@/lib/i18n';
import { generateDailyActionPlan } from '@/lib/planner/generator';
import { useAirQualityDashboard } from '@/hooks/useAirQualityDashboard';
import { AlertOctagon, Loader2, RefreshCw } from 'lucide-react';

/**
 * Root VayuSathi AI Atmospheric Intelligence dashboard page.
 */
export default function HomeDashboard() {
  const {
    lang,
    setLang,
    activeTab,
    setActiveTab,
    profile,
    location,
    aqData,
    isLoadingAq,
    aqError,
    isLocationModalOpen,
    setIsLocationModalOpen,
    isProfileModalOpen,
    setIsProfileModalOpen,
    triggerRefresh,
    handleSelectLocation,
    handleSelectPersona,
    handleSaveProfile,
    handleResetProfile,
  } = useAirQualityDashboard();

  const t = getTranslations(lang);
  const dailyPlan = aqData ? generateDailyActionPlan(aqData, profile) : null;
  const safeMetric = aqData ? extractSafeAqiMetric(aqData) : null;

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[268px_minmax(0,1fr)] lg:grid-rows-[auto_1fr_auto] bg-[#F1F7F9] text-[#071B2B]">
      <SidebarNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        location={location}
        profile={profile}
        t={t}
      />

      <div className="col-start-1 row-start-1 sticky top-0 z-40 lg:col-start-2 lg:row-start-1 min-w-0">
        <Header
          currentLocation={location}
          currentProfile={profile}
          lang={lang}
          onToggleLang={() => setLang(lang === 'en' ? 'hi' : 'en')}
          onOpenLocationModal={() => setIsLocationModalOpen(true)}
          onOpenProfileModal={() => setIsProfileModalOpen(true)}
          t={t}
        />
      </div>

      <main
        id="main-content"
        role="tabpanel"
        tabIndex={-1}
        aria-labelledby={`tab-${activeTab}`}
        className="col-start-1 row-start-3 lg:col-start-2 lg:row-start-2 flex-1 min-w-0 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5 sm:space-y-6 focus:outline-none"
      >
        <PersonaSwitcher currentProfile={profile} onSelectPersona={handleSelectPersona} t={t} />

        {isLoadingAq && !aqData && (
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
        )}

        {aqError && !aqData && (
          <div className="p-8 bg-red-50 rounded-2xl border border-red-200 text-center space-y-3 shadow-atmo-card">
            <AlertOctagon className="w-8 h-8 text-red-600 mx-auto" />
            <div className="text-sm font-bold text-red-950">Environmental Monitoring Feed Unavailable</div>
            <p className="text-xs text-red-700 max-w-md mx-auto">{aqError}</p>
            <button
              type="button"
              onClick={triggerRefresh}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry Live Connection
            </button>
          </div>
        )}

        {aqData && activeTab === 'overview' && safeMetric && (
          <div className="space-y-6">
            <AqiHeroCard data={aqData} isLoading={isLoadingAq} onRefresh={triggerRefresh} lang={lang} t={t} />
            <PollutantGrid data={aqData} lang={lang} t={t} />
            <HourlyTrendCard data={aqData} lang={lang} />
            <CpcbScaleGuide currentAqi={safeMetric.aqi} currentCategory={safeMetric.category} lang={lang} t={t} />
          </div>
        )}

        {aqData && activeTab === 'actionPlan' && dailyPlan && (
          <DailyActionPlan plan={dailyPlan} lang={lang} t={t} />
        )}

        {aqData && activeTab === 'indoor' && <IndoorAirHub aqData={aqData} lang={lang} t={t} />}

        {activeTab === 'commute' && <CommuteAssistant currentProfile={profile} lang={lang} t={t} />}

        {aqData && activeTab === 'community' && <CommunityHub aqData={aqData} profile={profile} lang={lang} />}

        {aqData && activeTab === 'chat' && <GeminiChat aqData={aqData} profile={profile} lang={lang} t={t} />}
      </main>

      <LocationSearchModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        currentLocation={location}
        onSelectLocation={handleSelectLocation}
        t={t}
      />

      <OnboardingModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        currentProfile={profile}
        onSaveProfile={handleSaveProfile}
        onResetDefault={handleResetProfile}
        t={t}
      />

      <div className="col-start-1 row-start-4 lg:col-start-2 lg:row-start-3 min-w-0">
        <Footer t={t} />
      </div>
    </div>
  );
}
