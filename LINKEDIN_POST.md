# 🚀 VayuSathi AI — PromptWars Virtual 2026 Build-in-Public Post

*Copy and paste the text below for your mandatory LinkedIn submission post.*

---

**Excited to unveil VayuSathi AI (वायुसाथी) — an intelligent, household-first environmental decision platform engineered for Indian families navigating severe winter smog! 🌬️🇮🇳**

I built this project from scratch as part of **PromptWars Virtual 2026 | Challenge 06: Urban Air Quality Assistant**, organized by Hack2skill.

### ❓ The Problem
In North India and across major metros, winter air quality frequently surges past AQI 300 to 500+ (Severe). Yet most air quality apps function merely as digital thermometers—displaying alarming red numbers without practical, personalized household answers:
- Should my 8-year-old child play football outdoors today?
- When is it actually safe to open windows without flooding our home with toxic particulates?
- What mask protocol should I use on my 16 km motorcycle commute?
- Is my bedroom air purifier adequately sized for my room dimensions?
- Do indoor plants actually filter PM2.5, or is that an urban myth?

Two households in the same city with different routines, children, elderly seniors, or commute modes should NEVER receive the same generic advice.

### 💡 What VayuSathi AI Delivers
1. **100% Genuine Environmental Data & CPCB NAQI Separation:**
   - Ingests live telemetry from **WAQI ground station feeds** (`cache: 'no-store'`, US EPA-scale AQI & pollutant-specific indices + originating agency attribution) and **Copernicus CAMS Global atmospheric forecasts** (~45 km grid via Open-Meteo).
   - Computes CPCB NAQI breakpoints across PM2.5, PM10, NO₂, SO₂, CO, O₃, NH₃, and 24-hr Pb following CPCB 2014 breakpoints.
   - Strictly separates **Official CPCB NAQI** (only when statutory ≥3-pollutant, PM, and 16-hr criteria hold) from clearly labeled **Indicative CPCB Estimates** and **Provider Native AQI** — and keeps metrics explicitly unavailable (`null`, zero fake `0`/`50`/`Good` defaults) on sensor or provider outages.
   - Separates observation/forecast valid timestamps from server retrieval timestamps and surfaces freshness states (`fresh`, `delayed`, `stale`, `insufficient-measurements`).
2. **Personalized Diurnal Action Planner:**
   - Tailors Morning, Afternoon, and Evening guidance using CAMS hourly PM2.5 forecast steps when available — or clearly labels single-snapshot recommendations as general diurnal guidance.
   - Explains *Suggested Action*, *Physiological Justification*, *Environmental Trigger*, *Affected Household Members*, and *Environmental Limitations*.
3. **Indoor Air Quality & CADR Room Calculator:**
   - Implements the physics-based ANSI/AHAM AC-1 equation for room volume, required Clean Air Delivery Rate (CADR in m³/h & CFM), and modeled 80% PM2.5 drawdown time.
   - Cautious smart window ventilation guidance grounded in live AQI/freshness (never opens windows on unavailable or stale readings).
   - Evidence-based myth busting (explains why indoor houseplants do NOT filter PM2.5; distinguishes mosquito coil particulate mass emission from chemical carcinogenicity).
4. **Clean Commute & Impact Optimizer:**
   - Compares per-trip CO₂ emissions and modeled roadside exposure factors across cars, two-wheelers, carpools, CNG buses, and Metro using ARAI India passenger benchmarks.
5. **Grounded Google Gemini GenAI Assistant:**
   - Hardened `/api/chat` retrieves environmental telemetry server-side from validated coordinates (never trusts browser-submitted AQI numbers) with strict Zod schemas and prompt-injection defense.
   - Uses official `@google/genai` SDK (`gemini-3.8-flash` primary with `gemini-3.5-flash-lite` resilience), separated nullable provenance fields, and a deterministic offline fallback engine when API keys or networks are unavailable.
6. **Judge-Friendly Evaluator Suite:**
   - 1-Click test personas (Scenario A: School Children in Delhi, Scenario B: Elderly & Asthma in Lucknow, Scenario C: Solo Commuter in Mumbai), full English/Hindi (हिन्दी) toggle, and an illustrative browser-local RWA community simulation worksheet.

### 🛠️ Built with Google Antigravity & AI Development Journey
- **AI Tools Used:** Google Antigravity IDE powered by Google DeepMind Gemini models for architecture synthesis, test generation, and full-stack orchestration.
- **What GenAI Generated:** Initial component scaffolds, internationalization dictionaries, and structured contextual query responses.
- **What Was Manually Engineered & Hardened:**
  - Exact mathematical CPCB breakpoint interpolation formulas, strict Official vs Indicative NAQI separation, and missing-data unavailability states.
  - WAQI zero-caching compliance (`no-store`) alongside short-TTL CAMS Global forecast caching with immutable timestamps.
  - Physics-based CADR exponential decay equations and ARAI transport comparison benchmarks.
  - Hardened Next.js API security (strict schemas, payload bounds, proxy-safe rate limiting, zero secret exposure) and **87 automated tests across 11 Vitest suites** covering math, geocoding, security, providers, UI accessibility, and API routes.

Check out the live repository and demo below! 👇

🔗 **GitHub Repository:** [Insert your public repo URL]
🌐 **Live Application:** [Insert your Vercel deployment URL]
🎥 **Demo Walkthrough Video:** [Insert your Google Drive or YouTube link]

#PromptWars2026 #Hack2skill #GoogleAntigravity #GeminiAI #AirQuality #CPCB #CleanTech #NextJS #TypeScript #BuildInPublic
