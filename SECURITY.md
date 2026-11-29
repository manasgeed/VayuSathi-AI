# Security Architecture & API Compliance — VayuSathi AI

**Project:** VayuSathi AI (वायुसाथी) | **Challenge:** PromptWars Virtual 2026 — Challenge 06

---

## 1. Zero Client-Side Secret Exposure
- `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL`, and `WAQI_API_TOKEN` are read exclusively in server-side Next.js API routes (`src/app/api/*`) and server modules (`src/lib/ai/gemini.ts`, `src/lib/providers/waqi.ts`).
- Zero `NEXT_PUBLIC_*` secret variables and `.env*` secrets are excluded via `.gitignore`.
- Server catch blocks emit only generic error classes/names (CWE-209 safe: never household payloads or API secrets).

## 2. Hardened HTTP Headers (`next.config.ts` & API Routes)
Every response applies defense-in-depth security headers:
- `Content-Security-Policy`: Strict `default-src 'self'`, `connect-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, locking out `'unsafe-eval'` in production builds (permitted only in non-production development overlays).
- `Strict-Transport-Security: max-age=63072000; includeSubDomains`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(self)`

## 3. Server-Side AI Grounding, Validation & Injection Defense (`src/lib/ai/chatRouteHelpers.ts`)
- **Zero Client AQI Trust (`POST /api/chat`):** Strict Zod `.strict()` schema rejects client-submitted `aqData` or unexpected keys (`HTTP 400`); telemetry is fetched independently on the server via `airQualityCoordinator`.
- **Payload & Input Bounds:** Enforces `16 KB` (`16,384` byte) request ceiling (`HTTP 413`) and `800`-character query cap.
- **Prompt Injection Defense (`src/lib/security/promptGuard.ts`):** Blocks instruction-override and credential-probing attempts (`HTTP 400`), strips control characters, and isolates untrusted input inside `<untrusted_user_question>`.
- **Schema-Enforced AI Output:** `@google/genai` native JSON `responseSchema` + Zod `aiResponseSchema` with `groundedDataUsed` pinned to server telemetry.

## 4. Rate Limiting & External Data Compliance (`src/lib/security/rateLimit.ts`)
- Proxy-safe sliding-window rate limits (`20/min` user + `120/min` instance safety cap on `/api/chat`; `60/min` on `/api/aqi` & `/api/geocode`) selecting trusted edge headers or rightmost `x-forwarded-for`.
- **WAQI Zero-Caching Policy:** Uses `fetch(..., { cache: 'no-store' })`, bypasses coordinator caching, enforces `50 km` station radius validation, and returns `Cache-Control: no-store`.
