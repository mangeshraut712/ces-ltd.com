import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

async function load() {
  vi.resetModules();
  return import('./openrouter');
}

describe('callOpenRouterChat', () => {
  beforeEach(() => {
    vi.stubEnv('OPENROUTER_API_KEY', 'sk-or-test');
    vi.stubEnv('OPENROUTER_FALLBACK_MODELS', '');
    vi.useFakeTimers();
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('does not retry a 400 whose body is not JSON, and reports its text', async () => {
    const fetchMock = vi.fn(async () => new Response('<html>Bad key format</html>', { status: 400 }));
    vi.stubGlobal('fetch', fetchMock);
    const { callOpenRouterChat } = await load();

    const pending = callOpenRouterChat({ messages: [{ role: 'user', content: 'hi' }] });
    await vi.runAllTimersAsync();
    const result = await pending;

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.ok).toBe(false);
    expect(result.ok === false && result.error).toContain('Bad key format');
  });

  it('reports the message of a JSON error body', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ error: { message: 'Invalid API key' } }, { status: 401 })));
    const { callOpenRouterChat } = await load();

    const result = await callOpenRouterChat({ messages: [{ role: 'user', content: 'hi' }] });
    expect(result.ok === false && result.error).toBe('Invalid API key');
  });

  it('caps a huge Retry-After so the request is retried within seconds', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ error: { message: 'slow down' } }, { status: 429, headers: { 'retry-after': '3600' } }))
      .mockResolvedValueOnce(Response.json({ choices: [{ message: { content: 'hello' } }] }));
    vi.stubGlobal('fetch', fetchMock);
    const { callOpenRouterChat } = await load();

    const pending = callOpenRouterChat({ messages: [{ role: 'user', content: 'hi' }] });
    await vi.advanceTimersByTimeAsync(5000);
    const result = await pending;

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result.ok).toBe(true);
  });
});
