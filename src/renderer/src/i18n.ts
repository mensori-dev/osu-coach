import { useSyncExternalStore } from 'react';
import type { Language } from './types';
import { enCore } from './i18n/en-core';
import { enLive } from './i18n/en-live';
import { enPlays } from './i18n/en-plays';
import { enMaps } from './i18n/en-maps';
import { enPlan } from './i18n/en-plan';
import { enSettings } from './i18n/en-settings';

/**
 * Russian is the source language: every `t()` call receives the exact Russian
 * string that used to be in the JSX, and the English dictionary maps it.
 * A missing entry falls back to Russian, so a half-finished dictionary is
 * visible at once instead of showing made-up keys.
 */
const EN: Record<string, string> = {
  ...enCore,
  ...enLive,
  ...enPlays,
  ...enMaps,
  ...enPlan,
  ...enSettings,
};

type Vars = Record<string, string | number>;

let lang: Language = 'ru';
const listeners = new Set<() => void>();

export function getLang(): Language {
  return lang;
}

export function setLang(next: Language): void {
  if (next === lang) return;
  lang = next;
  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Translate a Russian source string. `{name}` placeholders are filled from vars. */
export function t(ru: string, vars?: Vars): string {
  const raw = lang === 'en' ? (EN[ru] ?? ru) : ru;
  if (!vars) return raw;
  return raw.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));
}

/** Same as `t`, but also re-renders the component when the language changes. */
export function useT(): typeof t {
  useSyncExternalStore(subscribe, getLang, getLang);
  return t;
}

export function useLang(): Language {
  useSyncExternalStore(subscribe, getLang, getLang);
  return lang;
}

/** RU for Russian systems, EN for everyone else, until the person picks. */
export function resolveLanguage(saved: Language, chosen: boolean): Language {
  if (chosen) return saved;
  return navigator.language.toLowerCase().startsWith('ru') ? 'ru' : 'en';
}

export function locale(): string {
  return lang === 'en' ? 'en-GB' : 'ru-RU';
}

/** English strings that were not translated yet, for the coverage check. */
export function missingEnglish(sources: string[]): string[] {
  return sources.filter((source) => !(source in EN));
}
