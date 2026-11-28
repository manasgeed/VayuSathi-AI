# VayuSathi AI (वायुसाथी)
### Breathe Smarter. Live Better.
**PromptWars Virtual 2026 | Challenge 06: Urban Air Quality Assistant**  
*An India-focused, household-first environmental intelligence and decision-support platform designed for Indian families navigating severe winter smog and urban air pollution.*

---

## 🌟 Executive Summary

In Indian metropolitan hubs and the Indo-Gangetic Plain, winter air quality frequently reaches hazardous and severe levels (AQI > 300 to 500+). However, most existing applications act merely as passive digital thermometers—displaying alarming red numbers without giving households practical, personalized answers to essential questions:
- *Should my children play outdoor football this evening?*
- *When is it actually safe to open windows without flooding our home with toxic particulates?*
- *What mask protocol should I use on my 16 km two-wheeler commute?*
- *Is my bedroom air purifier adequately sized for my room dimensions?*
- *Can indoor plants actually filter PM2.5, or is that a marketing myth?*

**VayuSathi AI** bridges the gap between raw atmospheric monitoring and practical household action. It ingests genuine, live air quality data from public environmental networks, applies **Indian Central Pollution Control Board (CPCB)** breakpoints with strict separation between regulatory **NAQI** and non-regulatory **indicative estimates**, and delivers calibrated, explainable recommendations across five comprehensive pillars.

---

## 🚀 Key Features & Differentiators

### 1. Genuine Real-Time Environmental Data & CPCB Methodology
- **Zero Fabricated Numbers:** Unlike naive wrappers, VayuSathi AI **never** uses mock or hardcoded pollution numbers as live data, and strictly prevents Gemini from inventing AQI measurements.
- **CPCB NAQI Breakpoint Engine:** Computes Indian sub-indices for all 8 CPCB pollutants (PM2.5, PM10, NO₂, SO₂, CO, O₃, NH₃, and 24-hr Pb) following the official CPCB standard (October 2014).
- **Strict Compliance Rules Enforced:** Follows CPCB NAQI criteria: at least 3 monitored pollutants with at least one particulate matter indicator (PM2.5 or PM10). If insufficient pollutants exist, **official CPCB AQI is NOT published**; instead, individual valid pollutant sub-indices and a provisional reference index are provided with transparent limitation notices.
- **Atmospheric Model vs Ground Station Distinction:** Explicitly distinguishes between **CAMS Global Numerical Atmospheric Forecast (Copernicus / ECMWF)** (~45 km / 0.4° regional grid) and **In-Situ Ground Station Monitors (CPCB / State Pollution Control Boards)**.
- **Regulatory CPCB NAQI vs Indicative Estimate vs Provider Native Separation:** Strictly separates **Official CPCB NAQI (Regulatory)** (≥16 hours continuous ground monitoring across ≥3 pollutants including PM2.5/PM10) from **Indicative CPCB Breakpoint Estimates** and **Provider Native AQI** (EAQI / US EPA-scale AQI reported by WAQI). Nullable fields remain `null` when unavailable—zero `0`, `50`, `100`, `Good`, or `Moderate` placeholder substitution.
- **Explicit Availability & Freshness States:** Classifies data into `fresh`, `delayed`, `stale`, `insufficient-measurements`, `location-unavailable`, and `provider-unavailable`, surfacing precautionary guidance whenever live readings are missing or stale.
- **Timestamp & Scale Separation:** Displays Observation/Forecast Valid Time separately from Server Retrieval Time and identifies AQI scale names explicitly.

### 2. Intelligent Onboarding & Household Vulnerability Profiling
- **Location Coverage:** Searches Indian cities, districts, and 6-digit PIN codes (`api.postalpincode.in` + Open-Meteo Geocoding) plus 1-click GPS. If a rural PIN locality resolves without verifiable coordinates, an explicit `Coordinates Unavailable` state is returned rather than substituting an unrelated city.
- **Family Vulnerability Matrix:** Profiles household member count, presence of children (school commute, outdoor sports), elderly family members (morning park walks), and respiratory sensitivities (Asthma, COPD, Dust Allergies).
- **Living Context:** Accounts for housing floor, proximity to arterial traffic corridors, and existing purifier CADR.
- **Local Persistence:** Secure browser local storage with zero unnecessary cloud tracking. Full user control to edit or reset preferences anytime.

### 3. Personalized Daily Action Planner (Feature 3)
- Organizes actionable household routines into **Morning**, **Afternoon**, and **Evening** windows:
  - Uses Copernicus CAMS Global (~45 km grid) **hourly PM2.5 forecast steps** when available to differentiate diurnal risk across windows.
  - When only a single snapshot exists (e.g., ground station observation without regional hourly forecast), recommendations are clearly labeled as **General Diurnal Guidance** pairing that snapshot with urban smog timing patterns rather than extrapolated hourly predictions.
  - Under missing/unavailable telemetry, displays precautionary guidance without assuming clean air or safe ventilation.
- Every single recommendation details:
  1. *Suggested Action*
  2. *Why it is recommended (physiological and aerosol justification)*
  3. *Which live environmental data influenced it (e.g. CPCB AQI 285, PM2.5: 115 µg/m³)*
  4. *Who in the household it is relevant to*
  5. *Environmental boundaries and caveats*

### 4. Indoor Air Quality & Deterministic CADR Calculator (Feature 4)
- **Physics-Based Room Calculator:** Implements the ANSI/AHAM AC-1 formula. Calculates room volume in m³ and ft³, floor area, required CADR in m³/h and CFM, and estimated clean down time (time to achieve 80% indoor PM2.5 drawdown).
- **Purifier Adequacy Test:** Allows users to input their current or prospective purifier CADR to verify whether it achieves the recommended 4 to 6 Air Changes per Hour (ACH).
- **Smart Window Ventilation Decision:** Real-time ventilation advisory grounded in current outdoor AQI.
- **Evidence-Based IAQ Hacks:**
  - *Myth-Buster:* Explains why indoor houseplants do **not** filter PM2.5 particulate matter (citing Cummings & Waring 2020 and Wolverton 1989).
  - *Source Reduction:* Notes that in particulate mass terms, burning a single mosquito coil or agarbatti in an enclosed room emits PM2.5 mass comparable to multiple cigarettes (Liu et al., 2003), while clarifying that particulate mass output does not equal the identical chemical carcinogenicity of tobacco smoke.
  - *Kitchen Discipline:* Exhaust hood timing before Indian tadka and spice frying.
  - *Affordable DIY:* Step-by-step guidance on constructing high-efficiency Corsi-Rosenthal / Box Fan filters for low-income households.

### 5. Sustainable Commute & Exposure Optimizer (Feature 5)
- **Indian Vehicle Benchmarks:** Uses ARAI (Automotive Research Association of India) and CPCB emissions data for Petrol/Diesel Cars (150g CO₂/km), Two-Wheelers (35g CO₂/km), Carpools (50g CO₂/km), CNG Buses (25g CO₂/km), and Electric Metro Rail (15g CO₂/km).
- **Personal Inhalation Exposure Factor:** Uses published Indian urban commuter aerosol studies (Goel et al., Apte et al.) as illustrative relative exposure factors comparing two-wheelers (~3.8x ambient background), walking/cycling, buses, enclosed recirculation cars, and filtered Metro cabins.
- **Equivalent Trees:** Translates monthly carbon savings into mature tree annual sequestration equivalents (~20-21 kg CO₂/tree/year benchmark).

### 5B. Community Action & RWA Simulation Hub (`Illustrative Local Simulation`)
- **Colony & RWA Pledges (`src/lib/calculators/community.ts`):** Interactive neighborhood estimation worksheet persisted strictly in browser `localStorage` (no shared neighborhood backend or measured field verification). All CO₂ and PM₂.₅ totals are explicitly labeled as modeled benchmarks.
- **Bilingual Society Bulletin Generator:** Generates a copy-ready English/Hindi WhatsApp alert grounded in live local station/forecast telemetry (or precautionary wording if telemetry is unavailable).

### 6. Gemini GenAI Conversational Assistant with Server-Side Grounding (Feature 6)
- **Zero Client AQI Trust (`POST /api/chat`):** Strictly validates `query` (≤800 chars), strict `householdSchema` profile, and coordinates; rejects client-spoofed `aqData` or unexpected properties (`HTTP 400`), enforces `16 KB` body size (`HTTP 413`), and fetches/verifies environmental telemetry independently on the server.
- **Prompt Injection & Output Validation:** Blocks credential-probing/override attempts, isolates untrusted inputs cleanly, enforces native Gemini `responseSchema` + Zod validation (`@google/genai` SDK, `gemini-3.8-flash` default with `gemini-3.5-flash-lite` backup), and separates nullable `officialCpcbNaqi`, `indicativeCpcbEstimate`, and `providerNativeAqi` fields alongside a deterministic offline fallback engine.
- **Server-Side Security:** Zero API keys exposed to browser bundles.

### 7. Judge-Friendly Evaluation Suite
- **1-Click Preset Personas:**
  - **Scenario A (Family with School Children):** Delhi (Anand Vihar) • 4 Members • School Sports • High Traffic Corridor.
  - **Scenario B (Elderly & Respiratory):** Lucknow (Hazratganj) • 3 Members • Asthma Care • Habitual Morning Walk • Air Purifier On.
  - **Scenario C (Solo Commuter):** Mumbai (Bandra) • 1 Member • 16 km Two-Wheeler Commute.
- **Dual Language Support:** Full English and Hindi (हिन्दी) interface for pan-Indian accessibility.

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    VayuSathi AI Client                     │
│    (Next.js App Router, React 19, Tailwind CSS, Lucide)     │
└───────────────┬─────────────────────────────┬───────────────┘
                │                             │
    HTTP GET    ▼                 HTTP POST   ▼
┌───────────────────────────┐   ┌───────────────────────────┐
│     /api/aqi (Server)     │   │    /api/chat (Server)     │
│  - Input Zod Validation   │   │  - 16KB Cap & Strict Zod  │
│  - CAMS 10m Cache Only    │   │  - Server Telemetry Fetch │
│  - WAQI No-Store Relay    │   │  - Prompt Guard & Limits  │
└───────────────┬───────────┘   └─────────────┬─────────────┘
                │                             │
    ┌───────────┴───────────┐                 │
    ▼                       ▼                 ▼
┌─────────────────┐ ┌───────────────┐ ┌─────────────────────┐
│ OpenMeteo /     │ │ WAQI / CPCB   │ │ Google GenAI SDK    │
│ Copernicus CAMS │ │ Ground Sensor │ │ (gemini-3.8-flash)  │
│ Global ~45km API│ │ Station Feed  │ │ + Structured Zod    │
└─────────────────┘ └───────────────┘ └──────────┬──────────┘
                                                 │ Fallback
                                                 ▼
                                      ┌─────────────────────┐
                                      │ Deterministic Expert│
                                      │ Rules Engine        │
                                      └─────────────────────┘
```

---

## 🧪 Automated Testing Suite

VayuSathi AI includes **90 automated tests across 11 test suites** covering math, geocoding, security, providers, UI rendering, accessibility, and API routes:

1. **CPCB Breakpoints, Availability & Math (`src/lib/aqi/__tests__/cpcb.test.ts` - 25 tests)**
2. **Modular Data Providers & WAQI Zero-Caching Compliance (`src/lib/providers/__tests__/provider.test.ts` - 4 tests)**
3. **PIN & City Geocoding Integrity (`src/lib/geocoding/__tests__/geocoding.test.ts` - 2 tests)**
4. **API Rate Limiter & Prompt Guard (`src/lib/security/__tests__/rateLimit.test.ts` - 6 tests)**
5. **Server API Routes & Validation Defense (`src/app/api/__tests__/api.test.ts` - 16 tests)**
6. **Personalized Action Planner (`src/lib/planner/__tests__/planner.test.ts` - 6 tests)**
7. **Indoor Air CADR Engine (`src/lib/calculators/__tests__/cadr.test.ts` - 3 tests)**
8. **Sustainable Commute Calculations (`src/lib/calculators/__tests__/commute.test.ts` - 2 tests)**
9. **Community Simulation & Bulletins (`src/lib/calculators/__tests__/community.test.ts` - 4 tests)**
10. **Gemini GenAI & Offline Fallback (`src/lib/ai/__tests__/ai.test.ts` - 8 tests)**
11. **JSDOM UI Rendering, Unavailability States & Accessibility (`src/components/__tests__/ui.test.tsx` - 14 tests)**

Run lint, tests, and production build:
```bash
npm run lint   # oxlint --deny-warnings && tsc --noEmit
npm test       # vitest run (all 90 tests across 11 files)
npm run build
```

---

## ⚙️ Quickstart & Local Setup

### Prerequisites
- Node.js (v18+ or v20+ or v24+)
- npm or yarn

### 1. Clone & Install
```bash
git clone <repository-url>
cd vayusathi-ai
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Edit `.env.local`:
```env
# Optional: Google Gemini API Key for dynamic GenAI reasoning
# Get a free API key at: https://aistudio.google.com/
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.8-flash

# Optional: WAQI API Token for direct CPCB station cross-referencing
WAQI_API_TOKEN=
```
*(Note: If no API key is provided, VayuSathi AI operates seamlessly using its built-in High-Precision Deterministic Intelligence engine).*

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production
```bash
npm run build
npm start
```

---

## 🏆 PromptWars 2026 Evaluation Alignment

| Evaluation Criterion | Implementation in VayuSathi AI |
| :--- | :--- |
| **Code Quality** | Modular architecture (`<=200` lines per non-test module, `0` `any`), `oxlint --deny-warnings` (React/TS plugins), strict `tsc --noEmit`, Zod runtime validation, ADRs (`docs/DECISIONS.md`), GitHub CI workflow (`.github/workflows/ci.yml`), and `.pre-commit-config.yaml`. See [CODE_QUALITY.md](./CODE_QUALITY.md) & [docs/CODE_QUALITY_REPORT.md](./docs/CODE_QUALITY_REPORT.md). |
| **Security** | Zero browser keys, strict CSP (`connect-src 'self'`), server-side chat AQI fetch, prompt-injection defense, proxy-safe rate limits (`20/min` chat, `60/min` data), WAQI `no-store`. See [SECURITY.md](./SECURITY.md). |
| **Efficiency** | Inline SVG sparklines (zero chart library bloat, `/` `67.4 kB`), custom hook + `React.memo` rendering boundaries, CAMS 10-min forecast cache, `50 km` WAQI station radius guard. See [EFFICIENCY.md](./EFFICIENCY.md). |
| **Testing** | 90 Vitest tests across 11 Node & JSDOM suites covering math, geocoding, rate-limits, prompt guard, WAQI compliance, CADR slider validation, UI unavailability states, accessibility, and API routes. See [TESTING.md](./TESTING.md). |
| **Accessibility** | Skip-to-content link, `:focus-visible`, ARIA `tablist`/`tab`/`tabpanel`, `role="alert"` field validation, `.sr-only` chart twins, EN/HI bilingual toggle, verified across `1440×900` down to `375×812`. See [ACCESSIBILITY.md](./ACCESSIBILITY.md). |
| **Problem Statement Alignment** | Covers all Challenge 06 pillars: Live WAQI/CAMS + CPCB math, Daily Planner, CADR & IAQ Hacks, Clean Commute, Community Hub, and `@google/genai` Assistant. See [PROBLEM_ALIGNMENT.md](./PROBLEM_ALIGNMENT.md). |

---

## 📜 Regulatory & Health Disclaimer

VayuSathi AI is an environmental intelligence decision-support platform designed for risk reduction and everyday household planning. It does not provide clinical medical diagnosis or prescribe pharmaceutical treatments. Individuals with severe chronic pulmonary or cardiovascular conditions should follow the medical advice of their certified healthcare provider.

---

© 2026 VayuSathi AI • Built with pride for **PromptWars Virtual 2026 | Challenge 06**.
