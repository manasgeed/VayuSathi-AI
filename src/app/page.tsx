'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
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

import { AirQualityData } from '@/lib/aqi/types';
import { buildUnavailableAirQualityData, extractSafeAqiMetric } from '@/lib/aqi/cpcb';
import {
  HouseholdProfile,
  DEFAULT_HOUSEHOLD,
  loadStoredHousehold,
  saveStoredHousehold,
  clearStoredHousehold,
} from '@/lib/store/household';
import { GeocodeLocation, INDIAN_CITY_PRESETS } from '@/lib/geocoding';
import { Language, getTranslations } from '@/lib/i18n';
import { generateDailyActionPlan } from '@/lib/planner/generator';

import {
  Activity,
  CalendarCheck,
  Home,
  Navigation2,
  Users,
  MessageSquare,
  AlertOctagon,
  Loader2,
  RefreshCw,
} from 'lucide-react';

type TabKey = 'overview' | 'actionPlan' | 'indoor' | 'commute' | 'community' | 'chat';

export default function HomeDashboard() {
  const [lang, setLang] = useState<Language>('en');
  const t = getTranslations(lang);

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [profile, setProfile] = useState<HouseholdProfile>(DEFAULT_HOUSEHOLD);
  const [location, setLocation] = useState<GeocodeLocation>(INDIAN_CITY_PRESETS[0]); // Anand Vihar, Delhi

  const [aqData, setAqData] = useState<AirQualityData | null>(null);
  const [isLoadingAq, setIsLoadingAq] = useState<boolean>(true);
  const [aqError, setAqError] = useState<string | null>(null);

  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Initialize stored household on client mount
  useEffect(() => {
    const stored = loadStoredHousehold();
    setProfile(stored);
    if (stored.location) {
      setLocation(stored.location);
    }
  }, []);

  // Fetch real-time AQI from API
  const fetchLiveAirQuality = useCallback(
    async (loc: GeocodeLocation, bypassCache = false) => {
      if (loc.coordinatesAvailable === false) {
        setIsLoadingAq(false);
        setAqError(null);
        setAqData(
          buildUnavailableAirQualityData({
            state: 'location-unavailable',
            locationName: loc.displayName || loc.name,
            reason:
              'Coordinates could not be resolved for this postal locality. Select a nearby city or hub to retrieve air telemetry.',
          })
        );
        return;
      }

      setIsLoadingAq(true);
      setAqError(null);
      try {
        const queryParams = new URLSearchParams({
          lat: loc.latitude.toString(),
          lon: loc.longitude.toString(),
          locationName: loc.displayName || loc.name,
          refresh: bypassCache ? 'true' : 'false',
        });

        const res = await fetch(`/api/aqi?${queryParams.toString()}`);
        const json = await res.json();

        if (json.success && json.data) {
          setAqData(json.data);
        } else {
          throw new Error(json.message || json.error || 'Failed to fetch AQI data');
        }
      } catch (err: any) {
        console.error('AQI Fetch error:', err instanceof Error ? err.message : 'Request failed');
        setAqError(
          err.message ||
            'Unable to connect to external environmental monitoring network. Please try refreshing.'
        );
      } finally {
        setIsLoadingAq(false);
      }
    },
    []
  );

  // Fetch whenever location coordinates change
  useEffect(() => {
    fetchLiveAirQuality(location);
  }, [location, fetchLiveAirQuality]);

  const handleSelectLocation = (newLoc: GeocodeLocation) => {
    setAqData(null);
    setLocation(newLoc);
    const updated = { ...profile, location: newLoc };
    setProfile(updated);
    saveStoredHousehold(updated);
  };

  const handleSelectPersona = (newProfile: HouseholdProfile) => {
    setAqData(null);
    setProfile(newProfile);
    setLocation(newProfile.location);
    saveStoredHousehold(newProfile);
  };

  const handleSaveProfile = (updated: HouseholdProfile) => {
    setProfile(updated);
    saveStoredHousehold(updated);
  };

  const handleResetProfile = () => {
    clearStoredHousehold();
    setProfile(DEFAULT_HOUSEHOLD);
    setLocation(DEFAULT_HOUSEHOLD.location);
  };

  // Generate dynamic action plan whenever AQ data or profile updates
  const dailyPlan = aqData ? generateDailyActionPlan(aqData, profile) : null;

  const tabs: { key: TabKey; label: string; icon: React.ElementType; badge?: string }[] = [
    { key: 'overview', label: t.tabs.overview, icon: Activity },
    { key: 'actionPlan', label: t.tabs.actionPlan, icon: CalendarCheck, badge: 'Dynamic' },
    { key: 'indoor', label: t.tabs.indoorAir, icon: Home },
    { key: 'commute', label: t.tabs.commute, icon: Navigation2 },
    { key: 'community', label: t.tabs.community, icon: Users },
    { key: 'chat', label: t.tabs.assistant, icon: MessageSquare, badge: 'GenAI' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Header */}
      <Header
        currentLocation={location}
        currentProfile={profile}
        lang={lang}
        onToggleLang={() => setLang(lang === 'en' ? 'hi' : 'en')}
        onOpenLocationModal={() => setIsLocationModalOpen(true)}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
        t={t}
      />

      {/* Main Content Area */}
      <main
        id="main-content"
        role="tabpanel"
        tabIndex={-1}
        aria-labelledby={`tab-${activeTab}`}
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 focus:outline-none"
      >
        {/* Quick Demo Persona Switcher (For Evaluators & Judges) */}
        <PersonaSwitcher
          currentProfile={profile}
          onSelectPersona={handleSelectPersona}
          t={t}
        />

        {/* Navigation Tabs Bar */}
        <nav aria-label="Main navigation tabs" className="bg-white rounded-2xl border border-slate-200 p-1.5 sm:p-2 shadow-xs">
          <div
            role="tablist"
            aria-label="VayuSathi AI modules"
            className="flex items-center gap-1 overflow-x-auto no-scrollbar"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  id={`tab-${tab.key}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="main-content"
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span
                      className={`text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded-full ${
                        isActive
                          ? 'bg-emerald-800 text-emerald-100'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div >
        </nav>

        {/* Global Loading / Error State Handling */}
        {isLoadingAq && !aqData && (
          <div
            role="status"
            aria-live="polite"
            className="p-16 bg-white rounded-2xl border border-slate-200 text-center space-y-3"
          >
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600 mx-auto" />
            <div className="text-sm font-bold text-slate-800">
              Retrieving live atmospheric telemetry from {location.displayName}...
            </div>
            <p className="text-xs text-slate-500">
              Computing Indian CPCB NAQI sub-indices for PM2.5, PM10, NO₂, SO₂, CO, and O₃.
            </p>
          </div>
        )}

        {aqError && !aqData && (
          <div className="p-8 bg-red-50 rounded-2xl border border-red-200 text-center space-y-3">
            <AlertOctagon className="w-8 h-8 text-red-600 mx-auto" />
            <div className="text-sm font-bold text-red-950">
              Environmental Monitoring Feed Unavailable
            </div>
            <p className="text-xs text-red-700 max-w-md mx-auto">{aqError}</p>
            <button
              onClick={() => fetchLiveAirQuality(location, true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry Live Connection
            </button>
          </div>
        )}

        {/* Tab 1: Live Air Quality Overview */}
        {aqData && activeTab === 'overview' && (
          <div className="space-y-6">
            <AqiHeroCard
              data={aqData}
              isLoading={isLoadingAq}
              onRefresh={() => fetchLiveAirQuality(location, true)}
              lang={lang}
              t={t}
            />

            <PollutantGrid data={aqData} lang={lang} t={t} />

            <HourlyTrendCard data={aqData} lang={lang} />

            {(() => {
              const safeMetric = extractSafeAqiMetric(aqData);
              return (
                <CpcbScaleGuide
                  currentAqi={safeMetric.aqi}
                  currentCategory={safeMetric.category}
                  lang={lang}
                  t={t}
                />
              );
            })()}
          </div>
        )}

        {/* Tab 2: Daily Action Plan */}
        {aqData && activeTab === 'actionPlan' && dailyPlan && (
          <DailyActionPlan plan={dailyPlan} lang={lang} t={t} />
        )}

        {/* Tab 3: Indoor Air Quality & CADR Hub */}
        {aqData && activeTab === 'indoor' && (
          <IndoorAirHub aqData={aqData} lang={lang} t={t} />
        )}

        {/* Tab 4: Clean Commute & Impact Assistant */}
        {activeTab === 'commute' && (
          <CommuteAssistant currentProfile={profile} lang={lang} t={t} />
        )}

        {/* Tab 5: Community Action & RWA Resilience Hub */}
        {aqData && activeTab === 'community' && (
          <CommunityHub aqData={aqData} profile={profile} lang={lang} />
        )}

        {/* Tab 6: Gemini GenAI Assistant */}
        {aqData && activeTab === 'chat' && (
          <GeminiChat
            aqData={aqData}
            profile={profile}
            lang={lang}
            t={t}
          />
        )}
      </main>

      {/* Modals */}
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

      {/* Footer */}
      <Footer t={t} />
    </div>
  );
}
