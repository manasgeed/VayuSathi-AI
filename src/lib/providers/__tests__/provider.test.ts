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

    const fetchSpy = vi.spyOn(global, 'fetch').mockImplementation((url: any) => {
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
});
