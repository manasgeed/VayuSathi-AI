# Challenge 06 Problem Statement Alignment — VayuSathi AI

**Competition:** PromptWars Virtual 2026 | **Challenge:** 06 — Urban Air Quality Assistant

---

## Pillar Coverage Traceability Matrix

| Requirement / Pillar | Implementation in VayuSathi AI | Source Files |
| :--- | :--- | :--- |
| **Mandatory Live Outdoor AQI (Zero Hardcoded Pollution Data)** | Live **WAQI** physical station telemetry (`cache: 'no-store'`, US-EPA `iaqi` inversion + agency attribution) with automatic fallback to **Open-Meteo Copernicus CAMS Global** (~45 km grid forecast + 24-hr dispersion trajectory). Geocoding supports Indian cities, 6-digit PIN codes (`api.postalpincode.in`), and GPS. | `src/lib/providers/waqi.ts`, `open-meteo.ts`, `index.ts`, `src/lib/geocoding/index.ts` |
| **Indian CPCB Regulatory Scientific Integrity** | Computes Indian CPCB 2014 sub-indices across all 8 CPCB pollutants (including 24-hr Pb breakpoints distinct from the annual NAAQS limit) and strictly separates `Official CPCB NAQI (Regulatory)` from `Indicative CPCB Breakpoint Estimates` and `US EPA-scale AQI reported by WAQI` with clear timestamps and spatial disclaimers. | `src/lib/aqi/cpcb.ts`, `constants.ts`, `src/components/aqi/AqiHeroCard.tsx` |
| **Pillar 1: Low-Emission Daily Routines** | Diurnal Household Action Planner (`Morning`, `Afternoon`, `Evening`) dynamically calibrated to children (school/sports), elderly (morning walks), asthma sensitivity, and commute modes. Includes 3 one-click Judge Personas and custom onboarding. | `src/lib/planner/generator.ts`, `src/components/planner/DailyActionPlan.tsx`, `src/components/household/` |
| **Pillar 2: Indoor Air Quality Hacks** | ANSI/AHAM AC-1 Room CADR & 80% PM₂.₅ drawdown calculator, live outdoor-calibrated window ventilation timing, plant PM₂.₅ myth-buster (Cummings & Waring 2020), coil/agarbatti mass warning (Liu et al. 2003), tadka kitchen exhaust timing, and Corsi-Rosenthal DIY guide. | `src/lib/calculators/cadr.ts`, `src/components/indoor/IndoorAirHub.tsx` |
| **Pillar 3: Sustainable Alternatives & Community Impact** | ARAI India carbon & Goel/Apte exposure multiplier commute optimizer + **Neighborhood Action & RWA Collective Impact Hub** (colony pledges, CO₂/PM₂.₅ scaling, and bilingual live RWA WhatsApp bulletin generator). | `src/lib/calculators/commute.ts`, `community.ts`, `src/components/commute/`, `src/components/community/` |
| **GenAI Household Decision Assistant** | Official `@google/genai` SDK (`gemini-3.8-flash` + `gemini-3.5-flash-lite` 503 failover) with native `responseSchema` + Zod `aiResponseSchema`, strict anti-hallucination telemetry grounding, and deterministic offline fallback. | `src/lib/ai/gemini.ts`, `prompt.ts`, `fallback.ts`, `src/components/chat/GeminiChat.tsx` |
