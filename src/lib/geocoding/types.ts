// ============================================================
// src/lib/geocoding/types.ts
// Geocoding location result interface with strict coordinate availability flag
// ============================================================

export interface GeocodeLocation {
  id: string;
  name: string;
  displayName: string;
  state?: string;
  country: string;
  latitude: number;
  longitude: number;
  pincode?: string;
  isPreset?: boolean;
  coordinatesAvailable?: boolean;
}

export interface OpenMeteoGeoResult {
  id: number;
  name: string;
  admin1?: string;
  admin2?: string;
  country?: string;
  country_code?: string;
  latitude: number;
  longitude: number;
}

export interface PostalPostOffice {
  Name: string;
  District: string;
  State: string;
  Block?: string;
}
