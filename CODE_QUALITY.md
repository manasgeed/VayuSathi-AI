# Code Quality Manifest — VayuSathi AI

**Project:** VayuSathi AI (वायुसाथी) | **Challenge:** PromptWars Virtual 2026 — Challenge 06

---

## 1. Modular Layer Architecture

VayuSathi AI separates environmental calculations, external API normalization, AI prompt pipelines, and React UI components into strictly typed modules:

- `src/lib/aqi/` — Pure CPCB 2014 NAQI breakpoint engine (`cpcb.ts`, `constants.ts`, `types.ts`) with strict separation between regulatory `officialAqi` and non-regulatory `indicativeIndex`.
- `src/lib/providers/` — Decoupled `IAirQualityProvider` implementations (`waqi.ts`, `open-meteo.ts`, `index.ts`) normalizing unit conversions and provenance metadata.
- `src/lib/calculators/` — Side-effect-free household and community engines: ANSI/AHAM AC-1 CADR sizing (`cadr.ts`), ARAI/exposure commute comparison (`commute.ts`), and RWA neighborhood abatement (`community.ts`).
- `src/lib/planner/` — Rule-driven diurnal household action planner (`generator.ts`) calibrated to live AQI and family risk profiles.
- `src/lib/ai/` — Server-side `@google/genai` SDK client (`gemini.ts`), anti-hallucination prompt builder (`prompt.ts`), Zod `aiResponseSchema` (`types.ts`), and offline deterministic fallback (`fallback.ts`).
- `src/lib/security/` — Sliding-window IP rate limiter and control-character sanitizer (`rateLimit.ts`).
- `src/app/api/` — Zod-validated Next.js App Router API routes (`/api/aqi`, `/api/chat`, `/api/geocode`).
- `src/components/` — Accessible, modular React 19 UI components (`aqi/`, `planner/`, `indoor/`, `commute/`, `community/`, `chat/`, `household/`, `layout/`, `shared/`).

## 2. Static Analysis & Strict TypeScript

- **Oxlint (`.oxlintrc.json`):** Executed with `oxlint --deny-warnings` across all project source and test files (0 warnings, 0 errors).
- **TypeScript (`tsconfig.json`):** Compiled with `tsc --noEmit` under strict type checking.
- **Runtime Validation (`zod`):** All API route query parameters, JSON payloads, household schemas, and LLM structured outputs are validated at runtime using Zod schemas.
- **CI Automation (`.github/workflows/ci.yml`):** Automated pipeline executing `npm run lint`, `npm test`, and `npm run build` on push and pull requests.
