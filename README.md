# VayuSathi AI (वायुसाथी)
### Breathe Smarter. Live Better.
**PromptWars Virtual 2026 | Challenge 06: Urban Air Quality Assistant**  
*An India-focused, household-first atmospheric intelligence and decision-support platform designed for Indian families navigating severe winter smog and urban air pollution.*

---

## 1. Chosen Vertical

### Selected Problem Domain
**Urban Air Quality & Household Public Health Resilience (Challenge 06).**  
Across Indian metropolitan centers and the Indo-Gangetic Plain, winter atmospheric inversions routinely push PM₂.₅ and AQI into Poor, Very Poor, and Severe bands (`AQI 201–500`). Conventional weather widgets display an isolated number—leaving families guessing how to act on school sports, elderly morning walks, window ventilation, indoor purifiers, or commuting.

### Target Users & Household Persona Focus
- **Vulnerable Indian Households:** Families with school-going children (`<= 14`), elderly residents (`>= 60`) taking dawn walks, or individuals managing asthma, COPD, and dust allergies.
- **Urban Daily Commuters:** Two-wheeler riders, solo car drivers, bus commuters, and Metro riders comparing carbon impact and tailpipe aerosol inhalation.
- **Neighborhood / RWA Leads:** Residents coordinating zero waste-burning pledges, damp dust-control drives, and bilingual smog advisories.

---

## 2. Approach and Logic

### Core Architectural Principles
1. **Zero Fabricated Pollution Data:** VayuSathi AI **never** returns mock/hardcoded pollutant readings as live data and strictly forbids LLMs from inventing metrics. Missing feeds yield explicit `location-unavailable`, `provider-unavailable`, or `insufficient-measurements` states with `null` values (`0`, `50`, `Good`, or `Moderate` are never substituted).
2. **Official CPCB NAQI vs Indicative Estimate vs Provider Scale Separation (`src/lib/aqi/`):** Computes sub-indices across all 8 Indian CPCB (Oct 2014) pollutants (`PM2.5`, `PM10`, `NO₂`, `SO₂`, `CO`, `O₃`, `NH₃`, 24-hr `Pb`). Official regulatory NAQI is published **only** when ground stations satisfy ≥3 monitored pollutants including PM₂.₅/PM₁₀ and ≥16-hour averaging; model forecasts (Copernicus CAMS Global `~45 km` grid) and WAQI US EPA-scale proxies are explicitly labeled as **Indicative CPCB Breakpoint Estimates** alongside native provider scales.
3. **50 km Ground-Station Proximity Guardrail (`src/lib/providers/waqiMapper.ts`):** Validates great-circle Haversine distance (`<= 50 km`) so distant monitoring stations (e.g., returning a Delhi station for Lucknow coordinates) are rejected and routed cleanly to regional Copernicus CAMS forecasts.
4. **Zero-Trust Server Boundaries (`src/app/api/`):** `POST /api/chat` enforces strict Zod `.strict()` schemas (rejecting client-submitted `aqData` with HTTP `400`), `16 KB` body caps (`413`), prompt-injection neutralization (`promptGuard.ts`), proxy-safe sliding-window rate limits, telemetry-pinned SHA-256 response caching (`chatCache.ts`), structured `@google/genai` output (`gemini-3.8-flash` + `gemini-3.5-flash-lite` backup), and a deterministic offline expert fallback (`fallback.ts`).

### System Architecture
```text
┌─────────────────────────────────────────────────────────────────────┐
│                      VayuSathi AI Client (Browser)                  │
│   Next.js 15 App Router • React 19 (memo + custom hooks) • Tailwind │
│   Inline Accessible SVGs (.sr-only twins) • EN/HI Locale Switching  │
└───────────────────┬─────────────────────────────┬───────────────────┘
                    │ GET /api/aqi & /geocode     │ POST /api/chat
                    ▼                             ▼
┌─────────────────────────────────┐ ┌─────────────────────────────────┐
│     Environmental API Gateways  │ │  Grounded AI Gateway (/api/chat)│
│ • Zod query/coord validation    │ │ • 16 KB cap & .strict() Zod     │
│ • WAQI no-store live relay      │ │ • Zero client AQI trust         │
│ • 50 km station proximity guard │ │ • Injection guard & SHA-256     │
│ • 10m cache on CAMS forecast    │ │   telemetry-pinned LRU cache    │
└───────────┬──────────────┬──────┘ └───────────┬─────────────────────┘
            │              │                    │
            ▼              ▼                    ▼
┌─────────────────┐ ┌──────────────┐ ┌────────────────────────────────┐
│ Open-Meteo /    │ │ WAQI / CPCB  │ │ Google GenAI SDK (@google/genai)│
│ Copernicus CAMS │ │ Ground Feeds │ │ gemini-3.8-flash + Zod Schema  │
│ ~45 km Grid API │ │ cache:no-str │ │ -> Deterministic Rule Fallback │
└─────────────────┘ └──────────────┘ └────────────────────────────────┘
```

---

## 3. How the Solution Works

### End-to-End Application Modules
1. **Live Atmospheric Telemetry Console (`src/components/aqi/`):** Displays real-time WAQI ground station observations (`cache: 'no-store'`) or Copernicus CAMS ~45 km gridded forecasts with Observation vs Retrieval IST timestamps, all 8 CPCB pollutants (`Unmonitored` clearly shown when omitted), 24-hr dispersion trajectory sparklines, and expandable Oct 2014 CPCB breakpoint matrices.
2. **Personalized Diurnal Action Planner (`src/lib/planner/`, `src/components/planner/`):** Generates Morning, Afternoon, and Evening guidance calibrated to children, elderly walks, asthma sensitivity, and commute modes—backed by 3 one-click Judge Personas (Delhi, Lucknow, Mumbai) and custom modal profiling.
3. **Indoor Air Quality & CADR Physics Hub (`src/lib/calculators/cadr.ts`, `src/components/indoor/`):** Synchronized bounded room inputs/sliders computing room volume, ANSI/AHAM AC-1 CADR requirements (`m³/h` & `CFM`), purifier adequacy (`4–6 ACH`), 80% drawdown time, smart window timing, and IAQ myth-busters (houseplants vs HEPA, coil/agarbatti PM₂.₅ mass, kitchen tadka exhaust, DIY Corsi-Rosenthal filters).
4. **Sustainable Commute & Exposure Optimizer (`src/lib/calculators/commute.ts`, `src/components/commute/`):** Quantifies monthly CO₂ emissions savings, relative particulate exposure multipliers, and annual tree sequestration equivalents across 7 modes.
5. **Community Action & Bilingual Bulletin Hub (`src/lib/calculators/community.ts`, `src/components/community/`):** Interactive browser-local RWA pledge simulator paired with a WhatsApp-ready English/Hindi alert generator grounded in live station/forecast telemetry.
6. **Verified Gemini Decision Assistant (`src/components/chat/`):** Answers family-specific questions via `/api/chat` grounded strictly in server-fetched telemetry.

### Quickstart & Verification
```bash
git clone <repository-url>
cd vayusathi-ai
npm install
cp .env.example .env.local   # Configure optional GEMINI_API_KEY & WAQI_API_TOKEN

npm run lint                 # Oxlint (--deny-warnings, strict rules) + tsc --noEmit
npm test                     # Vitest unit, security, provider, API & JSDOM suites
npm run test:coverage        # Vitest with V8 coverage breakdown
npm run build                # Next.js 15 production build
```

---

## 4. Assumptions Made

1. **Atmospheric Model vs In-Situ Monitoring Spatial Bounds:** When local ground stations (`<= 50 km` via WAQI) or station tokens are unavailable, Copernicus CAMS Global provides gridded `~45 km` (`0.4°`) regional concentrations and 24-hr dispersion steps rather than street-canyon tailpipe peaks.
2. **Regulatory CPCB Averaging Requirements:** Live/spot feeds lacking ≥16 hours continuous multi-pollutant station averaging never claim statutory `Official CPCB NAQI`; Pb sub-indices strictly require 24-hour averaged values (`0.50 µg/m³` annual NAAQS distinction documented).
3. **Indoor CADR Modeling Assumptions (`ANSI/AHAM AC-1`):** Required CADR and 80% PM₂.₅ drawdown assume a reasonably enclosed room with closed exterior doors/windows, well-mixed airflow, and HEPA H13/high-grade filtration.
4. **Commuter Carbon & Inhalation Benchmarks:** Emission savings model 20 workdays/month (`40` round-trip legs) using ARAI Indian Driving Cycle averages (~150 g CO₂/km car, ~35 g CO₂/km two-wheeler) and illustrative relative exposure multipliers from published Indian urban commuter aerosol studies (Goel et al., Apte et al.); mature tree uptake uses ~21 kg CO₂/year.
5. **Browser-Local Community Persistence:** Profile settings and RWA colony pledges persist locally in browser `localStorage` (`schema.ts` validated) without requiring external user accounts; community impact totals are explicitly disclosed as illustrative local estimations.
6. **Deterministic AI Fallback Continuity:** When `GEMINI_API_KEY` is absent or external AI quotas fail, `/api/chat` seamlessly serves deterministic rule-based responses (`fallback.ts`) strictly pinned to verified live server telemetry.

---

## Evaluation Alignment Summary

| Criterion | Implementation Highlights | Evidence |
|---|---|---|
| **Code Quality** | Every `src/` file (non-test & test) `<= 200` lines; pure logic functions `<= 60` lines; complexity `<= 20`; `max-depth <= 4`; `0` `any`; `allowJs: false`; standardized headers & CI/pre-commit checks | [CODE_QUALITY.md](./CODE_QUALITY.md), [docs/CODE_QUALITY_REPORT.md](./docs/CODE_QUALITY_REPORT.md) |
| **Security** | Environment-locked CSP (no `'unsafe-eval'` in prod), HSTS, `.strict()` Zod checks, prompt-injection guard, `16 KB` cap, zero client keys, WAQI `no-store` | [SECURITY.md](./SECURITY.md), `next.config.ts` |
| **Efficiency** | Inline SVG charts (zero charting bloat), `React.memo`, CAMS 10m cache, SHA-256 telemetry-pinned `/api/chat` LRU cache, `/api/health` readiness endpoint | [EFFICIENCY.md](./EFFICIENCY.md) |
| **Testing** | Automated Vitest + JSDOM + V8 coverage across math, providers, security guards, HTTP routes & accessibility (`npm run test:coverage`) | [TESTING.md](./TESTING.md) |
| **Accessibility** | Dynamic `<html lang>` sync (`en`/`hi`), skip link, semantic landmarks, `role="tablist"`/`alert`/`status`, `.sr-only` chart twins | [ACCESSIBILITY.md](./ACCESSIBILITY.md) |
| **Problem Alignment** | Complete Challenge 06 solution covering real-time AQI, CPCB math, planner, IAQ CADR, commute, community, and GenAI Q&A | [PROBLEM_ALIGNMENT.md](./PROBLEM_ALIGNMENT.md) |
