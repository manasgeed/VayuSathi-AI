// ============================================================
// src/hooks/useTelemetryFeed.ts
// Isolated async AQI fetch lifecycle and unavailable-coordinate state
// ============================================================

'use client';

import { useCallback, useEffect, useState } from 'react';
import { AirQualityData } from '@/lib/aqi/types';
import { buildUnavailableAirQualityData } from '@/lib/aqi/cpcb';
import { GeocodeLocation } from '@/lib/geocoding';

/**
 * Manages live /api/aqi fetching, manual refresh, and unavailable-coordinate handling.
 */
export function useTelemetryFeed(location: GeocodeLocation) {
  const [aqData, setAqData] = useState<AirQualityData | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [aqError, setAqError] = useState<string | null>(null);
  const [fetchRequest, setFetchRequest] = useState<{ nonce: number; bypassCache: boolean }>({
    nonce: 0,
    bypassCache: false,
  });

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
          return;
        }
        throw new Error(json.message || json.error || 'Failed to fetch AQI data');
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

  const resetForTransition = useCallback((shouldRefresh: boolean) => {
    setAqData(null);
    setAqError(null);
    setIsRefreshing(shouldRefresh);
  }, []);

  const triggerRefresh = useCallback(() => {
    setIsRefreshing(true);
    setAqError(null);
    setFetchRequest((prev) => ({ nonce: prev.nonce + 1, bypassCache: true }));
  }, []);

  return {
    aqData: unavailableLocationData ?? aqData,
    isLoadingAq:
      location.coordinatesAvailable !== false &&
      (isRefreshing || (aqData === null && aqError === null)),
    aqError,
    resetForTransition,
    triggerRefresh,
  };
}
