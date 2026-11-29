// ============================================================
// src/lib/geocoding/index.ts
// Indian city and Postal PIN geocoding orchestrator with preset fallback
// ============================================================

import { GeocodeLocation, OpenMeteoGeoResult, PostalPostOffice } from './types';
import { INDIAN_CITY_PRESETS, filterPresets, matchesIndianState } from './presets';

export type { GeocodeLocation };
export { INDIAN_CITY_PRESETS };

async function lookupOpenMeteoCandidate(
  specName: string,
  requireDistrictMatch: boolean,
  strippedDistrict: string,
  poState?: string
): Promise<OpenMeteoGeoResult | undefined> {
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      specName
    )}&count=15&language=en&format=json`
  );
  if (!geoRes.ok) return undefined;

  const geoJson = (await geoRes.json()) as { results?: OpenMeteoGeoResult[] };
  const stateVerified = (geoJson.results || []).filter(
    (r) => r.country_code === 'IN' && matchesIndianState(r.admin1, poState)
  );
  if (!requireDistrictMatch) return stateVerified[0];

  const dLower = strippedDistrict.toLowerCase();
  return stateVerified.find((r) => {
    const admin2 = typeof r.admin2 === 'string' ? r.admin2.toLowerCase() : '';
    const nameLower = typeof r.name === 'string' ? r.name.toLowerCase() : '';
    return Boolean((dLower && admin2.includes(dLower)) || (dLower && nameLower === dLower));
  });
}

async function resolvePinCandidateCoordinates(
  po: PostalPostOffice,
  pincode: string
): Promise<GeocodeLocation> {
  const strippedDistrict =
    typeof po.District === 'string'
      ? po.District.replace(/^(North|South|East|West|Central|New)\s+/i, '').trim()
      : '';

  const candidateSpecs = [
    { name: typeof po.Name === 'string' ? po.Name.trim() : '', requireDistrictMatch: true },
    { name: strippedDistrict, requireDistrictMatch: false },
    { name: typeof po.District === 'string' ? po.District.trim() : '', requireDistrictMatch: false },
    { name: typeof po.Block === 'string' ? po.Block.trim() : '', requireDistrictMatch: true },
  ].filter(
    (c, idx, arr) =>
      c.name.length >= 2 &&
      c.name.toUpperCase() !== 'NA' &&
      arr.findIndex((x) => x.name.toLowerCase() === c.name.toLowerCase()) === idx
  );

  for (const spec of candidateSpecs) {
    try {
      const bestMatch = await lookupOpenMeteoCandidate(
        spec.name,
        spec.requireDistrictMatch,
        strippedDistrict,
        po.State
      );
      if (bestMatch) {
        return {
          id: `pin-${pincode}`,
          name: `${po.Name} (${pincode})`,
          displayName: `${po.Name}, ${po.District}, ${po.State} - ${pincode}`,
          state: po.State,
          country: 'India',
          pincode,
          latitude: bestMatch.latitude,
          longitude: bestMatch.longitude,
          coordinatesAvailable: true,
        };
      }
    } catch {
      // Try next candidate
    }
  }

  return {
    id: `pin-unavailable-${pincode}`,
    name: `${po.Name} (${pincode}) — Coordinates Unavailable`,
    displayName: `${po.Name}, ${po.District}, ${po.State} - ${pincode} (Coordinates Unavailable)`,
    state: po.State,
    country: 'India',
    pincode,
    latitude: 0,
    longitude: 0,
    coordinatesAvailable: false,
  };
}

/**
 * Searches for locations across India by city name, locality, or 6-digit PIN code.
 */
export async function searchLocations(query: string): Promise<GeocodeLocation[]> {
  const trimmed = query.trim();
  if (!trimmed || trimmed.length < 2) return INDIAN_CITY_PRESETS;

  if (/^[1-9][0-9]{5}$/.test(trimmed)) {
    try {
      const pinRes = await fetch(`https://api.postalpincode.in/pincode/${trimmed}`);
      if (pinRes.ok) {
        const pinData = (await pinRes.json()) as Array<{ Status?: string; PostOffice?: PostalPostOffice[] }>;
        const postOffice = pinData[0]?.PostOffice?.[0];
        if (pinData[0]?.Status === 'Success' && postOffice) {
          return [await resolvePinCandidateCoordinates(postOffice, trimmed)];
        }
      }
    } catch {
      return [];
    }
    return [];
  }

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      trimmed
    )}&count=10&language=en&format=json`;
    const res = await fetch(url);
    if (!res.ok) return filterPresets(trimmed);

    const data = (await res.json()) as { results?: OpenMeteoGeoResult[] };
    if (!data.results || data.results.length === 0) return filterPresets(trimmed);

    const indianResults = data.results.filter((r) => r.country_code === 'IN');
    const targetResults = indianResults.length > 0 ? indianResults : data.results.slice(0, 5);

    return targetResults.map((r) => ({
      id: `geo-${r.id}`,
      name: r.name,
      displayName: `${r.name}${r.admin1 ? `, ${r.admin1}` : ''} (${r.country || 'India'})`,
      state: r.admin1,
      country: r.country || 'India',
      latitude: r.latitude,
      longitude: r.longitude,
    }));
  } catch {
    return filterPresets(trimmed);
  }
}

/**
 * Reverse geocodes coordinates to a recognizable Indian location name.
 */
export async function reverseGeocode(lat: number, lon: number): Promise<string> {
  for (const preset of INDIAN_CITY_PRESETS) {
    if (Math.abs(preset.latitude - lat) < 0.1 && Math.abs(preset.longitude - lon) < 0.1) {
      return preset.displayName;
    }
  }
  return `Local Area (${lat.toFixed(3)}°N, ${lon.toFixed(3)}°E)`;
}
