# Efficiency & Resource Management — VayuSathi AI

**Project:** VayuSathi AI (वायुसाथी) | **Challenge:** PromptWars Virtual 2026 — Challenge 06

---

## 1. Minimal Client JavaScript Footprint
- **Zero External Charting Bloat:** Eliminates heavy charting libraries (Recharts, Chart.js, D3) in favor of custom inline SVGs (`src/components/shared/Sparkline.tsx`) paired with `.sr-only` accessible text twins.
- **Production Bundle Sizes (`next build`):** Main route `/` compiles to `67.4 kB` route code (`170 kB` First Load JS including shared React/Next runtime), with lightweight dynamic API routes `/api/aqi`, `/api/chat`, and `/api/geocode` (`131 B` server route overhead each).
- **React Memoization & Custom Hook Separation:** Extracted `useAirQualityDashboard` cleanly from view rendering and applied `React.memo` (`memo`) across stateless UI cards (`Sparkline`, `HourlyTrendCard`, `CommunityHub`, `AqiHeroCard`, `HeroTelemetryColumn`, `PlannerActionCard`, `CadrBoundField`, `PurifierCadrControl`, `CadrResultsGrid`, `WindowVentilationCard`, `IaqHacksGrid`, `CommuteMetricsCards`, `CommuteModeIcon`, `ChatMessageCard`, `LocationResultItem`, `SidebarNav`).

## 2. Tiered Data Caching & Quota Protection
- **Open-Meteo CAMS Forecast Caching:** `ProviderCoordinator` caches open-access CAMS Global (~45 km) responses in an ephemeral 10-minute server-side Map keyed by rounded `~1 km` coordinates (`src/lib/providers/index.ts`), paired with `s-maxage=300` HTTP caching and `3600s` geocoding caching (`/api/geocode`).
- **WAQI Zero-Cache Compliance:** Physical ground station telemetry via WAQI explicitly disables Next.js Data Cache (`cache: 'no-store'`), bypasses in-memory caching, enforces a `50 km` station proximity check before accepting ground points, and sends `Cache-Control: no-store` to honor WAQI non-redistribution rules.
- **Gemini Latency & Resilience Guard (`src/lib/ai/gemini.ts`):** Uses `15s` request deadlines with automatic failover to `gemini-3.5-flash-lite` if the primary model returns transient `503`/`504` high-demand errors, backed by a zero-cost deterministic expert engine (`fallback.ts`).
