// ============================================================
// src/app/page.tsx
// Root VayuSathi AI Atmospheric Intelligence dashboard shell
// ============================================================

'use client';

import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SidebarNav } from '@/components/layout/SidebarNav';
import { LocationSearchModal } from '@/components/layout/LocationSearchModal';
import { DashboardTabContent } from '@/components/layout/DashboardTabContent';
import { OnboardingModal } from '@/components/household/OnboardingModal';
import { PersonaSwitcher } from '@/components/household/PersonaSwitcher';
import { extractSafeAqiMetric } from '@/lib/aqi/cpcb';
import { getTranslations } from '@/lib/i18n';
import { generateDailyActionPlan } from '@/lib/planner/generator';
import { useAirQualityDashboard } from '@/hooks/useAirQualityDashboard';

/**
 * Root VayuSathi AI Atmospheric Intelligence dashboard page.
 */
export default function HomeDashboard() {
  const dash = useAirQualityDashboard();
  const t = getTranslations(dash.lang);
  const dailyPlan = dash.aqData ? generateDailyActionPlan(dash.aqData, dash.profile) : null;
  const safeMetric = dash.aqData ? extractSafeAqiMetric(dash.aqData) : null;

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[268px_minmax(0,1fr)] lg:grid-rows-[auto_1fr_auto] bg-[#F1F7F9] text-[#071B2B]">
      <SidebarNav
        activeTab={dash.activeTab}
        onSelectTab={dash.setActiveTab}
        location={dash.location}
        profile={dash.profile}
        t={t}
      />

      <div className="col-start-1 row-start-1 sticky top-0 z-40 lg:col-start-2 lg:row-start-1 min-w-0">
        <Header
          currentLocation={dash.location}
          currentProfile={dash.profile}
          lang={dash.lang}
          onToggleLang={() => dash.setLang(dash.lang === 'en' ? 'hi' : 'en')}
          onOpenLocationModal={() => dash.setIsLocationModalOpen(true)}
          onOpenProfileModal={() => dash.setIsProfileModalOpen(true)}
          t={t}
        />
      </div>

      <main
        id="main-content"
        role="tabpanel"
        tabIndex={-1}
        aria-labelledby={`tab-${dash.activeTab}`}
        className="col-start-1 row-start-3 lg:col-start-2 lg:row-start-2 flex-1 min-w-0 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5 sm:space-y-6 focus:outline-none"
      >
        <PersonaSwitcher currentProfile={dash.profile} onSelectPersona={dash.handleSelectPersona} t={t} />

        <DashboardTabContent
          activeTab={dash.activeTab}
          location={dash.location}
          profile={dash.profile}
          aqData={dash.aqData}
          dailyPlan={dailyPlan}
          safeMetric={safeMetric}
          isLoadingAq={dash.isLoadingAq}
          aqError={dash.aqError}
          onRefresh={dash.triggerRefresh}
          lang={dash.lang}
          t={t}
        />
      </main>

      <LocationSearchModal
        isOpen={dash.isLocationModalOpen}
        onClose={() => dash.setIsLocationModalOpen(false)}
        currentLocation={dash.location}
        onSelectLocation={dash.handleSelectLocation}
        t={t}
      />

      <OnboardingModal
        isOpen={dash.isProfileModalOpen}
        onClose={() => dash.setIsProfileModalOpen(false)}
        currentProfile={dash.profile}
        onSaveProfile={dash.handleSaveProfile}
        onResetDefault={dash.handleResetProfile}
        t={t}
      />

      <div className="col-start-1 row-start-4 lg:col-start-2 lg:row-start-3 min-w-0">
        <Footer t={t} />
      </div>
    </div>
  );
}
