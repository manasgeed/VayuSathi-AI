# Efficiency & Resource Management — VayuSathi AI

**Project:** VayuSathi AI (वायुसाथी) | **Challenge:** PromptWars Virtual 2026 — Challenge 06

---

## 1. Minimal Client JavaScript Footprint
- **Zero External Charting Bloat:** Replaced heavy libraries (Recharts, Chart.js, D3) with lightweight custom inline SVGs (`src/components/shared/Sparkline.tsx`, ~60 lines) paired with `.sr-only` accessible text twins.
- **Production Bundle Sizes (`next build`):** Main route `/` compiles to `59 kB` route code (`162 kB` First Load JS including shared React/Next runtime), with dynamic API routes `/api/aqi`, `/api/chat`, and `/api/geocode` executing cleanly server-side.
- **React Memoization:** Presentation components (`Sparkline`, `HourlyTrendCard`, `CommunityHub`) use `React.memo` and `useMemo` for derived aggregations.

## 2. Tiered Data Caching & Quota Protection
- **Open-Meteo CAMS Forecast Caching:** `ProviderCoordinator` caches open-access CAMS Global (~45 km) responses in an ephemeral 10-minute server-side Map keyed by rounded `~1 km` coordinates (`src/lib/providers/index.ts`), plus `s-maxage=300` HTTP caching and `3600s` geocoding caching (`/api/geocode`).
- **WAQI Zero-Cache Compliance:** Physical ground station telemetry via WAQI explicitly disables Next.js Data Cache (`cache: 'no-store'`), bypasses in-memory caching, and sends `Cache-Control: no-store` to comply with WAQI non-redistribution rules.
- **Gemini Latency & Resilience Guard (`src/lib/ai/gemini.ts`):** Uses `15s` request deadlines (respecting Google's `>=10s` API deadline constraint) with automatic failover to `gemini-3.5-flash-lite` if the primary model returns transient `503`/`504` high-demand responses, backed by a zero-cost deterministic expert engine (`fallback.ts`).
