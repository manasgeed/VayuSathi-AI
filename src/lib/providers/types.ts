// ============================================================
// src/lib/providers/types.ts
// Environmental provider interface contract
// ============================================================

import { AirQualityData } from '../aqi/types';

export interface IAirQualityProvider {
  readonly id: string;
  readonly displayName: string;
  readonly attribution: string;
  readonly website: string;
  isAvailable(): boolean;
  fetchAirQuality(
    lat: number,
    lon: number,
    locationName?: string
  ): Promise<AirQualityData>;
}
