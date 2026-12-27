import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useInnovationInsights } from './useInnovationInsights';

type Pending = { resolve: (body: unknown) => void; signal: AbortSignal };

// fetch stub whose responses are released by the test, honouring AbortSignal
// the way the browser does (rejecting with an AbortError).
function controllableFetch() {
  const pending: Pending[] = [];
  const fetchMock = vi.fn((_url: string, init?: RequestInit) => {
    const signal = init?.signal as AbortSignal;
    return new Promise<Response>((resolve, reject) => {
      signal.addEventListener('abort', () =>
        reject(new DOMException('The operation was aborted.', 'AbortError')),
      );
      pending.push({
        signal,
        resolve: (body) =>
          resolve(new Response(JSON.stringify(body), { status: 200 })),
      });
    });
  });
  vi.stubGlobal('fetch', fetchMock);
  return { fetchMock, pending };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useInnovationInsights', () => {
  it('keeps loading true while a newer request is in flight after the old one is aborted', async () => {
    const { fetchMock, pending } = controllableFetch();
    const { result, rerender } = renderHook(
      ({ region }) => useInnovationInsights('market-intel', { region }),
      { initialProps: { region: 'north' } },
    );

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(result.current.loading).toBe(true);

    // A context change supersedes the in-flight request.
    rerender({ region: 'south' });
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(pending[0].signal.aborted).toBe(true);

    // Let the aborted request's rejection and finally block settle.
    await act(async () => {
      await Promise.resolve();
    });
    expect(result.current.loading).toBe(true);

    await act(async () => {
      pending[1].resolve({ insights: ['south'] });
    });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toEqual({ insights: ['south'] });
    expect(result.current.error).toBeNull();
  });

  it('reports a non-OK response as an error and clears loading', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{}', { status: 502 })),
    );
    const { result } = renderHook(() => useInnovationInsights('market-intel', {}));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('Failed to fetch innovation insights (502)');
  });
});

describe('insight ownership', () => {
  it('hides the previous project while loading and after a failed change', async () => {
    const { pending } = controllableFetch();
    const { result, rerender } = renderHook(
      (projectName) => useInnovationInsights('project-showcase', { projectName }),
      { initialProps: 'Solar' },
    );
    await act(async () => pending[0].resolve({ summary: 'Solar only' }));
    expect(result.current.data?.summary).toBe('Solar only');
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 503 })));
    rerender('Battery');
    expect(result.current.data).toBeNull();
    await waitFor(() => expect(result.current.error).toContain('503'));
    expect(result.current.data).toBeNull();
  });

  it.each(['success', 'failure'])('ignores a superseded body read ending in %s', async (outcome) => {
    let finish!: () => void;
    const body = new Promise((resolve, reject) => {
      finish = () => outcome === 'success' ? resolve({ summary: 'Old' }) : reject(new Error('Old error'));
    });
    const json = vi.fn(() => body);
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce({ ok: true, json })
      .mockResolvedValueOnce(Response.json({ summary: 'Latest' })));
    const { result } = renderHook(() => useInnovationInsights('project-map'));
    await waitFor(() => expect(json).toHaveBeenCalledOnce());
    await act(async () => result.current.refresh());
    await act(async () => finish());
    expect(result.current.data?.summary).toBe('Latest');
    expect(result.current.error).toBeNull();
  });

  it('retains a summary on same-context refresh but never across modules', async () => {
    const { pending } = controllableFetch();
    const { result, rerender } = renderHook(
      (module: 'project-map' | 'project-showcase') => useInnovationInsights(module, { projectName: 'Solar' }),
      { initialProps: 'project-map' as 'project-map' | 'project-showcase' },
    );
    await act(async () => pending[0].resolve({ summary: 'Map only' }));
    act(() => { void result.current.refresh(); });
    expect(result.current.loading).toBe(true);
    expect(result.current.data?.summary).toBe('Map only');
    rerender('project-showcase');
    expect(result.current.data).toBeNull();
    expect(pending[1].signal.aborted).toBe(true);
    await act(async () => pending[2].resolve({ summary: 'Showcase only' }));
    expect(result.current.data?.summary).toBe('Showcase only');
  });

  it('cancels manual requests when the context changes with auto disabled', async () => {
    const { pending } = controllableFetch();
    const { result, rerender } = renderHook(
      (region) => useInnovationInsights('market-intel', { region }, { auto: false }),
      { initialProps: 'north' },
    );
    act(() => { void result.current.refresh(); });
    rerender('south');
    expect(pending[0].signal.aborted).toBe(true);
    expect(result.current.loading).toBe(false);
    expect(pending).toHaveLength(1);
  });
});

describe('automatic selection changes', () => {
  it('reports loading on the first render of each automatic selection', async () => {
    const { pending } = controllableFetch();
    const first = new Map<string, boolean>();
    const { rerender } = renderHook((region: string) => {
      const response = useInnovationInsights('market-intel', { region });
      if (!first.has(region)) first.set(region, response.loading);
    }, { initialProps: 'north' });
    await act(async () => pending[0].resolve({ summary: 'North' }));
    rerender('south');
    expect(first.get('south')).toBe(true);
    expect(first.get('north')).toBe(true);
  });

  it('keeps site guidance through sensor changes and failed updates, but clears it on a site change', async () => {
    const { pending } = controllableFetch();
    const { result, rerender } = renderHook(
      ({ site, warnings }) => useInnovationInsights('iot-dashboard', {
        region: 'East', site, warnings, sensors: warnings ? ['Humidity: warning'] : [],
      }),
      { initialProps: { site: 'A', warnings: 0 } },
    );
    await act(async () => pending[0].resolve({ summary: 'Site A' }));
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 503 })));
    rerender({ site: 'A', warnings: 1 });
    expect(result.current.data?.summary).toBe('Site A');
    await waitFor(() => expect(result.current.error).toContain('503'));
    expect(result.current.data?.summary).toBe('Site A');
    rerender({ site: 'B', warnings: 1 });
    expect(result.current.data).toBeNull();
  });
});
