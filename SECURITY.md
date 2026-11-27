# Security Architecture & API Compliance — VayuSathi AI

**Project:** VayuSathi AI (वायुसाथी) | **Challenge:** PromptWars Virtual 2026 — Challenge 06

---

## 1. Zero Client-Side Secret Exposure
- `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL`, and `WAQI_API_TOKEN` are read exclusively in server-side Next.js API routes (`src/app/api/*`) and server modules (`src/lib/ai/gemini.ts`, `src/lib/providers/waqi.ts`).
- No `NEXT_PUBLIC_*` variable holds any secret key.
- `.env*` local secret files (`.env`, `.env.local`, `.env.*.local`) are excluded via `.gitignore`.
- Server route catch blocks emit only generic error classes/codes (never household profile payloads, user queries, or external API tokens).

## 2. HTTP Perimeter Hardening (`next.config.ts` & API Routes)
Every response applies defense-in-depth HTTP headers:
- `Content-Security-Policy`: Restricts `default-src 'self'`, `connect-src 'self'` (preventing unauthorized browser egress), `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`.
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(self)`

## 3. Server-Side AI Grounding, Validation & Prompt-Injection Defense
- **Zero Client AQI Trust (`POST /api/chat`):** Client requests send only `query`, strict Zod-validated `householdSchema` `profile`, and optional validated `location` coordinates. Client-submitted `aqData` or unexpected properties are rejected with `HTTP 400` (`.strict()` schema). The server retrieves environmental telemetry independently via `airQualityCoordinator.fetchAirQuality(...)` (or builds explicit `location-unavailable` / `provider-unavailable` states).
- **Strict Payload Bounds:** `POST /api/chat` enforces a `16 KB` (`16,384` byte) raw request ceiling (`HTTP 413`) and an `800`-character query cap.
- **Prompt Injection Defense (`src/lib/security/promptGuard.ts`):**
  - `containsPromptInjectionAttempt()` rejects high-confidence instruction-override, AQI-spoofing, and secret-exfiltration attempts with `HTTP 400`.
  - Control characters (`0x00–0x1F`, `0x7F`), `<`, `>`, and backticks are neutralized via `sanitizePromptText()`.
  - User questions are isolated inside `<untrusted_user_question>` tags with explicit system-prompt instructions prohibiting telemetry modification or key disclosure.
- **Structured AI Output Validation:** Gemini responses require native JSON `responseSchema` conformance, pass Zod `aiResponseSchema`, and have `groundedDataUsed` provenance anchored directly to server-verified telemetry.

## 4. Rate Limiting & Serverless Proxy Limitations (`src/lib/security/rateLimit.ts`)
- **Limits:** `POST /api/chat` (`20 requests / 60s` per client + `120 requests / 60s` per-instance safety ceiling), `GET /api/aqi` & `GET /api/geocode` (`60 requests / 60s` per client), returning `HTTP 429` with `Retry-After` and `X-RateLimit-*` headers.
- **Spoofing Mitigation:** `getClientIdentifier()` prioritizes edge/platform-set headers (`request.ip`, `x-vercel-forwarded-for`, `cf-connecting-ip`, `x-real-ip`) and selects the **rightmost** syntactically valid entry from `x-forwarded-for` so attacker-forged leftmost headers cannot rotate buckets.
- **Serverless Limitation Disclosure:** The built-in sliding-window `Map` (`MAX_BUCKETS = 2000`) runs per Node/serverless instance and resets on cold starts without cross-replica synchronization. Distributed production scale should replace the backing store with Redis / Vercel KV.

## 5. External Data Compliance
- **WAQI Zero-Caching Policy:** `src/lib/providers/waqi.ts` sets `fetch(..., { cache: 'no-store' })`, `ProviderCoordinator` bypasses in-memory caching for WAQI, and `GET /api/aqi` sets `Cache-Control: no-store, no-cache, must-revalidate, max-age=0` on ground-station responses to honor WAQI non-redistribution terms.
