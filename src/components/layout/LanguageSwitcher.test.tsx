import { createElement } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import TranslationProvider from '@/context/TranslationProvider';
import { clearLanguageCache, setCachedTranslation } from '@/i18n/cache';
import { changeLanguage, getI18nInstance } from '@/i18n/config';
import { clearTranslationRegistry, registerTranslationKey } from '@/i18n/registry';
import { requestLanguage, syncLanguageTranslations } from '@/i18n/sync';
import LanguageSwitcher from './LanguageSwitcher';

beforeEach(async () => {
  localStorage.clear();
  clearLanguageCache('fr');
  clearLanguageCache('es');
  clearTranslationRegistry();
  requestLanguage('en');
  await changeLanguage('en');
  getI18nInstance().removeResourceBundle('fr', 'translation');
  getI18nInstance().removeResourceBundle('es', 'translation');
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('retranslates a cached key after its English source text changes', async () => {
  localStorage.setItem('ces-translations:fr', JSON.stringify({ greeting: 'Bonjour' }));
  registerTranslationKey('greeting', 'Goodbye');
  const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () =>
    new Response(JSON.stringify({ translations: { greeting: 'Au revoir' } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }),
  );
  vi.stubGlobal('fetch', fetchMock);

  render(createElement(TranslationProvider, null, createElement(LanguageSwitcher)));
  const select = screen.getByRole('combobox') as HTMLSelectElement;
  fireEvent.change(select, { target: { value: 'fr' } });

  await waitFor(() => expect(getI18nInstance().language).toBe('fr'));
  expect(select.value).toBe('fr');
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const request = fetchMock.mock.calls[0]?.[1];
  expect(JSON.parse(String(request?.body))).toEqual({
    targetLanguage: 'fr',
    entries: [{ key: 'greeting', text: 'Goodbye' }],
  });
  expect(getI18nInstance().t('greeting')).toBe('Au revoir');
});

it('installs cached translations for keys that are not registered yet', async () => {
  localStorage.setItem(
    'ces-translations:fr',
    JSON.stringify({
      greeting: { source: 'Hello', value: 'Bonjour' },
      'chatbot.send': { source: 'Send', value: 'Envoyer' },
    }),
  );
  registerTranslationKey('greeting', 'Hello');
  const fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);

  render(createElement(TranslationProvider, null, createElement(LanguageSwitcher)));
  const select = screen.getByRole('combobox') as HTMLSelectElement;
  fireEvent.change(select, { target: { value: 'fr' } });

  await waitFor(() => expect(getI18nInstance().language).toBe('fr'));
  expect(select.value).toBe('fr');
  expect(fetchMock).not.toHaveBeenCalled();
  expect(getI18nInstance().t('greeting')).toBe('Bonjour');
  expect(getI18nInstance().t('chatbot.send')).toBe('Envoyer');
});

it('keeps a legacy cached translation when the refresh request fails', async () => {
  localStorage.setItem('ces-translations:fr', JSON.stringify({ greeting: 'Bonjour' }));
  registerTranslationKey('greeting', 'Hello');
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response('nope', { status: 503 }));
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'warn').mockImplementation(() => {});

  render(createElement(TranslationProvider, null, createElement(LanguageSwitcher)));
  const select = screen.getByRole('combobox') as HTMLSelectElement;
  fireEvent.change(select, { target: { value: 'fr' } });

  await waitFor(() => expect(getI18nInstance().language).toBe('fr'));
  expect(select.value).toBe('fr');
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(getI18nInstance().t('greeting')).toBe('Bonjour');
});

it('retranslates a late-registered key after its English source text changes', async () => {
  localStorage.setItem(
    'ces-translations:fr',
    JSON.stringify({
      greeting: { source: 'Hello', value: 'Bonjour' },
      'chatbot.send': { source: 'Send', value: 'Envoyer' },
    }),
  );
  registerTranslationKey('greeting', 'Hello');
  const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () =>
    new Response(JSON.stringify({ translations: { 'chatbot.send': 'Envoyer le message' } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }),
  );
  vi.stubGlobal('fetch', fetchMock);

  render(createElement(TranslationProvider, null, createElement(LanguageSwitcher)));
  const select = screen.getByRole('combobox') as HTMLSelectElement;
  fireEvent.change(select, { target: { value: 'fr' } });

  await waitFor(() => expect(getI18nInstance().language).toBe('fr'));
  expect(select.value).toBe('fr');
  expect(getI18nInstance().t('chatbot.send')).toBe('Envoyer');

  registerTranslationKey('chatbot.send', 'Send message');
  await waitFor(() => expect(getI18nInstance().t('chatbot.send')).toBe('Envoyer le message'));
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const request = fetchMock.mock.calls[0]?.[1];
  expect(JSON.parse(String(request?.body))).toEqual({
    targetLanguage: 'fr',
    entries: [{ key: 'chatbot.send', text: 'Send message' }],
  });
});

it('retranslates a key that registers while a language switch is still syncing', async () => {
  registerTranslationKey('greeting', 'Hello');
  let releaseFirst: ((value: Response) => void) | undefined;
  const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (_input, init) => {
    const body = JSON.parse(String(init?.body ?? '{}')) as { entries?: Array<{ key: string }> };
    if (body.entries?.some(entry => entry.key === 'greeting') && !releaseFirst) {
      return new Promise<Response>(resolve => {
        releaseFirst = resolve;
      });
    }
    return new Response(JSON.stringify({ translations: { 'chatbot.send': 'Envoyer' } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });
  vi.stubGlobal('fetch', fetchMock);

  render(createElement(TranslationProvider, null, createElement(LanguageSwitcher)));
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'fr' } });
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

  registerTranslationKey('chatbot.send', 'Send');
  releaseFirst?.(
    new Response(JSON.stringify({ translations: { greeting: 'Bonjour' } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }),
  );

  await waitFor(() => expect(getI18nInstance().language).toBe('fr'));
  await waitFor(() => expect(getI18nInstance().t('chatbot.send')).toBe('Envoyer'));
});

it('does not restore a previous language after a newer selection', async () => {
  registerTranslationKey('greeting', 'Hello');
  setCachedTranslation('fr', 'greeting', 'Bonjour', 'Hello');
  let releaseLate: ((value: Response) => void) | undefined;
  const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (_input, init) => {
    const body = JSON.parse(String(init?.body ?? '{}')) as {
      targetLanguage?: string;
      entries?: Array<{ key: string }>;
    };
    if (body.targetLanguage === 'fr' && body.entries?.some(entry => entry.key === 'chatbot.send')) {
      return new Promise<Response>(resolve => {
        releaseLate = resolve;
      });
    }
    return new Response(JSON.stringify({ translations: { greeting: 'Hola' } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });
  vi.stubGlobal('fetch', fetchMock);

  render(createElement(TranslationProvider, null, createElement(LanguageSwitcher)));
  const select = screen.getByRole('combobox') as HTMLSelectElement;
  fireEvent.change(select, { target: { value: 'fr' } });
  await waitFor(() => expect(getI18nInstance().language).toBe('fr'));
  expect(select.value).toBe('fr');

  registerTranslationKey('chatbot.send', 'Send');
  await waitFor(() => expect(releaseLate).toBeTypeOf('function'));

  fireEvent.change(select, { target: { value: 'es' } });
  await waitFor(() => expect(getI18nInstance().language).toBe('es'));

  releaseLate?.(
    new Response(JSON.stringify({ translations: { 'chatbot.send': 'Envoyer' } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }),
  );
  await waitFor(() => expect(getI18nInstance().language).toBe('es'));
  expect(select.value).toBe('es');
});

it('queues a late-registered retranslation behind the in-flight refresh', async () => {
  registerTranslationKey('greeting', 'Hello');
  const releases: Array<(value: Response) => void> = [];
  const fetchMock = vi.fn<typeof fetch>().mockImplementation(
    () =>
      new Promise<Response>(resolve => {
        releases.push(resolve);
      }),
  );
  vi.stubGlobal('fetch', fetchMock);

  render(createElement(TranslationProvider, null, createElement(LanguageSwitcher)));
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'fr' } });
  await waitFor(() => expect(releases).toHaveLength(1));

  registerTranslationKey('greeting', 'Hello there');
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(releases).toHaveLength(1);

  releases[0]?.(
    new Response(JSON.stringify({ translations: { greeting: 'Bonjour' } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }),
  );
  await waitFor(() => expect(releases).toHaveLength(2));

  releases[1]?.(
    new Response(JSON.stringify({ translations: { greeting: 'Bonjour a tous' } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }),
  );
  await waitFor(() => expect(getI18nInstance().t('greeting')).toBe('Bonjour a tous'));
  expect(getI18nInstance().language).toBe('fr');
});

it('does not let a stalled earlier refresh block returning to that language', async () => {
  registerTranslationKey('greeting', 'Hello');
  let releaseFirst: ((value: Response) => void) | undefined;
  const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () => {
    if (!releaseFirst) {
      return new Promise<Response>(resolve => {
        releaseFirst = resolve;
      });
    }
    return new Response(JSON.stringify({ translations: { greeting: 'Bonjour' } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });
  vi.stubGlobal('fetch', fetchMock);

  render(createElement(TranslationProvider, null, createElement(LanguageSwitcher)));
  const select = screen.getByRole('combobox') as HTMLSelectElement;
  fireEvent.change(select, { target: { value: 'fr' } });
  await waitFor(() => expect(releaseFirst).toBeTypeOf('function'));

  fireEvent.change(select, { target: { value: 'en' } });
  await waitFor(() => expect(getI18nInstance().language).toBe('en'));

  fireEvent.change(select, { target: { value: 'fr' } });
  await waitFor(() => expect(getI18nInstance().language).toBe('fr'));
  expect(select.value).toBe('fr');
  expect(select.disabled).toBe(false);
  expect(getI18nInstance().t('greeting')).toBe('Bonjour');

  releaseFirst?.(
    new Response(JSON.stringify({ translations: { greeting: 'Salut' } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }),
  );
  await waitFor(() => expect(getI18nInstance().language).toBe('fr'));
  expect(getI18nInstance().t('greeting')).toBe('Bonjour');
});

it('switches language using memory translations when persistent storage is blocked', async () => {
  registerTranslationKey('greeting', 'Hello');
  setCachedTranslation('fr', 'greeting', 'Bonjour', 'Hello');
  const fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new DOMException('Storage access denied', 'SecurityError');
  });

  render(createElement(TranslationProvider, null, createElement(LanguageSwitcher)));
  const select = screen.getByRole('combobox') as HTMLSelectElement;
  fireEvent.change(select, { target: { value: 'fr' } });

  await waitFor(() => expect(getI18nInstance().language).toBe('fr'));
  expect(select.value).toBe('fr');
  expect(select.disabled).toBe(false);
  expect(getI18nInstance().t('greeting')).toBe('Bonjour');
  expect(fetchMock).not.toHaveBeenCalled();
});

it('keeps both navigation selectors usable while the reader changes a pending choice', async () => {
  registerTranslationKey('greeting', 'Hello');
  const requests: Array<(response: Response) => void> = [];
  vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(resolve => requests.push(resolve))));
  render(createElement(TranslationProvider, null, createElement(LanguageSwitcher), createElement(LanguageSwitcher)));
  const [desktop, mobile] = screen.getAllByRole('combobox') as HTMLSelectElement[];
  desktop.focus();
  fireEvent.change(desktop, { target: { value: 'fr' } });
  await waitFor(() => expect(requests).toHaveLength(1));
  expect(desktop.disabled).toBe(false);
  expect(document.activeElement).toBe(desktop);
  expect(mobile.value).toBe('fr');
  expect(mobile.getAttribute('aria-busy')).toBe('true');

  mobile.focus();
  fireEvent.change(mobile, { target: { value: 'es' } });
  await waitFor(() => expect(requests).toHaveLength(2));
  await act(async () => {
    requests[0](Response.json({ translations: { greeting: 'Bonjour' } }));
  });
  expect(desktop.value).toBe('es');
  expect(desktop.getAttribute('aria-busy')).toBe('true');
  expect(getI18nInstance().language).toBe('en');
  requests[1](Response.json({ translations: { greeting: 'Hola' } }));
  await waitFor(() => expect(mobile.getAttribute('aria-busy')).toBe('false'));
  expect(getI18nInstance().t('greeting')).toBe('Hola');
  expect(document.activeElement).toBe(mobile);
});

it('skips queued translations after the reader switches languages', async () => {
  registerTranslationKey('heading', 'News');
  let release!: (response: Response) => void;
  const first = new Promise<Response>(resolve => { release = resolve; });
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response('{"translations":{}}'));
  fetchMock.mockReturnValueOnce(first);
  vi.stubGlobal('fetch', fetchMock);

  requestLanguage('fr');
  const active = syncLanguageTranslations('fr');
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
  const queued = syncLanguageTranslations('fr');
  requestLanguage('en');
  release(new Response('{"translations":{"heading":"Actualités"}}'));
  await Promise.all([active, queued]);

  expect(fetchMock).toHaveBeenCalledTimes(1);
});
