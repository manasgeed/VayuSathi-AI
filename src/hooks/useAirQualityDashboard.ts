'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { AirQualityData } from '@/lib/aqi/types';
import { buildUnavailableAirQualityData } from '@/lib/aqi/cpcb';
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

export type TabKey = 'overview' | 'actionPlan' | 'indoor' | 'commute' | 'community' | 'chat';

/**
 * Custom dashboard hook managing synchronized household persistence and live AQI telemetry fetching.
 */
export function useAirQualityDashboard() {
  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const profile = useSyncExternalStore(
    subscribeStoredHousehold,
    loadStoredHousehold,
    getServerHouseholdSnapshot
  );

  const location = profile.location;
  const [aqData, setAqData] = useState<AirQualityData | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [aqError, setAqError] = useState<string | null>(null);
  const [fetchRequest, setFetchRequest] = useState<{ nonce: number; bypassCache: boolean }>({
    nonce: 0,
    bypassCache: false,
  });

  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const unavailableLocationData: AirQualityData | null =
    location.coordinatesAvailable === false
      ? buildUnavailableAirQualityData({
          state: 'location-unavailable',
          locationName: location.displayName || location.name,
          reason:
            'Coordinates could not be resolved for this postal locality. Select a nearby city or hub to retrieve air telemetry.',
        })
      : null;

  useEffect(() => {
    if (location.coordinatesAvailable === false) return;

    let cancelled = false;
    const queryParams = new URLSearchParams({
      lat: location.latitude.toString(),
      lon: location.longitude.toString(),
      locationName: location.displayName || location.name,
      refresh: fetchRequest.bypassCache ? 'true' : 'false',
    });

    fetch(`/api/aqi?${queryParams.toString()}`)
      .then((res) => res.json())
      .then((json: { success?: boolean; data?: AirQualityData; message?: string; error?: string }) => {
        if (cancelled) return;
        if (json.success && json.data) {
          setAqError(null);
          setAqData(json.data);
        } else {
          throw new Error(json.message || json.error || 'Failed to fetch AQI data');
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : 'Request failed';
        console.error('AQI Fetch error:', msg);
        setAqError(
          msg || 'Unable to connect to external environmental monitoring network. Please try refreshing.'
        );
      })
      .finally(() => {
        if (!cancelled) setIsRefreshing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    location.coordinatesAvailable,
    location.latitude,
    location.longitude,
    location.displayName,
    location.name,
    fetchRequest,
  ]);

  const effectiveAqData = unavailableLocationData ?? aqData;
  const isLoadingAq =
    location.coordinatesAvailable !== false && (isRefreshing || (aqData === null && aqError === null));

  const triggerRefresh = useCallback(() => {
    setIsRefreshing(true);
    setAqError(null);
    setFetchRequest((prev) => ({ nonce: prev.nonce + 1, bypassCache: true }));
  }, []);

  const handleSelectLocation = useCallback(
    (newLoc: GeocodeLocation) => {
      setAqData(null);
      setAqError(null);
      setIsRefreshing(newLoc.coordinatesAvailable !== false);
      saveStoredHousehold({ ...profile, location: newLoc });
    },
    [profile]
  );

  const handleSelectPersona = useCallback((newProfile: HouseholdProfile) => {
    setAqData(null);
    setAqError(null);
    setIsRefreshing(newProfile.location.coordinatesAvailable !== false);
    saveStoredHousehold(newProfile);
  }, []);

  const handleSaveProfile = useCallback((updated: HouseholdProfile) => {
    saveStoredHousehold(updated);
  }, []);

  const handleResetProfile = useCallback(() => {
    setAqData(null);
    setAqError(null);
    setIsRefreshing(true);
    clearStoredHousehold();
  }, []);

  return {
    lang,
    setLang,
    activeTab,
    setActiveTab,
    profile,
    location,
    aqData: effectiveAqData,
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
  };
}
