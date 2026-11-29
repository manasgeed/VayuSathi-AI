# VayuSathi AI — Implementation Plan & Engineering Specifications

## 1. Chosen Challenge Vertical
**Urban Air Quality & Public Health Resilience (PromptWars Virtual 2026 — Challenge 06)**  
Designed for Indian households navigating hazardous winter smog episodes, roadside exhaust canyons, and unverified pollutant indices across India.

## 2. Core Feature Pillars
1. **Live Environmental Telemetry & Scientific CPCB NAQI Compliance**:
   - Ingests live WAQI ground station observations (`cache: 'no-store'`, US-EPA IAQI inversion, `50 km` proximity validation) with resilient automatic fallback to Copernicus CAMS Global (~45 km grid) via Open-Meteo.
   - Enforces official Indian CPCB 2014 breakpoints across all 8 pollutants (including 24-hour Pb rules) and strictly separates `Official CPCB NAQI (Regulatory)` from non-regulatory `Indicative CPCB Breakpoint Estimates` and `Provider Native AQI`.
   - Preserves explicit `fresh`, `delayed`, `stale`, `insufficient-measurements`, `location-unavailable`, and `provider-unavailable` states with zero fabricated default numbers.
2. **Household Vulnerability Profiling & Diurnal Action Planner**:
   - Profiles children (school commute, outdoor sports), elderly residents (morning walks), asthma/COPD sensitivities, floor context, and commute mode.
   - Differentiates `Morning`, `Afternoon`, and `Evening` windows using CAMS 24-hr PM trajectory when available or explicit diurnal guidance with precautionary unavailability plans.
3. **Indoor Air Quality (IAQ) & Deterministic CADR Engine**:
   - Implements the ANSI/AHAM AC-1 CADR formula with synchronized bounded numeric/slider inputs (`50–800 m³/h`), purifier adequacy grading (4–6 ACH), smart window ventilation advice, and evidence-based IAQ myth-busters (indoor plants, mosquito coils/agarbatti mass emissions, tadka exhaust, DIY Corsi-Rosenthal filters).
4. **Sustainable Commute & Exposure Optimizer**:
   - Compares Indian urban commute modes using ARAI emissions factors (`g CO₂/km`) and published urban commuter exposure ratios across Petrol/Diesel Car, Two-Wheeler, Carpool, CNG/Electric Bus, Electric Metro, Walk/Cycle, and WFH.
5. **Community Action & Bilingual RWA Bulletin Hub**:
   - Illustrative browser-local simulation scaling colony emission pledges alongside a live telemetry-grounded English/Hindi WhatsApp neighborhood bulletin generator.
6. **Server-Grounded Gemini GenAI Assistant (`/api/chat`)**:
   - Zero client AQI trust (rejects client `aqData` with HTTP `400`), `16 KB` body ceiling (`413`), prompt-injection guard (`promptGuard.ts`), telemetry-pinned SHA-256 LRU cache (`chatCache.ts`), `@google/genai` `responseSchema` + Zod `aiResponseSchema`, and offline deterministic fallback.

## 3. Quality, Security & Verification Strategy
- **Static Quality (`oxlint` + `tsc`)**: Strict `.oxlintrc.json` enforcing `max-lines <= 200`, `max-lines-per-function <= 60` on pure API/domain modules, `complexity <= 20`, `max-depth <= 4`, `no-explicit-any`, `ban-ts-comment`, and `react/rules-of-hooks`, paired with strict `tsconfig.json` (`allowJs: false`).
- **Security Headers**: Environment-aware CSP (locking out `'unsafe-eval'` in production), HSTS (`max-age=63072000`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and proxy-safe sliding-window rate limits.
- **Automated Verification**: Vitest + JSDOM + V8 coverage (`npm run lint`, `npm test`, `npm run test:coverage`, `npm run build`).
