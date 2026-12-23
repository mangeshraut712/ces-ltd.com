import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('translation cache with optional browser storage', () => {
  it('hydrates persisted translations for the requested language', async () => {
    const cache = await import('./cache');
    localStorage.setItem('ces-translations:fr', JSON.stringify({ greeting: 'Bonjour' }));
    cache.hydrateCacheFromStorage('fr');
    expect(cache.getCachedTranslation('fr', 'greeting')).toBe('Bonjour');
    expect(cache.getCachedTranslation('es', 'greeting')).toBeNull();
  });

  it('keeps the in-memory cache usable when reading browser storage is denied', async () => {
    const cache = await import('./cache');
    cache.setCachedTranslation('fr', 'greeting', 'Bonjour');
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage access denied', 'SecurityError');
    });
    expect(() => cache.hydrateCacheFromStorage('fr')).not.toThrow();
    cache.setCachedTranslation('fr', 'farewell', 'Au revoir');
    expect(cache.getCachedTranslation('fr', 'greeting')).toBe('Bonjour');
    expect(cache.getCachedTranslation('fr', 'farewell')).toBe('Au revoir');
  });

  it('handles denial from the localStorage property getter', async () => {
    const cache = await import('./cache');
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Storage access denied', 'SecurityError');
    });
    expect(() => cache.hydrateCacheFromStorage('fr')).not.toThrow();
    cache.setCachedTranslations('fr', { greeting: 'Bonjour' });
    expect(cache.getCachedTranslation('fr', 'greeting')).toBe('Bonjour');
  });

  it('clears memory even when removing persisted translations is denied', async () => {
    const cache = await import('./cache');
    cache.setCachedTranslations('fr', { greeting: 'Bonjour' });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new DOMException('Storage access denied', 'SecurityError');
    });
    expect(() => cache.clearLanguageCache('fr')).not.toThrow();
    expect(cache.getCachedTranslation('fr', 'greeting')).toBeNull();
  });

  it('clears only the requested language from memory and storage', async () => {
    const cache = await import('./cache');
    cache.setCachedTranslations('fr', { greeting: 'Bonjour' });
    cache.setCachedTranslations('es', { greeting: 'Hola' });
    cache.clearLanguageCache('fr');
    expect(cache.getCachedTranslation('fr', 'greeting')).toBeNull();
    expect(localStorage.getItem('ces-translations:fr')).toBeNull();
    expect(cache.getCachedTranslation('es', 'greeting')).toBe('Hola');
    expect(JSON.parse(localStorage.getItem('ces-translations:es')!)).toEqual({ greeting: 'Hola' });
  });

  it('still caches translations in memory when persisting fails', async () => {
    const cache = await import('./cache');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    cache.setCachedTranslations('fr', { greeting: 'Bonjour' });
    expect(cache.getCachedTranslation('fr', 'greeting')).toBe('Bonjour');
  });

  it('treats a cached translation as stale when the English source text changes', async () => {
    const cache = await import('./cache');
    cache.setCachedTranslations('fr', { greeting: 'Bonjour' }, { greeting: 'Hello' });
    expect(cache.isCachedTranslationCurrent('fr', 'greeting', 'Hello')).toBe(true);
    expect(cache.isCachedTranslationCurrent('fr', 'greeting', 'Goodbye')).toBe(false);
  });

  it('does not treat a legacy cache entry without source text as current', async () => {
    const cache = await import('./cache');
    localStorage.setItem('ces-translations:fr', JSON.stringify({ greeting: 'Bonjour' }));
    cache.hydrateCacheFromStorage('fr');
    expect(cache.getCachedTranslation('fr', 'greeting')).toBe('Bonjour');
    expect(cache.isCachedTranslationCurrent('fr', 'greeting', 'Hello')).toBe(false);
  });

  it('does not overwrite a newer in-memory translation with an older stored snapshot', async () => {
    const cache = await import('./cache');
    localStorage.setItem('ces-translations:fr', JSON.stringify({ greeting: 'Bonjour' }));
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    cache.setCachedTranslations('fr', { greeting: 'Au revoir' }, { greeting: 'Goodbye' });
    cache.hydrateCacheFromStorage('fr');
    expect(cache.getCachedTranslation('fr', 'greeting')).toBe('Au revoir');
    expect(cache.isCachedTranslationCurrent('fr', 'greeting', 'Goodbye')).toBe(true);
  });
});
