// ============================================================
// src/hooks/useAirQualityDashboard.ts
// Unified dashboard hook synchronizing household persistence,
// document language state, navigation tabs, and live telemetry
// ============================================================

'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { GeocodeLocation } from '@/lib/geocoding';
import { Language } from '@/lib/i18n';
import {
  clearStoredHousehold,
  getServerHouseholdSnapshot,
  HouseholdProfile,
  loadStoredHousehold,
  saveStoredHousehold,
  subscribeStoredHousehold,
} from '@/lib/store/household';
import { useTelemetryFeed } from './useTelemetryFeed';

export type TabKey = 'overview' | 'actionPlan' | 'indoor' | 'commute' | 'community' | 'chat';

/**
 * Custom dashboard hook managing synchronized household persistence, language, and telemetry.
 */
export function useAirQualityDashboard() {
  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const profile = useSyncExternalStore(
    subscribeStoredHousehold,
    loadStoredHousehold,
    getServerHouseholdSnapshot
  );

  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const telemetry = useTelemetryFeed(profile.location);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const handleSelectLocation = useCallback(
    (newLoc: GeocodeLocation) => {
      telemetry.resetForTransition(newLoc.coordinatesAvailable !== false);
      saveStoredHousehold({ ...profile, location: newLoc });
    },
    [profile, telemetry]
  );

  const handleSelectPersona = useCallback(
    (newProfile: HouseholdProfile) => {
      telemetry.resetForTransition(newProfile.location.coordinatesAvailable !== false);
      saveStoredHousehold(newProfile);
    },
    [telemetry]
  );

  const handleSaveProfile = useCallback((updated: HouseholdProfile) => {
    saveStoredHousehold(updated);
  }, []);

  const handleResetProfile = useCallback(() => {
    telemetry.resetForTransition(true);
    clearStoredHousehold();
  }, [telemetry]);

  return {
    lang,
    setLang,
    activeTab,
    setActiveTab,
    profile,
    location: profile.location,
    aqData: telemetry.aqData,
    isLoadingAq: telemetry.isLoadingAq,
    aqError: telemetry.aqError,
    isLocationModalOpen,
    setIsLocationModalOpen,
    isProfileModalOpen,
    setIsProfileModalOpen,
    triggerRefresh: telemetry.triggerRefresh,
    handleSelectLocation,
    handleSelectPersona,
    handleSaveProfile,
    handleResetProfile,
  };
}
