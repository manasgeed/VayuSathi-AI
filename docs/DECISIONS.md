# Architecture Decision Records (ADRs) — VayuSathi AI

## ADR-001: Next.js 15 App Router & Zod-Validated Server Boundaries
- **Context:** Household decision guidance requires low-latency UI responsiveness without exposing external API keys (`GEMINI_API_KEY`, `WAQI_API_TOKEN`) or trusting client-submitted pollution figures.
- **Decision:** Keep all API orchestration inside Next.js App Router server routes (`/api/aqi`, `/api/geocode`, `/api/chat`) protected by `.strict()` Zod schemas, proxy-aware rate limiting, strict CSP headers, and `16 KB` chat request bounds.

## ADR-002: Strict Separation of Official CPCB NAQI, Indicative PM Estimates, and Provider Scales
- **Context:** Real-time feeds (WAQI US EPA-scale station indices and Copernicus CAMS Global ~45 km numerical forecasts) do not satisfy India's CPCB statutory requirement of continuous multi-pollutant monitoring (≥3 pollutants including PM2.5/PM10 across ≥16 hours).
- **Decision:** Keep `officialAqi` strictly `null` unless statutory criteria hold, present PM-only ground/model scores explicitly as indicative non-regulatory estimates alongside native provider indices, enforce 24-hour Pb averaging requirements, and display `Unmonitored` rather than synthetic zero defaults when gases/Pb are absent.

## ADR-003: Spatial Station Radius Guard for WAQI Lookups
- **Context:** Geo lookups near cities lacking an active local WAQI station can resolve to stations hundreds of kilometers away in another state.
- **Decision:** Validate great-circle Haversine distance (`<= 50 km` in `src/lib/providers/waqiUtils.ts`) between requested coordinates and `data.city.geo`, throwing cleanly so `ProviderCoordinator` falls back to Open-Meteo Copernicus CAMS Global at the requested coordinates.

## ADR-004: Deterministic Physics & Expose-Bounded Calculators
- **Context:** Room purifier sizing, commute emissions, and diurnal action advice must remain reproducible and immune to LLM arithmetic drift.
- **Decision:** Isolate ANSI/AHAM AC-1 CADR math (`src/lib/calculators/cadr.ts`), ARAI commute emissions (`commute.ts`), and diurnal scheduling (`src/lib/planner/`) into side-effect-free pure modules with UI/domain boundary clamping.

## ADR-005: Server-Grounded Gemini Assistant with Deterministic Offline Fallback
- **Context:** GenAI recommendations must cite verified telemetry even under upstream outages, missing keys, or prompt-injection attempts.
- **Decision:** `POST /api/chat` rejects client-submitted `aqData` (`HTTP 400`), strips injection patterns, fetches verified telemetry server-side, constrains `@google/genai` (`gemini-3.8-flash` / `gemini-3.5-flash-lite`) via JSON `responseSchema` + `aiResponseSchema`, and falls back deterministically (`src/lib/ai/fallback.ts`).

## ADR-006: Universal Modular Limits, Complexity Ceilings & Production CSP Lock
- **Context:** Large monolithic modules, unannotated files, relaxed JS flags, and deep branching degrade auditability and automated code quality checks.
- **Decision:** Keep every `.ts`/`.tsx` file across `src/` (both application and test suites) `<= 200` lines, restrict pure API/domain functions (`src/lib/`, `src/app/api/`) to `<= 60` non-blank lines, enforce cyclomatic complexity `<= 20` and `max-depth <= 4` in `.oxlintrc.json`, set `"allowJs": false` in `tsconfig.json`, and lock out `'unsafe-eval'` from production CSP while applying HSTS (`next.config.ts`).

## ADR-007: Telemetry-Pinned SHA-256 LRU Caching for Repeat Chat Queries
- **Context:** Repeated household chat questions over unchanged live AQI telemetry incur unnecessary Gemini calls and latency, whereas naive caching risks serving stale AQI readings after station refreshes.
- **Decision:** Introduce a bounded 64-entry SHA-256 cache (`src/lib/ai/chatCache.ts`, 3-min TTL) keyed on query text, household flags, and verified `observationTime`/`aqi`/`pm25`/`freshnessStatus`, alongside `GET /api/health` readiness reporting.
