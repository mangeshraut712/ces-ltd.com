import { withBasePath } from '@/lib/basePath';

import {
  getCachedTranslation,
  getCachedTranslationsForLang,
  hydrateCacheFromStorage,
  isCachedTranslationCurrent,
  setCachedTranslations,
} from './cache';
import { addLanguageResources, changeLanguage, getI18nInstance } from './config';
import { getRegisteredTranslationEntries } from './registry';

let requestedLanguage = 'en';
let requestGeneration = 0;

export function requestLanguage(lang: string) {
  requestedLanguage = lang;
  requestGeneration += 1;
  return requestGeneration;
}

export function getLanguageRequestGeneration() {
  return requestGeneration;
}

function isCurrentLanguageRequest(generation: number, lang: string) {
  return requestGeneration === generation && requestedLanguage === lang;
}

async function fetchPendingTranslations(
  lang: string,
  pending: Array<{ key: string; text: string }>,
) {
  const response = await fetch(withBasePath('/api/translate'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      targetLanguage: lang,
      entries: pending,
    }),
  });

  if (!response.ok) {
    console.warn('Translation request failed with status', response.status);
    return {};
  }

  const payload = (await response.json()) as { translations: Record<string, string> };
  const newTranslations = payload.translations ?? {};
  const accepted: Record<string, string> = {};
  const sources: Record<string, string> = {};

  pending.forEach(entry => {
    const translated = newTranslations[entry.key];
    if (typeof translated === 'string' && translated.length > 0) {
      accepted[entry.key] = translated;
      sources[entry.key] = entry.text;
    }
  });

  if (Object.keys(accepted).length > 0) {
    setCachedTranslations(lang, accepted, sources);
  }

  return accepted;
}

async function syncLanguageTranslationsNow(lang: string) {
  if (lang === 'en') {
    return;
  }

  hydrateCacheFromStorage(lang);

  const mergedTranslations: Record<string, string> = Object.fromEntries(
    getCachedTranslationsForLang(lang).entries(),
  );
  const pending = getRegisteredTranslationEntries().filter(
    entry => !isCachedTranslationCurrent(lang, entry.key, entry.text),
  );

  pending.forEach(entry => {
    const cached = getCachedTranslation(lang, entry.key);
    if (cached && mergedTranslations[entry.key] == null) {
      mergedTranslations[entry.key] = cached;
    }
  });

  if (pending.length > 0) {
    try {
      const accepted = await fetchPendingTranslations(lang, pending);
      if (requestedLanguage !== lang) {
        return;
      }
      Object.assign(mergedTranslations, accepted);
    } catch (error) {
      console.warn('Translation request failed', error);
    }
  }

  if (requestedLanguage !== lang) {
    return;
  }

  if (Object.keys(mergedTranslations).length > 0) {
    addLanguageResources(lang, mergedTranslations);
  }
}

export function syncLanguageTranslations(lang: string) {
  return syncLanguageTranslationsNow(lang);
}

export function scheduleRegisteredTranslationSync() {
  const lang = requestedLanguage;
  const generation = requestGeneration;
  if (lang === 'en') {
    return;
  }

  void syncLanguageTranslations(lang).then(() => {
    if (!isCurrentLanguageRequest(generation, lang)) {
      return undefined;
    }
    if ((getI18nInstance().language ?? 'en') === lang) {
      return changeLanguage(lang);
    }
    return undefined;
  });
}
