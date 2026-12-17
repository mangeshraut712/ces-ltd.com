import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const callOpenRouterChat = vi.fn();

vi.mock('@/lib/openrouter', () => ({
  hasOpenRouterKey: async () => true,
  callOpenRouterChat: (...args: unknown[]) => callOpenRouterChat(...args),
}));
vi.mock('@/lib/redisClient', () => ({
  hasRedis: () => false,
  redisGet: async () => null,
  redisSet: async () => undefined,
}));

async function translate(targetLanguage: string, entries: unknown) {
  const { POST } = await import('./route');
  const res = await POST(
    new NextRequest('http://localhost/api/translate', { method: 'POST', body: JSON.stringify({ targetLanguage, entries }) })
  );
  return { status: res.status, json: await res.json() };
}

function replyWith(map: Record<string, string>) {
  callOpenRouterChat.mockResolvedValueOnce({ ok: true, message: JSON.stringify({ translations: map }) });
}

const fetchMock = vi.fn();

beforeEach(() => {
  vi.resetModules();
  callOpenRouterChat.mockReset();
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('POST /api/translate', () => {
  it('rejects unsupported languages', async () => {
    expect((await translate('xx', [])).status).toBe(400);
  });

  it('passes English through and ignores malformed entries', async () => {
    const { json } = await translate('en', [{ key: 'a', text: 'Hello' }, { key: 1, text: 'x' }, { key: 'b', text: { nested: true } }, null]);
    expect(json.translations).toEqual({ a: 'Hello' });
    expect(callOpenRouterChat).not.toHaveBeenCalled();
  });

  it('does not crash on a non-string text for another language', async () => {
    const { status, json } = await translate('es', [{ key: 'b', text: { nested: true } }]);
    expect(status).toBe(200);
    expect(json.translations).toEqual({});
  });

  it('translates once per distinct text and reuses the result', async () => {
    replyWith({ a: 'Hola' });
    const first = await translate('es', [{ key: 'a', text: 'Hello' }, { key: 'b', text: 'Hello' }]);
    expect(first.json.translations).toEqual({ a: 'Hola', b: 'Hola' });

    const second = await translate('es', [{ key: 'c', text: 'Hello' }]);
    expect(second.json.translations).toEqual({ c: 'Hola' });
    expect(callOpenRouterChat).toHaveBeenCalledTimes(1);
  });

  it('translates a key again when its source text changes', async () => {
    replyWith({ hero: 'Hola' });
    await translate('es', [{ key: 'hero', text: 'Hello' }]);

    replyWith({ hero: 'Adiós' });
    const { json } = await translate('es', [{ key: 'hero', text: 'Goodbye' }]);

    expect(json.translations).toEqual({ hero: 'Adiós' });
    expect(callOpenRouterChat).toHaveBeenCalledTimes(2);
  });

  it('falls back to Google, then to the source text, when OpenRouter fails', async () => {
    callOpenRouterChat.mockResolvedValueOnce({ ok: false, error: 'down' });
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify([[['नमस्ते', 'Hello'], [' दुनिया', ' world']]])))
      .mockResolvedValueOnce(new Response('nope', { status: 500 }));

    const { json } = await translate('hi', [{ key: 'a', text: 'Hello world' }, { key: 'b', text: 'Thanks' }]);

    expect(json.translations).toEqual({ a: 'नमस्ते दुनिया', b: 'Thanks' });
  });
});
