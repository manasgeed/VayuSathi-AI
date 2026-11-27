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

export const INDIAN_CITY_PRESETS: GeocodeLocation[] = [
  {
    id: 'delhi-anand-vihar',
    name: 'Delhi (Anand Vihar)',
    displayName: 'Delhi (Anand Vihar, NCT)',
    state: 'National Capital Territory of Delhi',
    country: 'India',
    latitude: 28.6502,
    longitude: 77.3150,
    isPreset: true,
  },
  {
    id: 'delhi-connaught-place',
    name: 'New Delhi (Connaught Place)',
    displayName: 'New Delhi (Central Delhi)',
    state: 'National Capital Territory of Delhi',
    latitude: 28.6315,
    longitude: 77.2167,
    country: 'India',
    isPreset: true,
  },
  {
    id: 'mumbai-bandra',
    name: 'Mumbai (Bandra Kurla)',
    displayName: 'Mumbai (Bandra, Maharashtra)',
    state: 'Maharashtra',
    country: 'India',
    latitude: 19.0596,
    longitude: 72.8295,
    isPreset: true,
  },
  {
    id: 'bengaluru-whitefield',
    name: 'Bengaluru (Whitefield)',
    displayName: 'Bengaluru (Whitefield, Karnataka)',
    state: 'Karnataka',
    country: 'India',
    latitude: 12.9698,
    longitude: 77.7500,
    isPreset: true,
  },
  {
    id: 'lucknow-hazratganj',
    name: 'Lucknow (Hazratganj)',
    displayName: 'Lucknow (Hazratganj, Uttar Pradesh)',
    state: 'Uttar Pradesh',
    country: 'India',
    latitude: 26.8467,
    longitude: 80.9462,
    isPreset: true,
  },
  {
    id: 'patna-city',
    name: 'Patna',
    displayName: 'Patna (Bihar Gangetic Plain)',
    state: 'Bihar',
    country: 'India',
    latitude: 25.5941,
    longitude: 85.1376,
    isPreset: true,
  },
  {
    id: 'kolkata-victoria',
    name: 'Kolkata',
    displayName: 'Kolkata (West Bengal)',
    state: 'West Bengal',
    country: 'India',
    latitude: 22.5726,
    longitude: 88.3639,
    isPreset: true,
  },
  {
    id: 'hyderabad-gachibowli',
    name: 'Hyderabad (Gachibowli)',
    displayName: 'Hyderabad (Telangana)',
    state: 'Telangana',
    country: 'India',
    latitude: 17.4401,
    longitude: 78.3489,
    isPreset: true,
  },
  {
    id: 'chennai-t-nagar',
    name: 'Chennai',
    displayName: 'Chennai (Tamil Nadu)',
    state: 'Tamil Nadu',
    country: 'India',
    latitude: 13.0827,
    longitude: 80.2707,
    isPreset: true,
  },
];

const STATE_ALIAS_MAP: Record<string, string> = {
  'national capital territory of delhi': 'delhi',
  'nct of delhi': 'delhi',
  delhi: 'delhi',
  orissa: 'odisha',
  odisha: 'odisha',
  pondicherry: 'puducherry',
  puducherry: 'puducherry',
  uttaranchal: 'uttarakhand',
  uttarakhand: 'uttarakhand',
  'jammu and kashmir': 'jammu & kashmir',
  'jammu & kashmir': 'jammu & kashmir',
  'andaman and nicobar islands': 'andaman & nicobar',
  'andaman & nicobar islands': 'andaman & nicobar',
};

function normalizeStateName(value: string | undefined): string {
  if (!value) return '';
  const lower = value.trim().toLowerCase().replace(/\s+/g, ' ');
  return STATE_ALIAS_MAP[lower] || lower;
}

function matchesIndianState(admin1: unknown, poState: unknown): boolean {
  const normAdmin = normalizeStateName(typeof admin1 === 'string' ? admin1 : '');
  const normPo = normalizeStateName(typeof poState === 'string' ? poState : '');
  if (!normPo) return true;
  if (!normAdmin) return false;
  return normAdmin === normPo || normAdmin.includes(normPo) || normPo.includes(normAdmin);
}

/**
 * Searches for locations across India by city name, locality, or 6-digit PIN code.
 */
export async function searchLocations(query: string): Promise<GeocodeLocation[]> {
  const trimmed = query.trim();
  if (!trimmed || trimmed.length < 2) {
    return INDIAN_CITY_PRESETS;
  }

  // Check if query is a 6-digit Indian PIN code
  const isPin = /^[1-9][0-9]{5}$/.test(trimmed);
  if (isPin) {
    try {
      const pinRes = await fetch(`https://api.postalpincode.in/pincode/${trimmed}`);
      if (pinRes.ok) {
        const pinData = await pinRes.json();
        if (pinData[0]?.Status === 'Success' && pinData[0].PostOffice?.length > 0) {
          const po = pinData[0].PostOffice[0];
          const strippedDistrict =
            typeof po.District === 'string'
              ? po.District.replace(/^(North|South|East|West|Central|New)\s+/i, '').trim()
              : '';
          // Search specific locality / district / block candidates in strict priority order,
          // rejecting wrong-state village name collisions.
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
              const geoRes = await fetch(
                `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
                  spec.name
                )}&count=15&language=en&format=json`
              );
              if (geoRes.ok) {
                const geoJson = await geoRes.json();
                const stateVerified = (geoJson.results || []).filter(
                  (r: any) =>
                    r.country_code === 'IN' && matchesIndianState(r.admin1, po.State)
                );

                const bestMatch = spec.requireDistrictMatch
                  ? stateVerified.find((r: any) => {
                      const dLower = strippedDistrict.toLowerCase();
                      const admin2 = typeof r.admin2 === 'string' ? r.admin2.toLowerCase() : '';
                      const nameLower = typeof r.name === 'string' ? r.name.toLowerCase() : '';
                      return (
                        (dLower && admin2.includes(dLower)) ||
                        (dLower && nameLower === dLower)
                      );
                    })
                  : stateVerified[0];

                if (bestMatch) {
                  return [
                    {
                      id: `pin-${trimmed}`,
                      name: `${po.Name} (${trimmed})`,
                      displayName: `${po.Name}, ${po.District}, ${po.State} - ${trimmed}`,
                      state: po.State,
                      country: 'India',
                      pincode: trimmed,
                      latitude: bestMatch.latitude,
                      longitude: bestMatch.longitude,
                      coordinatesAvailable: true,
                    },
                  ];
                }
              }
            } catch {
              // Try next candidate
            }
          }

          // Do NOT substitute unrelated city coordinates when PIN locality coordinates cannot be resolved
          return [
            {
              id: `pin-unavailable-${trimmed}`,
              name: `${po.Name} (${trimmed}) — Coordinates Unavailable`,
              displayName: `${po.Name}, ${po.District}, ${po.State} - ${trimmed} (Coordinates Unavailable)`,
              state: po.State,
              country: 'India',
              pincode: trimmed,
              latitude: 0,
              longitude: 0,
              coordinatesAvailable: false,
            },
          ];
        }
      }
    } catch {
      // Return empty results on external PIN lookup failure rather than substituting wrong preset city
      return [];
    }
    return [];
  }

  // Normal text search via Open-Meteo Geocoding
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      trimmed
    )}&count=10&language=en&format=json`;
    const res = await fetch(url);
    if (!res.ok) {
      return filterPresets(trimmed);
    }

    const data = await res.json();
    if (!data.results || data.results.length === 0) {
      return filterPresets(trimmed);
    }

    // Filter to Indian locations first, followed by others if none found
    const indianResults = data.results.filter((r: any) => r.country_code === 'IN');
    const targetResults = indianResults.length > 0 ? indianResults : data.results.slice(0, 5);

    return targetResults.map((r: any) => ({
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

function filterPresets(query: string): GeocodeLocation[] {
  const q = query.toLowerCase();
  return INDIAN_CITY_PRESETS.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.displayName.toLowerCase().includes(q) ||
      (p.state && p.state.toLowerCase().includes(q))
  );
}

/**
 * Reverse geocodes coordinates to a recognizable Indian location name.
 */
export async function reverseGeocode(lat: number, lon: number): Promise<string> {
  // Check closest preset
  for (const preset of INDIAN_CITY_PRESETS) {
    const dLat = Math.abs(preset.latitude - lat);
    const dLon = Math.abs(preset.longitude - lon);
    if (dLat < 0.1 && dLon < 0.1) {
      return preset.displayName;
    }
  }

  return `Local Area (${lat.toFixed(3)}°N, ${lon.toFixed(3)}°E)`;
}
