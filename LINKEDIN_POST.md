# VayuSathi AI — PromptWars Virtual 2026 Build-in-Public Story

An AQI number tells us what the air is like. People need help deciding what to do about it.

When smog gets bad in Indian cities, most apps just show a red number and stop there. That does not answer what a family needs to know at 7 AM: can my kid go to football practice, should windows stay closed, or is our purifier strong enough for the bedroom?

That pushed me to build **VayuSathi AI (Breathe Smarter. Live Better.)** for **PromptWars Virtual 2026 — Challenge 06: Urban Air Quality Assistant**.

Instead of just showing scores, the app turns local air data and household context into simple everyday guidance in English and Hindi:
- **Daily routines and commute:** morning, afternoon, and evening actions alongside ARAI commute CO2 and inhalation comparisons.
- **Indoor guidance:** an ANSI/AHAM AC-1 CADR room calculator with clean-down times, cautious window advice, and myth-busting (like why plants do not filter PM2.5).
- **Clear reasoning:** tailored advice for kids, elderly asthma care, and commuters across Indian cities and PINs, while honestly marking missing gases or 24-hour Lead (Pb) as `Unmonitored`.

Under the Next.js, React, TypeScript, and Tailwind app, I kept clear walls between data, math, and AI. Gemini (`@google/genai`) never invents live readings. When you ask a question, `/api/chat` ignores browser numbers, fetches verified server telemetry first, checks inputs with Zod, and uses offline rules if the API fails. Ground feeds come uncached from WAQI (US EPA-scale indices), paired with Open-Meteo Copernicus CAMS (~45 km grid) forecasts. Our CPCB-breakpoint PM score stays labeled indicative and non-regulatory, never official CPCB NAQI.

Every tool had a clear role: ChatGPT for early planning and prompt feedback, Google Antigravity for coding help and browser QA, Gemini API for contextual advice, Vitest and Oxlint for tests, and GitHub plus Vercel for CI and releases.

My prompts evolved as real bugs turned up—separating forecast models from sensors, blocking prompt injection, clamping CADR sliders, rejecting WAQI stations >50 km outside cities like Lucknow and Jaipur, and modularizing source files under 200 lines with strict zero-`any` TypeScript checks and `90/90` Vitest tests passing.

- **GitHub Repository:** https://github.com/manasgeed/VayuSathi-AI
- **Live Application:** https://vayu-sathi-ai.vercel.app/
- **Published LinkedIn Post:** https://www.linkedin.com/feed/update/urn:li:ugcPost:7532498892584611840

#PromptWars2026 #Hack2skill #BuildInPublic #GenAI #GoogleAntigravity #GeminiAPI #AirQuality #NextJS #TypeScript
