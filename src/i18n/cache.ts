type CachedEntry = {
  source: string | null;
  value: string;
};

const cache = new Map<string, Map<string, CachedEntry>>();
const STORAGE_PREFIX = 'ces-translations:';

const isBrowser = typeof window !== 'undefined';

function languageCache(lang: string) {
  if (!cache.has(lang)) {
    cache.set(lang, new Map());
  }
  return cache.get(lang)!;
}

function persistLanguageCache(lang: string) {
  if (!isBrowser) {
    return;
  }

  try {
    const entries = cache.get(lang);
    if (!entries) {
      return;
    }

    const serialized = JSON.stringify(
      Object.fromEntries(
        Array.from(entries.entries()).map(([key, entry]) => [
          key,
          entry.source ? { source: entry.source, value: entry.value } : entry.value,
        ]),
      ),
    );
    localStorage.setItem(`${STORAGE_PREFIX}${lang}`, serialized);
  } catch (error) {
    console.warn('Failed to persist translation cache', error);
  }
}

function readStoredEntry(raw: unknown): CachedEntry | null {
  if (typeof raw === 'string') {
    return { source: null, value: raw };
  }

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }

  const candidate = raw as { source?: unknown; value?: unknown };
  if (typeof candidate.value !== 'string') {
    return null;
  }

  return {
    source: typeof candidate.source === 'string' ? candidate.source : null,
    value: candidate.value,
  };
}

export function getCachedTranslation(lang: string, key: string) {
  return cache.get(lang)?.get(key)?.value ?? null;
}

export function isCachedTranslationCurrent(lang: string, key: string, source: string) {
  const entry = cache.get(lang)?.get(key);
  return Boolean(entry && entry.source === source);
}

export function setCachedTranslation(lang: string, key: string, value: string, source?: string) {
  languageCache(lang).set(key, { source: source ?? null, value });
}

export function setCachedTranslations(
  lang: string,
  entries: Record<string, string>,
  sources?: Record<string, string>,
) {
  const stored = languageCache(lang);
  Object.entries(entries).forEach(([key, value]) => {
    if (typeof value !== 'string') {
      return;
    }
    stored.set(key, {
      source: sources?.[key] ?? stored.get(key)?.source ?? null,
      value,
    });
  });

  persistLanguageCache(lang);
}

export function getCachedTranslationsForLang(lang: string) {
  const values = new Map<string, string>();
  cache.get(lang)?.forEach((entry, key) => {
    values.set(key, entry.value);
  });
  return values;
}

export function hydrateCacheFromStorage(lang: string) {
  if (!isBrowser) {
    return;
  }
  try {
    const serialized = localStorage.getItem(`${STORAGE_PREFIX}${lang}`);
    if (!serialized) {
      return;
    }
    const parsed = JSON.parse(serialized) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return;
    }

    const stored = languageCache(lang);
    Object.entries(parsed).forEach(([key, raw]) => {
      // Keep a newer in-memory entry when persistence previously failed.
      if (stored.has(key)) {
        return;
      }
      const entry = readStoredEntry(raw);
      if (entry) {
        stored.set(key, entry);
      }
    });
  } catch (error) {
    console.warn('Failed to hydrate translation cache', error);
  }
}

export function clearLanguageCache(lang: string) {
  cache.delete(lang);
  if (isBrowser) {
    try {
      localStorage.removeItem(`${STORAGE_PREFIX}${lang}`);
    } catch (error) {
      console.warn('Failed to clear persisted translation cache', error);
    }
  }
}
