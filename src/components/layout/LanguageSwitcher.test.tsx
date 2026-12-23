import { createElement } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import TranslationProvider from '@/context/TranslationProvider';
import { clearLanguageCache, setCachedTranslation } from '@/i18n/cache';
import { changeLanguage, getI18nInstance } from '@/i18n/config';
import { clearTranslationRegistry, registerTranslationKey } from '@/i18n/registry';
import LanguageSwitcher from './LanguageSwitcher';

beforeEach(async () => {
  localStorage.clear();
  clearLanguageCache('fr');
  clearTranslationRegistry();
  await changeLanguage('en');
  getI18nInstance().removeResourceBundle('fr', 'translation');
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

  await waitFor(() => expect(select.value).toBe('fr'));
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

  await waitFor(() => expect(select.value).toBe('fr'));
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

  await waitFor(() => expect(select.value).toBe('fr'));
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

  await waitFor(() => expect(select.value).toBe('fr'));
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

  await waitFor(() => expect(select.value).toBe('fr'));
  expect(select.disabled).toBe(false);
  expect(getI18nInstance().t('greeting')).toBe('Bonjour');
  expect(fetchMock).not.toHaveBeenCalled();
});
