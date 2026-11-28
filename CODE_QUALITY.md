# Code Quality Manifest — VayuSathi AI

**Project:** VayuSathi AI (वायुसाथी) | **Challenge:** PromptWars Virtual 2026 — Challenge 06

---

## 1. Modular Layer Architecture (`<= 200` Lines per Non-Test Module)

VayuSathi AI strictly decouples environmental algorithms, external API adapters, React orchestration hooks, AI grounding logic, and accessible presentation components with **zero non-test source files exceeding 200 lines**:

- `src/hooks/` — `useAirQualityDashboard.ts` using SSR-safe `useSyncExternalStore` persistence and cancellation-safe async telemetry fetching.
- `src/lib/aqi/` — Pure CPCB 2014 NAQI breakpoint engine (`cpcb.ts`, `breakpoints.ts`, `criteria.ts`, `availability.ts`, `constants.ts`, `types.ts`) keeping regulatory `officialAqi` strictly separated from indicative estimates.
- `src/lib/providers/` — Decoupled `IAirQualityProvider` adapters (`waqi.ts`, `waqiUtils.ts`, `open-meteo.ts`, `openMeteoUtils.ts`, `index.ts`) normalizing US-EPA inversions, `50 km` WAQI station radius validation, and Copernicus CAMS (~45 km) fallbacks.
- `src/lib/geocoding/` — Strongly typed Indian city and 6-digit PIN lookup (`index.ts`, `presets.ts`, `types.ts`) with explicit unavailability handling.
- `src/lib/calculators/` — Pure physics/impact engines: ANSI/AHAM AC-1 CADR sizing (`cadr.ts`), ARAI commute exposure comparisons (`commute.ts`), and browser-local RWA modeling (`community.ts`).
- `src/lib/planner/` — Modular diurnal scheduler (`generator.ts`, `windowState.ts`, `unavailablePlan.ts`, `morningAfternoonSlots.ts`, `eveningSlots.ts`).
- `src/lib/ai/` — Server-side `@google/genai` SDK gateway (`gemini.ts`), prompt isolation (`prompt.ts`), Zod `aiResponseSchema` (`types.ts`), and deterministic fallback (`fallback.ts`).
- `src/lib/store/` — Typed household profile schema, curated personas, and `localStorage` external-store synchronization (`household.ts`, `schema.ts`, `personas.ts`).
- `src/lib/security/` — Proxy-safe IP rate limiting, `16 KB` body guards, and prompt-injection defense (`rateLimit.ts`, `promptGuard.ts`).
- `src/app/api/` — Zod-validated Next.js App Router API routes (`/api/aqi`, `/api/chat`, `/api/geocode`).
- `src/components/` — Memoized React 19 UI components (`aqi/`, `planner/`, `indoor/`, `commute/`, `community/`, `chat/`, `household/`, `layout/`, `shared/`), eliminating duplicated controls (`CadrBoundField.tsx`, `CommuteModeIcon.tsx`).

## 2. Static Analysis, Zero-`any` Discipline & Automation

- **TypeScript (`tsconfig.json`):** Compiles cleanly under `strict`, `noImplicitAny`, `strictNullChecks`, `noUnusedLocals`, `noUnusedParameters`, and `noFallthroughCasesInSwitch` with **0 explicit `any` types** across `src/`.
- **Oxlint (`.oxlintrc.json`):** Runs `oxlint --deny-warnings` with `react`, `typescript`, and `oxc` plugins (`react/rules-of-hooks: error`, `eqeqeq: error`, zero React Compiler purity/effect warnings) — `0` warnings and `0` errors across `93` files (`117` rules).
- **Pre-Commit & CI Automation (`.pre-commit-config.yaml`, `.github/workflows/ci.yml`, `docs/DECISIONS.md`):** Automated pipeline running `npm run lint`, `npm test`, and `npm run build` on push and pull requests.
