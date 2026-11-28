import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ProviderCoordinator } from '../index';

describe('ProviderCoordinator & Caching Pipeline', () => {
  let coordinator: ProviderCoordinator;

  beforeEach(() => {
    coordinator = new ProviderCoordinator();
  });

  it('lists available providers with accurate attribution', () => {
    const list = coordinator.getAvailableProviders();
    expect(list.length).toBeGreaterThanOrEqual(2);
    const openMeteo = list.find((p) => p.id === 'open-meteo');
    expect(openMeteo).toBeDefined();
    expect(openMeteo?.isAvailable).toBe(true);
    expect(openMeteo?.attribution).toContain('CAMS');
  });

  it('preserves observation time, marks data origin, and flags cache hits correctly', async () => {
    // Mock fetch for Open-Meteo
    const mockAqResponse = {
      current: {
        time: '2026-11-24T12:00',
        interval: 3600,
        pm10: 120,
        pm2_5: 85,
        carbon_monoxide: 850,
        nitrogen_dioxide: 45,
        sulphur_dioxide: 18,
        ozone: 60,
        european_aqi: 3,
      },
    };

    const mockWeatherResponse = {
      current: {
        time: '2026-11-24T12:00',
        temperature_2m: 24,
        relative_humidity_2m: 55,
        wind_speed_10m: 8.5,
        weather_code: 1,
      },
    };

    const fetchSpy = vi.spyOn(global, 'fetch').mockImplementation((url: RequestInfo | URL) => {
      const urlStr = url.toString();
      if (urlStr.includes('air-quality')) {
        return Promise.resolve(new Response(JSON.stringify(mockAqResponse), { status: 200 }));
      }
      return Promise.resolve(new Response(JSON.stringify(mockWeatherResponse), { status: 200 }));
    });

    const lat = 28.61;
    const lon = 77.20;

    // First call (cache miss)
    const res1 = await coordinator.fetchAirQuality({ lat, lon, locationName: 'New Delhi' });
    expect(res1.isFromCache).toBe(false);
    expect(res1.data.dataType).toBe('cams-global-forecast');
    expect(res1.data.stationName).toContain('CAMS Global Forecast Grid');
    expect(res1.data.spatialResolution).toContain('~45 km');
    expect(res1.data.calculatedAqi.isOfficialRegulatory).toBe(false);
    expect(res1.data.calculatedAqi.officialAqi).toBeNull();
    expect(res1.data.calculatedAqi.indicativeIndex).toBeGreaterThan(0);
    expect(res1.data.calculatedAqi.indexTypeLabel).toBe('Indicative CPCB Breakpoint Estimate (Non-Regulatory Model Forecast)');
    expect(res1.data.pollutants.pm25?.concentration).toBe(85);
    // CO normalized from 850 µg/m³ to 0.85 mg/m³
    expect(res1.data.pollutants.co?.concentration).toBe(0.85);
    expect(res1.data.pollutants.co?.unit).toBe('mg/m³');

    // CAMS forecast does not report 24-hr Pb; Pb remains null (unmonitored)
    expect(res1.data.pollutants.pb).toBeNull();
    expect(res1.data.calculatedAqi.subIndices.pb).toBeNull();

    const firstObservationTime = res1.data.observationTime;

    // Second call with same coordinates (cache hit)
    const res2 = await coordinator.fetchAirQuality({ lat, lon, locationName: 'New Delhi' });
    expect(res2.isFromCache).toBe(true);
    // Observation time must NOT change on cache hit!
    expect(res2.data.observationTime).toBe(firstObservationTime);

    // Call with bypassCache
    const res3 = await coordinator.fetchAirQuality({ lat, lon, locationName: 'New Delhi', bypassCache: true });
    expect(res3.isFromCache).toBe(false);

    fetchSpy.mockRestore();
  });

  it('never caches WAQI responses, preserves originating attribution, and inverts US-EPA PM IAQI accurately', async () => {
    const prevToken = process.env.WAQI_API_TOKEN;
    process.env.WAQI_API_TOKEN = 'test-token-placeholder';

    const mockWaqiPayload = {
      status: 'ok',
      data: {
        idx: 2554,
        aqi: 149,
        time: { iso: '2026-11-27T15:00:00+05:30' },
        city: { name: 'Mandir Marg, Delhi, India', geo: [28.6364, 77.201] },
        attributions: [
          { url: 'http://dpccairdata.com/', name: 'Delhi Pollution Control Commitee' },
          { url: 'http://cpcb.nic.in/', name: 'CPCB - India Central Pollution Control Board' },
          { url: 'https://waqi.info/', name: 'World Air Quality Index Project' },
        ],
        iaqi: {
          pm25: { v: 149 }, // ~55.0 ug/m3 under US-EPA scale, NOT 149 ug/m3
          pm10: { v: 86 },  // ~125.7 ug/m3 under US-EPA scale
          co: { v: 6.6 },   // US-EPA CO IAQI, omitted from fake mg/m3 CPCB conversion
          pb: { v: 120 },   // Non-24hr WAQI entry must never compute a Pb AQI sub-index
          t: { v: 24.5 },
          h: { v: 45 },
        },
      },
    };

    const fetchSpy = vi.spyOn(global, 'fetch').mockImplementation(() =>
      Promise.resolve(new Response(JSON.stringify(mockWaqiPayload), { status: 200 }))
    );

    const waqiCoordinator = new ProviderCoordinator();
    const res1 = await waqiCoordinator.fetchAirQuality({
      lat: 28.6139,
      lon: 77.209,
      locationName: 'New Delhi',
      preferredProvider: 'waqi',
    });

    expect(res1.isFromCache).toBe(false);
    expect(res1.data.dataType).toBe('ground-station-observation');
    expect(res1.data.attributionText).toContain('CPCB');
    expect(res1.data.attributionText).toContain('World Air Quality Index Project');
    expect(res1.data.providerReportedAqi?.value).toBe(149);
    expect(res1.data.providerReportedAqi?.scaleName).toContain('US EPA-scale AQI reported by WAQI');
    // Inverted PM2.5 must be ~55 ug/m3 (not corrupted raw 149 ug/m3)
    expect(res1.data.pollutants.pm25?.concentration).toBeCloseTo(55, 0);
    expect(res1.data.pollutants.co).toBeNull();
    expect(res1.data.pollutants.pb).toBeNull();
    expect(res1.data.calculatedAqi.subIndices.pb).toBeNull();
    expect(res1.data.calculatedAqi.officialAqi).toBeNull();
    expect(res1.data.calculatedAqi.isOfficialRegulatory).toBe(false);
    expect(res1.data.calculatedAqi.indexTypeLabel).toBe(
      'Indicative CPCB Breakpoint Estimate (Ground Station US-EPA Proxy)'
    );
    expect(res1.data.calculatedAqi.criteriaExplanation).not.toMatch(/nowcast/i);
    expect(res1.data.calculatedAqi.criteriaExplanation).toContain(
      'US EPA-scale AQI and pollutant-specific indices'
    );

    // Second WAQI request MUST NOT be served from cache (strict WAQI terms compliance)
    const res2 = await waqiCoordinator.fetchAirQuality({
      lat: 28.6139,
      lon: 77.209,
      locationName: 'New Delhi',
      preferredProvider: 'waqi',
    });
    expect(res2.isFromCache).toBe(false);
    const waqiCalls = fetchSpy.mock.calls.filter(([u]) => String(u).includes('api.waqi.info'));
    expect(waqiCalls).toHaveLength(2);
    expect(waqiCalls[0][1]).toEqual(expect.objectContaining({ cache: 'no-store' }));
    expect(waqiCalls[1][1]).toEqual(expect.objectContaining({ cache: 'no-store' }));

    fetchSpy.mockRestore();
    if (prevToken === undefined) {
      delete process.env.WAQI_API_TOKEN;
    } else {
      process.env.WAQI_API_TOKEN = prevToken;
    }
  });

  it('rejects out-of-region WAQI stations >50 km away and falls back cleanly to regional CAMS forecast', async () => {
    const prevToken = process.env.WAQI_API_TOKEN;
    process.env.WAQI_API_TOKEN = 'test-token-placeholder';

    // Simulate WAQI returning a Delhi station (~405 km away) for Lucknow coordinates (26.8467, 80.9462)
    const distantDelhiStationPayload = {
      status: 'ok',
      data: {
        idx: 11294,
        aqi: 163,
        time: { iso: '2026-11-28T14:00:00+05:30' },
        city: { name: 'Dr. Karni Singh Shooting Range, Delhi, India', geo: [28.4986, 77.2648] },
        attributions: [{ name: 'Delhi Pollution Control Commitee' }],
        iaqi: { pm25: { v: 159 } },
      },
    };

    const mockOpenMeteoAqResponse = {
      current: {
        time: '2026-11-28T14:00',
        interval: 3600,
        pm2_5: 50.1,
        pm10: 86.5,
        nitrogen_dioxide: 21,
        sulphur_dioxide: 6,
        carbon_monoxide: 410,
        ozone: 44,
        european_aqi: 3,
      },
      hourly: {
        time: ['2026-11-28T13:00', '2026-11-28T14:00'],
        pm2_5: [48.2, 50.1],
        pm10: [82.0, 86.5],
      },
    };

    const mockOpenMeteoWeatherResponse = {
      current: {
        time: '2026-11-28T14:00',
        temperature_2m: 23,
        relative_humidity_2m: 50,
        wind_speed_10m: 6.2,
        weather_code: 1,
      },
    };

    const fetchSpy = vi.spyOn(global, 'fetch').mockImplementation((input) => {
      const url = String(input);
      if (url.includes('api.waqi.info')) {
        return Promise.resolve(new Response(JSON.stringify(distantDelhiStationPayload), { status: 200 }));
      }
      if (url.includes('air-quality')) {
        return Promise.resolve(new Response(JSON.stringify(mockOpenMeteoAqResponse), { status: 200 }));
      }
      return Promise.resolve(new Response(JSON.stringify(mockOpenMeteoWeatherResponse), { status: 200 }));
    });

    const coordinator = new ProviderCoordinator();
    const res = await coordinator.fetchAirQuality({
      lat: 26.8467,
      lon: 80.9462,
      locationName: 'Lucknow (Hazratganj, Uttar Pradesh)',
    });

    expect(res.providerUsed).toBe('open-meteo (fallback)');
    expect(res.data.dataType).toBe('cams-global-forecast');
    expect(res.data.locationName).toBe('Lucknow (Hazratganj, Uttar Pradesh)');
    expect(res.data.stationName).not.toMatch(/Delhi/i);
    expect(res.data.stationName).toContain('CAMS Global Forecast Grid');

    fetchSpy.mockRestore();
    if (prevToken === undefined) {
      delete process.env.WAQI_API_TOKEN;
    } else {
      process.env.WAQI_API_TOKEN = prevToken;
    }
  });
});
