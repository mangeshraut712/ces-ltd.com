import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const callOpenRouterChat = vi.fn();
const hasOpenRouterKey = vi.fn();

vi.mock('@/lib/openrouter', () => ({
  hasOpenRouterKey: () => hasOpenRouterKey(),
  callOpenRouterChat: (...args: unknown[]) => callOpenRouterChat(...args),
}));

async function post(body: BodyInit, weatherKey = '') {
  vi.resetModules();
  vi.stubEnv('WEATHER_API_KEY', weatherKey);
  const { POST } = await import('./route');
  return POST(new NextRequest('http://localhost/api/personalize', { method: 'POST', body }));
}

const fetchMock = vi.fn();

beforeEach(() => {
  callOpenRouterChat.mockReset();
  hasOpenRouterKey.mockReset().mockResolvedValue(false);
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('POST /api/personalize', () => {
  it('rejects a malformed or non-object body with 400', async () => {
    expect((await post('{oops')).status).toBe(400);
    expect((await post('[1,2]')).status).toBe(400);
    expect((await post('null')).status).toBe(400);
  });

  it('falls back to built-in suggestions without OpenRouter or a weather key', async () => {
    const res = await post(JSON.stringify({ energyFocus: 'grid storage', userLocation: { city: 'Pune' } }));
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(json.source).toBe('fallback');
    expect(json.weather.description).toBe('clear sky');
    expect(json.suggestions.split('\n')).toHaveLength(3);
    expect(json.suggestions).toContain('grid storage initiatives for Pune');
    expect(json.summary).toBe('AI guidance cached for grid storage in Pune.');
  });

  it('queries weather by coordinates, including 0, and uses the reply', async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ current: { condition: { text: 'light rain' }, temp_c: 27, humidity: 80, feelslike_c: 30 } }))
    );

    const json = await (await post(JSON.stringify({ userLocation: { city: 'Accra', lat: 0, lon: -0.2 } }), 'real-key')).json();

    expect(String(fetchMock.mock.calls[0][0])).toContain('&q=0%2C-0.2');
    expect(json.weather).toMatchObject({ description: 'light rain', temperatureC: 27, humidity: 80, feelsLikeC: 30 });
  });

  it('skips demo weather keys and survives weather failures', async () => {
    await post(JSON.stringify({}), 'demo-key');
    expect(fetchMock).not.toHaveBeenCalled();

    fetchMock.mockRejectedValue(new Error('offline'));
    const json = await (await post(JSON.stringify({ userLocation: { city: 'Pune' } }), 'real-key')).json();
    expect(String(fetchMock.mock.calls[0][0])).toContain('&q=Pune');
    expect(json.weather.description).toBe('clear sky');
  });

  it('uses the OpenRouter JSON reply when it parses', async () => {
    hasOpenRouterKey.mockResolvedValue(true);
    callOpenRouterChat.mockResolvedValue({
      ok: true,
      message: JSON.stringify({ summary: ' Plan ', suggestions: [' a ', '', 'b'], persona_briefing: ' Brief ' }),
    });

    const json = await (await post(JSON.stringify({ energyFocus: 'solar' }))).json();

    expect(json).toMatchObject({ source: 'openrouter', summary: 'Plan', suggestions: 'a\nb', personaBriefing: 'Brief' });
    expect(callOpenRouterChat.mock.calls[0][0]).toMatchObject({ responseFormat: 'json_object', cacheTtlMs: 120000 });
  });

  it('falls back when OpenRouter fails or returns invalid JSON', async () => {
    hasOpenRouterKey.mockResolvedValue(true);
    callOpenRouterChat.mockResolvedValueOnce({ ok: false, error: 'down' }).mockResolvedValueOnce({ ok: true, message: 'not json' });

    expect((await (await post(JSON.stringify({}))).json()).source).toBe('fallback');
    expect((await (await post(JSON.stringify({}))).json()).source).toBe('fallback');
  });
});
