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
1. **100% Genuine Real-Time CPCB NAQI Engine:**
   - Ingests live telemetry from Copernicus CAMS atmospheric models and physical CPCB ground sensors.
   - Computes official Indian Central Pollution Control Board (CPCB) NAQI sub-indices mathematically across PM2.5, PM10, NO₂, SO₂, CO, and O₃.
   - Strictly enforces CPCB compliance rules: if fewer than 3 pollutants or particulate matter are missing, official NAQI is suppressed and individual valid sub-indices are shown.
   - Zero fabricated numbers. Observation timestamps are strictly separated from retrieval timestamps.
2. **Personalized Diurnal Action Planner:**
   - Calibrates Morning (06:00–11:00), Afternoon (12:00–16:00), and Evening (17:00–21:00) action protocols.
   - Explains the exact *Action*, *Why it is recommended*, *Grounded environmental trigger*, *Affected members*, and *Environmental limitations*.
3. **Indoor Air Quality & CADR Room Calculator:**
   - Implements the physics-based ANSI/AHAM AC-1 formula for room volume, required Clean Air Delivery Rate (CADR in m³/h & CFM), and 80% PM2.5 clean down times.
   - Smart window opening guidance based on real-time outdoor AQI.
   - Evidence-based myth busting (explains why indoor houseplants do NOT remove PM2.5; distinguishes mosquito coil particulate mass output from chemical carcinogenicity).
4. **Clean Commute & Impact Optimizer:**
   - Compares personal vehicles vs Metro/Bus using ARAI India emission factors.
   - Quantifies personal particulate inhalation reduction (85%+ drop when switching from two-wheelers to the Metro).
5. **Grounded Google Gemini GenAI Assistant:**
   - Injects normalized, verified environmental telemetry into Google Gemini (`gemini-2.0-flash` / `gemini-1.5-flash`).
   - Uses structured Zod validation to ensure zero hallucinated AQI numbers.
   - Features a high-precision deterministic offline fallback engine if offline.
6. **Judge-Friendly Evaluator Suite:**
   - 1-Click test personas (Scenario A: School Children in Delhi, Scenario B: Elderly & Asthma in Lucknow, Scenario C: Solo Commuter in Mumbai).
   - Full English and Hindi (हिन्दी) dual-language toggle.

### 🛠️ Built with Google Antigravity & AI Development Journey
- **AI Tools Used:** Google Antigravity IDE powered by Google DeepMind Gemini models for architecture synthesis, test generation, and full-stack orchestration.
- **What GenAI Generated:** Initial component scaffolds, internationalization dictionaries, and structured contextual query responses.
- **What Was Manually Engineered & Hardened:**
  - Exact mathematical CPCB breakpoint interpolation formulas and compliance suppression rules.
  - In-memory caching with immutable observation timestamp preservation.
  - Physics-based CADR differential decay equations.
  - ARAI transport emission and personal particulate inhalation multipliers.
  - 31 comprehensive automated tests in Vitest ensuring 100% test passing rate across units, integrations, and server API routes.

Check out the live repository and demo below! 👇

🔗 **GitHub Repository:** [Insert your public repo URL]
🌐 **Live Application:** [Insert your Vercel deployment URL]
🎥 **Demo Walkthrough Video:** [Insert your Google Drive or YouTube link]

#PromptWars2026 #Hack2skill #GoogleAntigravity #GeminiAI #AirQuality #CPCB #CleanTech #NextJS #TypeScript #BuildInPublic
