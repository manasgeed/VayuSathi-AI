import { describe, it, expect } from 'vitest';
import { GET as aqiGet } from '../aqi/route';
import { GET as geocodeGet } from '../geocode/route';
import { POST as chatPost } from '../chat/route';
import { NextRequest } from 'next/server';

describe('Server API Routes & Validation Defense', () => {
  describe('GET /api/aqi', () => {
    it('returns 400 for invalid latitude/longitude', async () => {
      const req = new NextRequest('http://localhost:3000/api/aqi?lat=999&lon=999');
      const res = await aqiGet(req);
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toBe('Invalid query parameters');
    });

    it('returns 400 when lat/lon is missing', async () => {
      const req = new NextRequest('http://localhost:3000/api/aqi');
      const res = await aqiGet(req);
      expect(res.status).toBe(400);
    });

    it('returns 200 with valid Delhi coordinates and security headers', async () => {
      const req = new NextRequest('http://localhost:3000/api/aqi?lat=28.65&lon=77.31&locationName=Delhi');
      const res = await aqiGet(req);
      expect(res.status).toBe(200);
      expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
      expect(res.headers.get('X-Frame-Options')).toBe('DENY');

      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.data.dataType).toBe('cams-global-forecast');
      expect(json.data.spatialResolution).toContain('~45 km');
      expect(json.data.calculatedAqi.isOfficialRegulatory).toBe(false);
      expect(json.data.calculatedAqi.indicativeIndex).toBeDefined();
    });
  });

  describe('GET /api/geocode', () => {
    it('returns matching locations for Indian city query', async () => {
      const req = new NextRequest('http://localhost:3000/api/geocode?q=Bengaluru');
      const res = await geocodeGet(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.results.length).toBeGreaterThan(0);
    });

    it('handles empty query gracefully with curated presets', async () => {
      const req = new NextRequest('http://localhost:3000/api/geocode?q=');
      const res = await geocodeGet(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.results.length).toBeGreaterThanOrEqual(5);
    });
  });

  describe('POST /api/chat', () => {
    it('returns 400 when body is missing required fields', async () => {
      const req = new NextRequest('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: 'Hello' }),
      });
      const res = await chatPost(req);
      expect(res.status).toBe(400);
    });

    it('returns 400 when query exceeds maximum character limit (DDoS defense)', async () => {
      const oversizedQuery = 'A'.repeat(1500);
      const req = new NextRequest('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: oversizedQuery,
          aqData: { dummy: true },
          profile: { dummy: true },
        }),
      });
      const res = await chatPost(req);
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toBe('Invalid chat request');
    });
  });
});
