// ============================================================
// src/lib/providers/__tests__/waqiProvider.test.ts
// WAQI no-store caching compliance, IAQI inversion, and 50 km radius guard tests
// ============================================================

import { describe, it, expect, vi, afterEach } from 'vitest';
import { ProviderCoordinator } from '../index';

describe('WAQI Ground Station Provider Compliance & Distance Guard', () => {
  const prevToken = process.env.WAQI_API_TOKEN;

  afterEach(() => {
    vi.restoreAllMocks();
    if (prevToken === undefined) delete process.env.WAQI_API_TOKEN;
    else process.env.WAQI_API_TOKEN = prevToken;
  });

  it('never caches WAQI responses, preserves attribution, and inverts US-EPA PM IAQI', async () => {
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
        iaqi: { pm25: { v: 149 }, pm10: { v: 86 }, co: { v: 6.6 }, pb: { v: 120 }, t: { v: 24.5 }, h: { v: 45 } },
      },
    };

    const fetchSpy = vi.spyOn(global, 'fetch').mockImplementation(() =>
      Promise.resolve(new Response(JSON.stringify(mockWaqiPayload), { status: 200 }))
    );

    const coordinator = new ProviderCoordinator();
    const res1 = await coordinator.fetchAirQuality({
      lat: 28.6139, lon: 77.209, locationName: 'New Delhi', preferredProvider: 'waqi',
    });

    expect(res1.isFromCache).toBe(false);
    expect(res1.data.dataType).toBe('ground-station-observation');
    expect(res1.data.attributionText).toContain('CPCB');
    expect(res1.data.pollutants.pm25?.concentration).toBeCloseTo(55, 0);
    expect(res1.data.pollutants.co).toBeNull();
    expect(res1.data.pollutants.pb).toBeNull();
    expect(res1.data.calculatedAqi.officialAqi).toBeNull();

    const res2 = await coordinator.fetchAirQuality({
      lat: 28.6139, lon: 77.209, locationName: 'New Delhi', preferredProvider: 'waqi',
    });
    expect(res2.isFromCache).toBe(false);

    const waqiCalls = fetchSpy.mock.calls.filter(([u]) => String(u).includes('api.waqi.info'));
    expect(waqiCalls).toHaveLength(2);
    expect(waqiCalls[0][1]).toEqual(expect.objectContaining({ cache: 'no-store' }));
    expect(waqiCalls[1][1]).toEqual(expect.objectContaining({ cache: 'no-store' }));
  });

  it('rejects WAQI stations >50 km away and falls back cleanly to regional CAMS forecast', async () => {
    process.env.WAQI_API_TOKEN = 'test-token-placeholder';
    const distantStation = {
      status: 'ok',
      data: {
        idx: 11294, aqi: 163, time: { iso: '2026-11-28T14:00:00+05:30' },
        city: { name: 'Dr. Karni Singh Shooting Range, Delhi, India', geo: [28.4986, 77.2648] },
        attributions: [{ name: 'Delhi Pollution Control Commitee' }],
        iaqi: { pm25: { v: 159 } },
      },
    };
    const mockCams = {
      current: { time: '2026-11-28T14:00', pm2_5: 50.1, pm10: 86.5, nitrogen_dioxide: 21, sulphur_dioxide: 6, carbon_monoxide: 410, ozone: 44, european_aqi: 3 },
      hourly: { time: ['2026-11-28T13:00', '2026-11-28T14:00'], pm2_5: [48.2, 50.1], pm10: [82.0, 86.5] },
    };
    const mockWeather = { current: { time: '2026-11-28T14:00', temperature_2m: 23, relative_humidity_2m: 50, wind_speed_10m: 6.2, weather_code: 1 } };

    vi.spyOn(global, 'fetch').mockImplementation((input) => {
      const url = String(input);
      if (url.includes('api.waqi.info')) return Promise.resolve(new Response(JSON.stringify(distantStation), { status: 200 }));
      if (url.includes('air-quality')) return Promise.resolve(new Response(JSON.stringify(mockCams), { status: 200 }));
      return Promise.resolve(new Response(JSON.stringify(mockWeather), { status: 200 }));
    });

    const coordinator = new ProviderCoordinator();
    const res = await coordinator.fetchAirQuality({ lat: 26.8467, lon: 80.9462, locationName: 'Lucknow (Hazratganj, Uttar Pradesh)' });
    expect(res.providerUsed).toBe('open-meteo (fallback)');
    expect(res.data.dataType).toBe('cams-global-forecast');
    expect(res.data.locationName).toBe('Lucknow (Hazratganj, Uttar Pradesh)');
    expect(res.data.stationName).not.toMatch(/Delhi/i);
  });
});
