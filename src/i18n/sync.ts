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
const languageSyncChains = new Map<string, { generation: number; promise: Promise<void> }>();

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

function isCurrentSync(generation: number, lang: string) {
  return isCurrentLanguageRequest(generation, lang);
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
    return { accepted: {}, sources: {} };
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

  return { accepted, sources };
}

async function syncLanguageTranslationsNow(lang: string, generation: number) {
  if (lang === 'en' || !isCurrentSync(generation, lang)) {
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
      const { accepted, sources } = await fetchPendingTranslations(lang, pending);
      if (!isCurrentSync(generation, lang)) {
        return;
      }
      if (Object.keys(accepted).length > 0) {
        setCachedTranslations(lang, accepted, sources);
      }
      Object.assign(mergedTranslations, accepted);
    } catch (error) {
      console.warn('Translation request failed', error);
    }
  }

  if (!isCurrentSync(generation, lang)) {
    return;
  }

  if (Object.keys(mergedTranslations).length > 0) {
    addLanguageResources(lang, mergedTranslations);
  }
}

export function syncLanguageTranslations(lang: string) {
  const generation = requestGeneration;
  const previous = languageSyncChains.get(lang);
  // A stale in-flight refresh must not block a later request for the same language.
  const waitFor =
    previous && previous.generation === generation ? previous.promise : Promise.resolve();
  const run = waitFor.then(() => syncLanguageTranslationsNow(lang, generation));
  languageSyncChains.set(lang, {
    generation,
    promise: run.catch(() => undefined),
  });
  return run;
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
