// ============================================================
// src/lib/providers/__tests__/openMeteoProvider.test.ts
// Open-Meteo Copernicus CAMS provider listing, CO normalization & cache hit tests
// ============================================================

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ProviderCoordinator } from '../index';

describe('ProviderCoordinator & Open-Meteo CAMS Pipeline', () => {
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

  it('preserves observation time, converts CO units, and flags CAMS cache hits cleanly', async () => {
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
      current: { time: '2026-11-24T12:00', temperature_2m: 24, relative_humidity_2m: 55, wind_speed_10m: 8.5, weather_code: 1 },
    };

    const fetchSpy = vi.spyOn(global, 'fetch').mockImplementation((url: RequestInfo | URL) => {
      const payload = url.toString().includes('air-quality') ? mockAqResponse : mockWeatherResponse;
      return Promise.resolve(new Response(JSON.stringify(payload), { status: 200 }));
    });

    const res1 = await coordinator.fetchAirQuality({ lat: 28.61, lon: 77.20, locationName: 'New Delhi' });
    expect(res1.isFromCache).toBe(false);
    expect(res1.data.dataType).toBe('cams-global-forecast');
    expect(res1.data.calculatedAqi.isOfficialRegulatory).toBe(false);
    expect(res1.data.calculatedAqi.officialAqi).toBeNull();
    expect(res1.data.pollutants.pm25?.concentration).toBe(85);
    expect(res1.data.pollutants.co?.concentration).toBe(0.85);
    expect(res1.data.pollutants.pb).toBeNull();

    const res2 = await coordinator.fetchAirQuality({ lat: 28.61, lon: 77.20, locationName: 'New Delhi' });
    expect(res2.isFromCache).toBe(true);
    expect(res2.data.observationTime).toBe(res1.data.observationTime);

    const res3 = await coordinator.fetchAirQuality({ lat: 28.61, lon: 77.20, locationName: 'New Delhi', bypassCache: true });
    expect(res3.isFromCache).toBe(false);

    fetchSpy.mockRestore();
  });
});
