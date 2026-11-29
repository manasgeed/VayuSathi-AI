# Code Quality Manifest — VayuSathi AI

**Project:** VayuSathi AI (वायुसाथी) | **Challenge:** PromptWars Virtual 2026 — Challenge 06

---

## 1. Modular Layer Architecture (`<= 200` Lines Across Every Module & Test)

VayuSathi AI enforces clean separation of concerns across `109` modular `src/` files (`91` application modules + `18` test/fixture modules), with **zero files exceeding 200 lines**:

- `src/hooks/` — `useAirQualityDashboard.ts` and `useTelemetryFeed.ts` isolating `useSyncExternalStore` persistence, WCAG language syncing, and abort-safe async telemetry fetching.
- `src/lib/aqi/` — Pure Indian CPCB 2014 NAQI breakpoint engine (`cpcb.ts`, `breakpoints.ts`, `criteria.ts`, `availability.ts`, `constants.ts`, `types.ts`) keeping regulatory NAQI cleanly separated from indicative estimates.
- `src/lib/providers/` — `IAirQualityProvider` adapters (`waqi.ts`, `waqiMapper.ts`, `waqiUtils.ts`, `open-meteo.ts`, `openMeteoMapper.ts`, `openMeteoUtils.ts`, `index.ts`) handling `50 km` station radius validation, US-EPA inversions, and Copernicus CAMS (~45 km) fallback.
- `src/lib/geocoding/` — Indian city and 6-digit PIN lookup (`index.ts`, `presets.ts`, `types.ts`) returning explicit coordinate unavailability rather than synthetic guesses.
- `src/lib/calculators/` — Deterministic calculators: ANSI/AHAM AC-1 CADR sizing (`cadr.ts`), ARAI commute savings (`commute.ts`), and local RWA pledge simulations (`community.ts`, `communityPledges.ts`).
- `src/lib/planner/` — Modular diurnal scheduler (`generator.ts`, `windowState.ts`, `unavailablePlan.ts`, `morningAfternoonSlots.ts`, `afternoonSlots.ts`, `eveningSlots.ts`).
- `src/lib/ai/` — `@google/genai` gateway (`gemini.ts`), prompt isolation (`prompt.ts`), telemetry-pinned SHA-256 cache (`chatCache.ts`), request validation helpers (`chatRouteHelpers.ts`), Zod schemas (`types.ts`), and modular topic fallback (`fallback.ts`, `fallbackTopics.ts`).
- `src/app/api/` — Next.js App Router HTTP routes (`/api/health`, `/api/aqi`, `/api/geocode`, `/api/chat`).
- `src/components/` — Memoized React 19 UI views across `aqi/`, `planner/`, `indoor/`, `commute/`, `community/`, `chat/`, `household/`, `layout/`, and `shared/`.

## 2. Automated Linting, Compiler Strictness & CI Gates

- **TypeScript (`tsconfig.json`):** `strict`, `allowJs: false`, `noImplicitAny`, `strictNullChecks`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch` with **0 `any` usages**.
- **Oxlint (`.oxlintrc.json`):** Enforces `max-lines <= 200`, `complexity <= 20`, `max-depth <= 4`, `max-lines-per-function <= 60` on pure API/domain modules, `typescript/no-explicit-any`, `typescript/ban-ts-comment`, `eqeqeq`, and `react/rules-of-hooks` with `--deny-warnings`.
- **Pipeline Automation:** `.pre-commit-config.yaml`, `.editorconfig`, `docs/PLAN.md`, `docs/DECISIONS.md`, and `.github/workflows/ci.yml` verify `lint`, `test:coverage`, and `build` automatically.
