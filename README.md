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
- *Is my bedroom air purifier actually adequately sized for my room dimensions?*
- *Can indoor plants actually filter PM2.5, or is that a marketing myth?*

**VayuSathi AI** bridges the gap between raw atmospheric monitoring and practical household action. It ingests genuine, live air quality data from public environmental networks, computes the official **Indian Central Pollution Control Board (CPCB) National Air Quality Index (NAQI)**, and delivers calibrated, explainable recommendations across five comprehensive pillars.

---

## 🚀 Key Features & Differentiators

### 1. Genuine Real-Time Environmental Data & CPCB Methodology
- **Zero Fabricated Numbers:** Unlike naive wrappers, VayuSathi AI **never** uses mock or hardcoded pollution numbers as live data, and strictly prevents Gemini from inventing AQI measurements.
- **CPCB NAQI Breakpoint Engine:** Computes Indian sub-indices for PM2.5, PM10, NO₂, SO₂, CO, O₃, and NH₃ following the official CPCB standard (October 2014).
- **Compliance Rules Enforced:** Strictly checks the CPCB NAQI criteria: at least 3 monitored pollutants with at least one particulate matter indicator (PM2.5 or PM10). If insufficient pollutants exist, it transparently issues a *provisional* sub-index with clear environmental limitations.
- **Timestamp Separation:** Clearly separates **Observation Timestamp** (when the sensor or model recorded the air condition) from **Server Retrieval Timestamp**.
- **Data Freshness Engine:** Categorizes readings into *Live & Fresh* (< 2.5 hours), *Delayed Feed* (2.5 to 6 hours), and *Stale/Historical* (> 6 hours).
- **Scale Distinction:** Explicitly distinguishes provider-reported indices (such as European EAQI) from the calculated Indian CPCB NAQI.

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
  - *Myth-Buster:* Explains why indoor houseplants do **not** filter PM2.5 particulate matter.
  - *Source Reduction:* Highlights that burning a single mosquito coil or agarbatti in an enclosed room emits PM2.5 equivalent to 75–100 cigarettes.
  - *Kitchen Discipline:* Exhaust hood timing before Indian tadka and spice frying.
  - *Affordable DIY:* Step-by-step guidance on constructing high-efficiency Corsi-Rosenthal / Box Fan filters for low-income households.

### 5. Sustainable Commute & Exposure Optimizer (Feature 5)
- **Indian Vehicle Benchmarks:** Uses ARAI (Automotive Research Association of India) and CPCB emissions data for Petrol/Diesel Cars (150g CO₂/km), Two-Wheelers (35g CO₂/km), Carpools (50g CO₂/km), CNG Buses (25g CO₂/km), and Electric Metro Rail (15g CO₂/km).
- **Personal Inhalation Exposure Factor:** Quantifies direct roadside particulate inhalation exposure (e.g. two-wheeler riders inhale 3.8x baseline ambient air due to tailpipe proximity, while AC Metro cabins provide an 85%+ exposure reduction).
- **Equivalent Trees:** Translates monthly carbon savings into mature tree annual sequestration equivalents.

### 6. Gemini GenAI Conversational Assistant with Structured Validation (Feature 6)
- **Anti-Hallucination Pipeline:** Prepares verified, normalized environmental telemetry and household context before invoking Gemini.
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
│ OpenMeteo /     │ │ WAQI / CPCB   │ │ Google Gemini SDK   │
│ Copernicus CAMS │ │ Ground Sensor │ │ (gemini-1.5-flash)  │
│ Atmospheric API │ │ Station Feed  │ │ + Structured Zod    │
└─────────────────┘ └───────────────┘ └──────────┬──────────┘
                                                 │ Fallback
                                                 ▼
                                      ┌─────────────────────┐
                                      │ Deterministic Expert│
                                      │ Rules Engine        │
                                      └─────────────────────┘
```

---

## 📁 Project Directory Structure

```
vayusathi-ai/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── aqi/route.ts          # Server-side AQI retrieval & caching
│   │   │   ├── geocode/route.ts      # Pan-India city & PIN code search
│   │   │   └── chat/route.ts         # Gemini AI & Fallback chat endpoint
│   │   ├── layout.tsx                # Application shell & SEO metadata
│   │   ├── page.tsx                  # Main dashboard & tab orchestration
│   │   └── globals.css               # Tailwind CSS & custom styling
│   ├── components/
│   │   ├── aqi/                      # AqiHeroCard, PollutantGrid, CpcbScaleGuide
│   │   ├── household/                # OnboardingModal, PersonaSwitcher
│   │   ├── planner/                  # DailyActionPlan (Morning/Afternoon/Evening)
│   │   ├── indoor/                   # IndoorAirHub (CADR Calculator, IAQ Hacks)
│   │   ├── commute/                  # CommuteAssistant (ARAI Emissions, Exposure)
│   │   ├── chat/                     # GeminiChat (Live grounded chat)
│   │   └── layout/                   # Header, Footer, LocationSearchModal
│   └── lib/
│       ├── aqi/                      # CPCB NAQI math, breakpoints, freshness
│       ├── providers/                # Open-Meteo & WAQI modular providers
│       ├── geocoding/                # India-wide search & PIN code resolver
│       ├── store/                    # Household schemas, local storage, presets
│       ├── calculators/              # CADR & Commute physics engines
│       ├── ai/                       # Gemini SDK, structured prompt, fallback
│       └── i18n/                     # English & Hindi translation dictionaries
├── vitest.config.ts                  # Vitest automated testing suite
├── tailwind.config.js                # Tailwind CSS theme & CPCB color palette
├── package.json                      # Project dependencies & scripts
└── .env.example                      # Template environment variables
```

---

## 🧪 Automated Testing Suite

VayuSathi AI includes **22 automated unit and integration tests** covering all critical mathematical, environmental, and architectural logic:

1. **CPCB Breakpoints & NAQI:**
   - Accurate sub-index calculation for PM2.5 across all breakpoints (0 to 500+).
   - PM10, NO₂, SO₂, CO (µg/m³ to mg/m³ conversion), and O₃ sub-indices.
   - Strict 3-pollutant and particulate matter compliance rule verification.
   - Negative, missing, and invalid sensor value handling.
   - Data freshness evaluation (fresh, delayed, stale).
2. **Modular Data Providers & Caching:**
   - Provider registry and attribution validation.
   - Observation timestamp preservation on cache hits (never falsely updating timestamps).
   - Dynamic cache bypass via `refresh=true`.
3. **Personalized Action Planner:**
   - Verifies differential recommendations between Scenario A (Children), Scenario B (Elderly), and Scenario C (Solo Commuter).
4. **Indoor Air CADR Engine:**
   - Room volume and required CADR calculations against ANSI/AHAM AC-1 standards.
   - Purifier adequacy rating and 80% PM2.5 clean-down time.
   - Safe boundary handling for micro/macro spaces.
5. **Sustainable Commute Calculations:**
   - ARAI emission factors and CO₂ savings calculations.
   - Personal particulate inhalation exposure reduction factor.
6. **Gemini GenAI & Fallback:**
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
- Node.js (v18+ or v20+)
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
GEMINI_MODEL=gemini-1.5-flash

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
| **Testing** | 22 comprehensive Vitest unit tests covering math, providers, caching, planning, and AI validation. |
| **Accessibility** | High-contrast CPCB category badges, keyboard navigability, screen-reader semantic elements, dual English and Hindi support. |
| **Problem Statement Alignment** | Directly tackles Challenge 06: Low-emission daily routines, indoor air quality hacks, sustainable commute alternatives, and explainable GenAI decisions. |

---

## 📜 Regulatory & Health Disclaimer

VayuSathi AI is an environmental intelligence decision-support platform designed for risk reduction and everyday household planning. It does not provide clinical medical diagnosis or prescribe pharmaceutical treatments. Individuals with severe chronic pulmonary or cardiovascular conditions should follow the medical advice of their certified healthcare provider.

---

© 2026 VayuSathi AI • Built with pride for **PromptWars Virtual 2026 | Challenge 06**.
