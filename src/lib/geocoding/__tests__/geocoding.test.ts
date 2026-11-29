// ============================================================
// src/lib/geocoding/__tests__/geocoding.test.ts
// Unit tests for 6-digit PIN geocoding and unavailable-coordinate honesty
// ============================================================

import { describe, it, expect, vi, afterEach } from 'vitest';
import { searchLocations, INDIAN_CITY_PRESETS } from '../index';

describe('Indian PIN Code & City Geocoding Integrity', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns explicit coordinate-unavailable state when PIN locality resolves but coordinates cannot be geocoded (no preset substitution)', async () => {
    const fetchMock = vi.spyOn(global, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('api.postalpincode.in/pincode/841226')) {
        return Promise.resolve(
          new Response(
            JSON.stringify([
              {
                Status: 'Success',
                PostOffice: [
                  {
                    Name: 'Unmapped Rural Block',
                    Block: 'UnmappedBlock',
                    District: 'Siwan',
                    State: 'Bihar',
                  },
                ],
              },
            ]),
            { status: 200 }
          )
        );
      }
      // Open-Meteo returns no results for unmapped locality/district
      return Promise.resolve(new Response(JSON.stringify({ results: [] }), { status: 200 }));
    });

    const results = await searchLocations('841226');
    expect(fetchMock).toHaveBeenCalled();
    expect(results).toHaveLength(1);
    expect(results[0].pincode).toBe('841226');
    expect(results[0].coordinatesAvailable).toBe(false);
    expect(results[0].displayName).toContain('Coordinates Unavailable');

    // Verify zero unrelated preset coordinates (Delhi, Mumbai, etc.) were substituted
    for (const preset of INDIAN_CITY_PRESETS) {
      expect(results[0].latitude).not.toBeCloseTo(preset.latitude, 2);
    }
  });

  it('ignores same-named villages in wrong states and resolves PIN 462023 to Bhopal, Madhya Pradesh', async () => {
    vi.spyOn(global, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('api.postalpincode.in/pincode/462023')) {
        return Promise.resolve(
          new Response(
            JSON.stringify([
              {
                Status: 'Success',
                PostOffice: [
                  {
                    Name: 'Govindpura',
                    Block: 'Huzur',
                    District: 'Bhopal',
                    State: 'Madhya Pradesh',
                  },
                ],
              },
            ]),
            { status: 200 }
          )
        );
      }
      if (url.includes('Govindpura')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              results: [
                {
                  id: 999999,
                  name: 'Govindpura',
                  country_code: 'IN',
                  admin1: 'Uttar Pradesh',
                  admin2: 'Bahraich',
                  latitude: 27.35093,
                  longitude: 81.6627,
                },
              ],
            }),
            { status: 200 }
          )
        );
      }
      if (url.includes('Bhopal')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              results: [
                {
                  id: 1275841,
                  name: 'Bhopal',
                  country_code: 'IN',
                  admin1: 'Madhya Pradesh',
                  latitude: 23.25469,
                  longitude: 77.40289,
                },
              ],
            }),
            { status: 200 }
          )
        );
      }
      return Promise.resolve(new Response(JSON.stringify({ results: [] }), { status: 200 }));
    });

    const results = await searchLocations('462023');
    expect(results).toHaveLength(1);
    expect(results[0].coordinatesAvailable).toBe(true);
    expect(results[0].pincode).toBe('462023');
    expect(results[0].latitude).toBeCloseTo(23.25, 1);
    expect(results[0].longitude).toBeCloseTo(77.4, 1);
  });
});
