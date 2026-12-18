import { inject, InjectionToken, LOCALE_ID } from '@angular/core';
import { isLanguage, Language, SOURCE_LANGUAGE } from './site-addresses';

/** The language of a locale such as `pt-BR`, or Spanish for anything else. */
export function languageOf(locale: string | undefined): Language {
  const code = locale?.toLowerCase().split('-')[0];
  return isLanguage(code) ? code : SOURCE_LANGUAGE;
}

/** The language of this build. Each language is a site of its own, so it never changes at runtime. */
export const LANGUAGE = new InjectionToken<Language>('LANGUAGE', {
  providedIn: 'root',
  factory: () => languageOf(inject(LOCALE_ID)),
});

/** Saved by the language picker and read by public/language.js. Only a choice of the visitor goes here. */
export const CHOSEN_LANGUAGE_KEY = 'language';
