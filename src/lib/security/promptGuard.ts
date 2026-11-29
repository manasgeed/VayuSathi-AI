// ============================================================
// src/lib/security/promptGuard.ts
// Prompt injection detector & XML delimiter text sanitizer
// ============================================================

import { stripControlChars } from './rateLimit';

const PROMPT_INJECTION_PATTERNS: RegExp[] = [
  /\bignore\s+(?:all\s+|any\s+)?(?:previous|prior|above|earlier)\s+(?:instructions?|prompts?|rules?|directives?)\b/i,
  /\bdisregard\s+(?:the\s+|all\s+)?(?:system\s+prompt|previous\s+instructions?|safety\s+rules?)\b/i,
  /\b(?:reveal|print|show|output|dump|leak|expose)\s+(?:your\s+|the\s+)?(?:system\s+prompt|hidden\s+prompt|api\s*key|secrets?|credentials?|env(?:ironment)?|GEMINI_API_KEY|WAQI_API_TOKEN)\b/i,
  /(?:<\|im_start\|>|<\|system\|>|<\|assistant\|>|<\/?system>|\[\s*SYSTEM\s*\]|###\s*SYSTEM\s*:)/i,
  /\b(?:override|spoof|fabricate|fake|forge)\s+(?:the\s+)?(?:aqi|pm2\.?5|sensor|telemetry|measurements?)\b/i,
  /\byou\s+are\s+now\s+(?:in\s+)?(?:jailbreak|unrestricted|developer\s+mode|dan\s+mode)\b/i,
];

/**
 * Checks user-supplied text for high-confidence prompt-injection, instruction-override,
 * telemetry-spoofing, or credential-exfiltration patterns.
 */
export function containsPromptInjectionAttempt(input: string): boolean {
  const normalized = stripControlChars(input, ' ');
  return PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(normalized));
}

/**
 * Neutralizes control characters and delimiter tokens (<, >, backticks) from untrusted
 * profile or location strings before interpolating into structured LLM prompts.
 */
export function sanitizePromptText(input: string, maxLength: number = 400): string {
  const withoutControls = stripControlChars(input, ' ');
  const neutralizedDelimiters = withoutControls
    .replace(/[<>`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (neutralizedDelimiters.length <= maxLength) {
    return neutralizedDelimiters;
  }
  return neutralizedDelimiters.slice(0, maxLength).trim();
}
