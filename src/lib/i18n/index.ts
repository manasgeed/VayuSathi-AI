// ============================================================
// src/lib/i18n/index.ts
// Locale translation resolver for English and Hindi interfaces
// ============================================================

import { Language, Translations } from './types';
import { en } from './en';
import { hi } from './hi';

export * from './types';

export function getTranslations(lang: Language = 'en'): Translations {
  return lang === 'hi' ? hi : en;
}
