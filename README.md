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

**VayuSathi AI** bridges the gap between raw atmospheric monitoring and practical household action. It ingests genuine, live air quality data from public environmental networks, computes the official **Indian Central Pollution Control Board (CPCB) National Air Quality Index (NAQI)**, and delivers calibrated, explainable recommendations across five comprehensive pillars.

---

## 🚀 Key Features & Differentiators

### 1. Genuine Real-Time Environmental Data & CPCB Methodology
- **Zero Fabricated Numbers:** Unlike naive wrappers, VayuSathi AI **never** uses mock or hardcoded pollution numbers as live data, and strictly prevents Gemini from inventing AQI measurements.
- **CPCB NAQI Breakpoint Engine:** Computes Indian sub-indices for PM2.5, PM10, NO₂, SO₂, CO, O₃, and NH₃ following the official CPCB standard (October 2014).
- **Strict Compliance Rules Enforced:** Follows CPCB NAQI criteria: at least 3 monitored pollutants with at least one particulate matter indicator (PM2.5 or PM10). If insufficient pollutants exist, **official CPCB AQI is NOT published**; instead, individual valid pollutant sub-indices and a provisional reference index are provided with transparent limitation notices.
- **Atmospheric Model vs Ground Station Distinction:** Explicitly distinguishes between **CAMS Global Numerical Atmospheric Forecast (Copernicus / ECMWF)** (~45 km / 0.4° regional grid) and **In-Situ Ground Station Monitors (CPCB / State Pollution Control Boards)**.
- **Regulatory CPCB NAQI vs Indicative Model Forecast Separation:** Strictly separates **Official CPCB NAQI (Regulatory)** (which statutory standard requires in-situ physical ground monitoring with ≥16 hours of continuous data over 24 hours across ≥3 pollutants including PM2.5/PM10) from an **Indicative CPCB Breakpoint Estimate (Non-Regulatory Model Forecast)** when using gridded numerical model forecasts. Instantaneous model outputs are never misrepresented as official regulatory station readings.
- **Timestamp Separation:** Clearly separates **Observation/Forecast Valid Timestamp** (when the sensor or model recorded the air condition) from **Server Retrieval Timestamp**.
- **Data Freshness Engine:** Categorizes readings into *Live & Fresh* (< 2.5 hours), *Delayed Feed* (2.5 to 6 hours), and *Stale/Historical* (> 6 hours).
- **Scale Distinction:** Explicitly distinguishes provider-reported indices (such as European EAQI or US EPA AQI) from the calculated Indian CPCB NAQI.

### 2. Intelligent Onboarding & Household Vulnerability Profiling
- **Location Coverage:** Seamless search across Indian cities, districts, localities, and 6-digit postal PIN codes (via Postal PIN API + Open-Meteo Geocoding), plus 1-click GPS device location.
- **Family Vulnerability Matrix:** Profiles household member count, presence of children (school commute, outdoor sports), elderly family members (morning park walks), and respiratory sensitivities (Asthma, COPD, Dust Allergies).
- **Living Context:** Accounts for housing floor, proximity to arterial traffic corridors, and existing purifier CADR.
- **Local Persistence:** Secure browser local storage with zero unnecessary cloud tracking. Full user control to edit or reset preferences anytime.

### 3. Personalized Daily Action Planner (Feature 3)
- Dynamically generates customized action protocols broken into three diurnal windows:
  - **Morning Window (06:00 – 11:00):** Focuses on thermal inversion traps, elderly walk rescheduling, school bus masking, and keeping windows sealed.
  - **Afternoon Window (12:00 – 16:00):** Evaluates solar atmospheric mixing, brief cross-ventilation windows, transit decisions, and hydration.
  - **Evening Window (17:00 – 21:00):** Addresses evening vehicular rush hour, canceling strenuous outdoor sports for children, and bedroom pre-purification sanctuaries.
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
- **Personal Inhalation Exposure Factor:** Quantifies direct roadside particulate inhalation exposure (derived from Indian commuter exposure studies like Goel et al. and Apte et al., showing two-wheeler riders inhale 3.8x baseline ambient air due to tailpipe proximity, while AC Metro cabins provide an 85%+ exposure reduction).
- **Equivalent Trees:** Translates monthly carbon savings into mature tree annual sequestration equivalents (~20-21 kg CO₂/tree/year benchmark).

### 6. Gemini GenAI Conversational Assistant with Structured Validation (Feature 6)
- **Anti-Hallucination Pipeline:** Prepares verified, normalized environmental telemetry and household context before invoking Gemini.
- **Configurable Model & Modern SDK:** Migrated to official `@google/genai` SDK; model configurable via `GEMINI_MODEL` (default: `gemini-3.8-flash`).
- **Structured Output:** Strictly enforced using Zod schemas (`answer`, `keyActions`, `affectedMembers`, `scientificReasoning`, `limitations`, `groundedDataUsed`).
- **High-Precision Deterministic Fallback:** If `GEMINI_API_KEY` is not provided or network fails, VayuSathi automatically activates an offline expert reasoning engine that answers questions with full scientific rigor, transparently tagged as `deterministic-fallback`.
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
│  - Input Zod Validation   │   │  - Request Size Limit     │
│  - 10-Min In-Memory Cache │   │  - Anti-Injection Defense │
│  - Freshness Evaluator    │   │  - Context Preparation    │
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

VayuSathi AI includes **31 automated unit and integration tests** across 7 test suites:

1. **CPCB Breakpoints & NAQI Methodology (`src/lib/aqi/__tests__/cpcb.test.ts` - 11 tests):**
   - Accurate sub-index calculation for PM2.5 across all breakpoints (0 to 500+).
   - PM10, NO₂, SO₂, CO (µg/m³ to mg/m³ conversion), O₃, and NH₃ sub-indices.
   - Refusal to publish official NAQI when fewer than 3 pollutants or particulate matter are missing.
   - Preservation of individual sub-indices and provisional reference.
   - Data freshness evaluation (fresh, delayed, stale).
2. **Server API Routes & Validation Defense (`src/app/api/__tests__/api.test.ts` - 7 tests):**
   - Coordinate validation and 400 error handling on missing/invalid lat-lon.
   - Live endpoint execution with security headers (`nosniff`, `DENY`).
   - Geocoding India search and fallback preset handling.
   - Chat request body validation and request size / DDoS defense (< 1000 characters).
3. **Modular Data Providers & Caching (`src/lib/providers/__tests__/provider.test.ts` - 2 tests):**
   - Provider registry and CAMS model attribution validation.
   - Observation timestamp preservation on cache hits.
   - Dynamic cache bypass via `refresh=true`.
4. **Personalized Action Planner (`src/lib/planner/__tests__/planner.test.ts` - 3 tests):**
   - Differential recommendations between Scenario A (Children), Scenario B (Elderly), and Scenario C (Solo Commuter).
5. **Indoor Air CADR Engine (`src/lib/calculators/__tests__/cadr.test.ts` - 3 tests):**
   - Room volume and required CADR calculations against ANSI/AHAM AC-1 standards.
   - Purifier adequacy rating and 80% PM2.5 clean-down time.
   - Safe boundary handling for micro/macro spaces.
6. **Sustainable Commute Calculations (`src/lib/calculators/__tests__/commute.test.ts` - 2 tests):**
   - ARAI emission factors and CO₂ savings calculations.
   - Personal particulate inhalation exposure reduction factor.
7. **Gemini GenAI & Fallback (`src/lib/ai/__tests__/ai.test.ts` - 3 tests):**
   - Zod schema validation of structured assistant responses.
   - Strict factual grounding in live CPCB observation data.
   - Graceful offline fallback behavior.

Run the test suite with:
```bash
npm test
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
| **Code Quality** | Strict TypeScript, Next.js 15 App Router, zero `any` shortcuts in core math, Zod runtime validation, modular services. |
| **Security** | Zero API keys exposed to browser bundles, strict server-side routing, request length limits (< 1000 chars), defensive headers (`X-Content-Type-Options`, `X-Frame-Options`). |
| **Efficiency** | In-memory server caching (10 min TTL) with immutable observation timestamps, client-side memoization, minimal external dependencies. |
| **Testing** | 31 comprehensive Vitest unit & integration tests covering math, providers, caching, planning, and AI validation. |
| **Accessibility** | High-contrast CPCB category badges, keyboard navigability, screen-reader semantic elements, dual English and Hindi support. |
| **Problem Statement Alignment** | Directly tackles Challenge 06: Low-emission daily routines, indoor air quality hacks, sustainable commute alternatives, and explainable GenAI decisions. |

---

## 📜 Regulatory & Health Disclaimer

VayuSathi AI is an environmental intelligence decision-support platform designed for risk reduction and everyday household planning. It does not provide clinical medical diagnosis or prescribe pharmaceutical treatments. Individuals with severe chronic pulmonary or cardiovascular conditions should follow the medical advice of their certified healthcare provider.

---

© 2026 VayuSathi AI • Built with pride for **PromptWars Virtual 2026 | Challenge 06**.
