# Testing & Verification Manifest — VayuSathi AI

**Project:** VayuSathi AI (वायुसाथी) | **Framework:** Vitest v3.2.7 + React Testing Library + JSDOM

---

## 1. Multi-Tier Automated Test Suites (87 Tests Across 11 Files)

| Suite | Scope | Tests | Key Assertions |
| :--- | :--- | :---: | :--- |
| `src/lib/aqi/__tests__/cpcb.test.ts` | CPCB 2014 Math & Unavailability | 25 | Breakpoint interpolation across 8 pollutants (including 24-hr Pb breakpoints & rejection of instantaneous Pb inputs), 3-pollutant/particulate gates, partial pollutant handling (`officialAqi: null`), 16-hr averaging requirement, freshness states, `extractSafeAqiMetric` & `buildUnavailableAirQualityData` (`null` preservation). |
| `src/lib/providers/__tests__/provider.test.ts` | Providers & Compliance | 3 | CAMS Global (~45 km) attribution & 10-min cache behavior, CO µg/m³->mg/m³ normalization, WAQI zero-caching enforcement (`cache: 'no-store'`), US-EPA PM inversion, Pb kept unmonitored (`null`), & agency provenance. |
| `src/lib/geocoding/__tests__/geocoding.test.ts` | PIN & City Geocoding | 2 | PIN resolution for valid locality (`462023` Bhopal) and explicit `coordinatesAvailable: false` return when coordinates are unavailable (no preset city substitution). |
| `src/lib/calculators/__tests__/cadr.test.ts` | Indoor CADR Physics | 3 | Room volume, ANSI/AHAM AC-1 CADR, 80% clean-down duration, purifier adequacy checks. |
| `src/lib/calculators/__tests__/commute.test.ts` | Sustainable Commute | 2 | ARAI carbon savings, modeled inhalation exposure factor comparison, tree sequestration equivalents. |
| `src/lib/calculators/__tests__/community.test.ts` | Neighborhood Impact | 4 | Multi-home simulation scaling across RWA pledges, bounds clamping, bilingual English/Hindi bulletin notices (including telemetry-unavailable safety handling). |
| `src/lib/planner/__tests__/planner.test.ts` | Household Planner | 6 | Distinct diurnal recommendations across Personas A/B/C with compliant CPCB fixtures, `hourlyForecast` present vs absent basis labeling, unavailable fallback (no fake 50/Good), and stale-data caution. |
| `src/lib/ai/__tests__/ai.test.ts` | GenAI & Fallback Integrity | 8 | Nullable `Official CPCB NAQI` vs `Indicative Estimate` vs `Provider Native AQI` separation, Zod validation, prompt WAQI/unmonitored Pb grounding, missing `GEMINI_API_KEY` fallback, mocked Gemini 503 failure fallback, stale freshness alerts, unavailable telemetry safety. |
| `src/lib/security/__tests__/rateLimit.test.ts` | Rate Limiter & Prompt Guard | 6 | Sliding-window quota tracking, HTTP 429 behavior, rightmost `x-forwarded-for` & trusted `x-vercel-forwarded-for` proxy extraction, prompt-injection detection, delimiter sanitization. |
| `src/app/api/__tests__/api.test.ts` | Server API Routes & Security | 16 | Zod 400 validation, server-side AQI fetch inside `POST /api/chat`, external-provider outage fallback, rejection of client-spoofed `aqData` (400), strict profile rejection (400), prompt-injection rejection (400), 16 KB payload limit (413), Open-Meteo `/api/aqi`, `/api/geocode`, HTTP 429 rate limits. |
| `src/components/__tests__/ui.test.tsx` | JSDOM UI & Accessibility | 12 | Landmarks (`header`, `nav`, `main`, `footer`), SVG `.sr-only` twins, `HourlyTrendCard`, all 8 pollutants & `Unmonitored` Pb in `PollutantGrid`, 24-hr Pb matrix in `CpcbScaleGuide`, `AqiHeroCard` & `IndoorAirHub` unavailable-state rendering (zero fake `0`/`50`/`Good`), `CommunityHub` local-simulation disclosure, `DailyActionPlan` tabs, 6-module navigation, EN/HI toggle, 502 error recovery. |

## 2. Reproduce Locally
```bash
npm run lint   # Runs oxlint --deny-warnings and tsc --noEmit
npm test       # Runs all 87 Vitest tests across Node & JSDOM environments
npm run build  # Compiles Next.js 15 production bundle
```
