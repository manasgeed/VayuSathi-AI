# Testing & Verification Manifest — VayuSathi AI

**Project:** VayuSathi AI (वायुसाथी) | **Framework:** Vitest v3.0.5 + V8 Coverage + React Testing Library + JSDOM

---

## 1. Automated Verification Suites (71 Assertions Across 16 Suites)

| Suite | Scope | Tests | Key Verified Behaviors |
|---|---| :---: |---|
| `src/lib/aqi/__tests__/cpcbBreakpoints.test.ts` | CPCB 2014 Math & Rules | 10 | Linear breakpoint interpolation across 8 pollutants, 3-pollutant & particulate gates, 16-hr averaging compliance, and model forecast separation. |
| `src/lib/aqi/__tests__/cpcbAvailabilityPb.test.ts` | Freshness & 24h Pb Rules | 8 | Fresh/delayed/stale intervals, partial pollutant handling (`officialAqi: null`), null-preserving `extractSafeAqiMetric`, and 24-hr Pb averaging enforcement. |
| `src/lib/providers/__tests__/openMeteoProvider.test.ts` | CAMS Provider & Cache | 2 | Provider attribution listing, CO `µg/m³ → mg/m³` normalization, null Pb, and 10-min forecast cache reuse/bypass. |
| `src/lib/providers/__tests__/waqiProvider.test.ts` | WAQI Zero-Cache & Distance | 2 | Strict `cache: 'no-store'` enforcement, US-EPA PM inversion, agency provenance, and `> 50 km` station rejection with CAMS fallback. |
| `src/lib/geocoding/__tests__/geocoding.test.ts` | PIN & City Lookup | 2 | Valid 6-digit PIN lookup (`462023`) and explicit `coordinatesAvailable: false` return on unmapped localities. |
| `src/lib/calculators/__tests__/cadr.test.ts` | Indoor CADR Physics | 3 | Room volume, ANSI/AHAM AC-1 sizing, 80% clean-down duration, adequacy test, and `CADR_INPUT_BOUNDS` / `NaN` clamping. |
| `src/lib/calculators/__tests__/commute.test.ts` | Commute Impact Math | 2 | ARAI carbon savings, relative inhalation multipliers, and tree equivalents. |
| `src/lib/calculators/__tests__/community.test.ts` | Neighborhood Simulation | 4 | RWA home scaling, bounds enforcement, and bilingual EN/HI WhatsApp bulletins. |
| `src/lib/planner/__tests__/planner.test.ts` | Household Diurnal Planner | 6 | Persona A/B/C differentiation, hourly forecast vs general guidance labeling, and non-fabricated unavailability fallbacks. |
| `src/lib/ai/__tests__/aiFallback.test.ts` | Deterministic Offline AI | 4 | Regulatory vs indicative vs provider-native field separation, play/ventilation logic, stale warnings, and zero fabricated clean-air defaults. |
| `src/lib/ai/__tests__/aiGeminiService.test.ts` | GenAI SDK & Chat Cache | 4 | Missing key fallback, 503 failover fallback, WAQI wording checks, and SHA-256 `chatCache` invalidation on telemetry updates. |
| `src/lib/security/__tests__/rateLimit.test.ts` | Security & Injection Guard | 6 | Sliding-window HTTP 429 enforcement, trusted proxy / rightmost `x-forwarded-for` extraction, and prompt-injection filtering. |
| `src/app/api/__tests__/aqiGeocodeHealth.test.ts` | Health, AQI & Geocode HTTP | 4 | `/api/health` readiness, `/api/aqi` validation/headers/CAMS response, and `/api/geocode` city/PIN queries. |
| `src/app/api/__tests__/chatRouteValidation.test.ts` | Chat API Defense & Cache | 4 | Server telemetry fetch, `X-Cache: MISS/HIT`, provider outages, spoofed `aqData` rejection (`400`), `16 KB` limit (`413`), rate limits (`429`). |
| `src/components/__tests__/aqiWidgets.test.tsx` | UI Landmarks & Widgets | 6 | `.sr-only` SVG twins, `HourlyTrendCard`, `AqiHeroCard`, `Header`/`Footer` landmarks, unavailable states, and 8-pollutant/Pb matrix UI. |
| `src/components/__tests__/workflowsUi.test.tsx` | Full Dashboard Workflows | 4 | All 6 tabs, dynamic `<html lang>` switch (`en`/`hi`), 502 error recovery, synced CADR inputs/sliders, `CommunityHub` disclosures, and commute copy. |

## 2. V8 Code Coverage & Local Commands
- **Overall Line / Statement Coverage (`npm run test:coverage`):** **`84.05%`** (`5841 / 6949`), with core pure modules above **`90%`** (`lib/aqi` `98.01%`, `lib/i18n` `98.3%`, `lib/calculators` `93.8%`, `lib/providers` `92.38%`, `lib/planner` `90.06%`).

```bash
npm run lint           # oxlint --deny-warnings && tsc --noEmit
npm test               # Vitest run (71 tests / 16 suites)
npm run test:coverage  # Vitest run with V8 coverage
npm run build          # Next.js 15 production build
```
