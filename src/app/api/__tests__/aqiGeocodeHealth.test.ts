// ============================================================
// src/app/api/__tests__/aqiGeocodeHealth.test.ts
// HTTP route validation, security headers, and health check tests
// ============================================================

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { GET as healthGet } from '../health/route';
import { GET as aqiGet } from '../aqi/route';
import { GET as geocodeGet } from '../geocode/route';
import { NextRequest } from 'next/server';
import { resetRateLimiterForTests } from '@/lib/security/rateLimit';

describe('Health, AQI & Geocode Server Routes', () => {
  beforeEach(() => {
    resetRateLimiterForTests();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('GET /api/health returns service ok status and no-store cache headers', async () => {
    const res = await healthGet();
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
    const json = await res.json();
    expect(json.status).toBe('ok');
    expect(json.service).toBe('vayusathi-ai');
  });

  it('GET /api/aqi returns 400 when coordinates are missing or invalid', async () => {
    const missingRes = await aqiGet(new NextRequest('http://localhost:3000/api/aqi'));
    expect(missingRes.status).toBe(400);

    const invalidRes = await aqiGet(new NextRequest('http://localhost:3000/api/aqi?lat=999&lon=999'));
    expect(invalidRes.status).toBe(400);
    expect((await invalidRes.json()).error).toBe('Invalid query parameters');
  });

  it('GET /api/aqi returns 200 with CAMS forecast metadata and security headers', async () => {
    const req = new NextRequest(
      'http://localhost:3000/api/aqi?lat=28.65&lon=77.31&locationName=Delhi&provider=open-meteo'
    );
    const res = await aqiGet(req);
    expect(res.status).toBe(200);
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(res.headers.get('X-Frame-Options')).toBe('DENY');
    expect(res.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(res.headers.get('X-RateLimit-Limit')).toBe('60');

    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.dataType).toBe('cams-global-forecast');
    expect(json.data.spatialResolution).toContain('~45 km');
    expect(json.data.calculatedAqi.isOfficialRegulatory).toBe(false);
    expect(json.data.calculatedAqi.indicativeIndex).toBeDefined();
  });

  it('GET /api/geocode resolves cities, 6-digit Indian PIN codes, and curated presets', async () => {
    const cityRes = await geocodeGet(new NextRequest('http://localhost:3000/api/geocode?q=Bengaluru'));
    expect(cityRes.status).toBe(200);
    expect((await cityRes.json()).results.length).toBeGreaterThan(0);

    const pinRes = await geocodeGet(new NextRequest('http://localhost:3000/api/geocode?q=110001'));
    expect(pinRes.status).toBe(200);
    const pinJson = await pinRes.json();
    expect(pinJson.results[0].pincode).toBe('110001');

    const emptyRes = await geocodeGet(new NextRequest('http://localhost:3000/api/geocode?q='));
    expect(emptyRes.status).toBe(200);
    expect((await emptyRes.json()).results.length).toBeGreaterThanOrEqual(5);
  });
});
