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
  Wind,
  Radio,
  ShieldCheck,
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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[268px_minmax(0,1fr)] lg:grid-rows-[auto_1fr_auto] bg-[#F1F7F9] text-[#071B2B]">
      {/* Dark Atmospheric Sidebar (Desktop) & Compact Scrollable Nav Rail (Mobile) */}
      <aside className="col-start-1 row-start-2 sticky top-16 z-30 lg:sticky lg:top-0 lg:h-screen lg:col-start-1 lg:row-start-1 lg:row-span-3 bg-[#071B2B] text-white border-b lg:border-b-0 lg:border-r border-cyan-500/15 flex flex-col justify-between overflow-hidden">
        {/* Subtle Top-Left Atmospheric Glow on Desktop */}
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute -top-24 -left-24 w-64 h-64 rounded-full bg-[#14D4BD]/10 blur-3xl"
        />

        <div className="relative flex flex-col lg:h-full">
          {/* Desktop Prominent Brand Header */}
          <div className="hidden lg:flex flex-col px-5 pt-6 pb-5 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#10B981] to-[#14D4BD] flex items-center justify-center text-[#071B2B] shadow-atmo-glow shrink-0">
                <Wind className="w-5 h-5 stroke-[2.25]" />
              </div>
              <div className="min-w-0">
                <div className="text-base font-extrabold tracking-tight text-white truncate">
                  {t.appName}
                </div>
                <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#14D4BD]">
                  Atmospheric AI
                </div>
              </div>
            </div>
            <p className="mt-2.5 text-[11px] text-slate-400 leading-snug">{t.tagline}</p>
          </div>

          {/* Single Shared Responsive Navigation Tablist */}
          <nav
            aria-label="Main navigation tabs"
            className="px-2.5 py-2 lg:px-3.5 lg:py-5 lg:flex-1 lg:overflow-y-auto"
          >
            <div className="hidden lg:block px-2.5 mb-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Intelligence Modules
            </div>
            <div
              role="tablist"
              aria-label="VayuSathi AI modules"
              className="flex flex-row lg:flex-col items-center lg:items-stretch gap-1.5 overflow-x-auto lg:overflow-x-visible no-scrollbar"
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
                    className={`group relative flex items-center gap-2 lg:gap-3 px-3 py-2 lg:px-3.5 lg:py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 shrink-0 ${
                      isActive
                        ? 'bg-gradient-to-r from-[#0D2838] to-[#12374A] text-white ring-1 ring-[#14D4BD]/40 shadow-sm'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {/* Desktop active vertical bar accent */}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="hidden lg:block absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#14D4BD]"
                      />
                    )}
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? 'text-[#14D4BD]' : 'text-slate-400 group-hover:text-[#38BDF8]'
                      }`}
                    />
                    <span className="lg:flex-1 lg:text-left truncate">{tab.label}</span>
                    {tab.badge && (
                      <span
                        className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full shrink-0 ${
                          isActive
                            ? 'bg-[#14D4BD]/20 text-[#14D4BD] border border-[#14D4BD]/30'
                            : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Desktop Telemetry & Household Status Footer Card */}
          <div className="hidden lg:block p-4 m-3.5 rounded-xl bg-[#0D2838]/90 border border-white/10 space-y-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                <Radio className="w-3.5 h-3.5 text-[#14D4BD]" />
                Active Node
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981]">
                Live API
              </span>
            </div>
            <div className="text-xs font-bold text-white truncate">{location.name}</div>
            <div className="pt-2 border-t border-white/10 flex items-center gap-1.5 text-[10px] text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
              <span>Profile: {profile.name}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Top Application Header Bar */}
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

      {/* Main Content Workspace */}
      <main
        id="main-content"
        role="tabpanel"
        tabIndex={-1}
        aria-labelledby={`tab-${activeTab}`}
        className="col-start-1 row-start-3 lg:col-start-2 lg:row-start-2 flex-1 min-w-0 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5 sm:space-y-6 focus:outline-none"
      >
        {/* Quick Demo Persona Switcher */}
        <PersonaSwitcher
          currentProfile={profile}
          onSelectPersona={handleSelectPersona}
          t={t}
        />

        {/* Global Loading / Error State Handling */}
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
            <div className="text-sm font-bold text-red-950">
              Environmental Monitoring Feed Unavailable
            </div>
            <p className="text-xs text-red-700 max-w-md mx-auto">{aqError}</p>
            <button
              type="button"
              onClick={() => fetchLiveAirQuality(location, true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors"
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
      <div className="col-start-1 row-start-4 lg:col-start-2 lg:row-start-3 min-w-0">
        <Footer t={t} />
      </div>
    </div>
  );
}
