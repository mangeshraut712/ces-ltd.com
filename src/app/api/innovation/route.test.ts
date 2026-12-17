import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const callOpenRouterChat = vi.fn();
const hasOpenRouterKey = vi.fn();

vi.mock('@/lib/openrouter', () => ({
  hasOpenRouterKey: () => hasOpenRouterKey(),
  callOpenRouterChat: (...args: unknown[]) => callOpenRouterChat(...args),
}));

import { POST } from './route';

async function insight(body: BodyInit) {
  const res = await POST(new NextRequest('http://localhost/api/innovation', { method: 'POST', body }));
  return { status: res.status, json: await res.json() };
}

beforeEach(() => {
  callOpenRouterChat.mockReset();
  hasOpenRouterKey.mockReset().mockResolvedValue(true);
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

describe('POST /api/innovation', () => {
  it('returns 400 for a missing, unknown or inherited module name', async () => {
    for (const body of ['{oops', 'null', '{}', JSON.stringify({ module: 'weather' }), JSON.stringify({ module: 'constructor' }), JSON.stringify({ module: 'toString' })]) {
      expect((await insight(body)).status).toBe(400);
    }
    expect(callOpenRouterChat).not.toHaveBeenCalled();
  });

  it('serves the module fallback without an OpenRouter key', async () => {
    hasOpenRouterKey.mockResolvedValue(false);
    const { status, json } = await insight(JSON.stringify({ module: 'AI-Dashboard', context: { metric: 'peak load', location: 'Pune' } }));

    expect(status).toBe(200);
    expect(json).toMatchObject({ module: 'ai-dashboard', source: 'fallback', summary: 'Using cached analytics for peak load in Pune.' });
    expect(json.highlights.length).toBeGreaterThan(0);
  });

  it('uses the model reply and fills empty parts from the fallback', async () => {
    callOpenRouterChat.mockResolvedValue({
      ok: true,
      source: 'openrouter',
      message: JSON.stringify({ summary: ' Load is up ', highlights: [' ', ''], actions: [' Shift demand ', 7], metadata: { k: 1 } }),
    });

    const { json } = await insight(JSON.stringify({ module: 'ai-dashboard', context: 'not an object' }));

    expect(json.source).toBe('openrouter');
    expect(json.summary).toBe('Load is up');
    expect(json.actions).toEqual(['Shift demand', '7']);
    expect(json.metadata).toEqual({ k: 1 });
    expect(json.highlights.length).toBeGreaterThan(0);
    expect(json.highlights.every((h: string) => h.trim().length > 0)).toBe(true);
    expect(callOpenRouterChat.mock.calls[0][0]).toMatchObject({ cacheKey: JSON.stringify({ module: 'ai-dashboard', context: {} }) });
  });

  it('falls back with the error or parse failure noted', async () => {
    callOpenRouterChat.mockResolvedValueOnce({ ok: false, error: 'rate limited' }).mockResolvedValueOnce({ ok: true, source: 'openrouter', message: 'nope' });

    const failed = await insight(JSON.stringify({ module: 'ai-dashboard' }));
    expect(failed.json).toMatchObject({ source: 'fallback', error: 'rate limited' });

    const unparsable = await insight(JSON.stringify({ module: 'ai-dashboard' }));
    expect(unparsable.json).toMatchObject({ source: 'fallback', parseError: 'Failed to parse OpenRouter response' });
  });
});
