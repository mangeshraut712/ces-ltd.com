import { createElement } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DashboardSettingsProvider } from '@/context/DashboardSettingsContext';
import AIDashboard from './AIDashboard';

type Pending = {
  city: string;
  resolve: (body: unknown) => void;
  reject: (error: unknown) => void;
  signal?: AbortSignal;
};

function weatherFor(city: string, description: string, temperatureC: number) {
  return {
    suggestions: `1. Guidance for ${city}`,
    weather: {
      description,
      temperatureC,
      humidity: 40,
      feelsLikeC: temperatureC,
      lastUpdated: null,
    },
    summary: `Summary for ${city}`,
    personaBriefing: `Briefing for ${city}`,
    source: 'openrouter',
  };
}

function controllableFetch() {
  const pending: Pending[] = [];
  const fetchMock = vi.fn((_url: string, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body ?? '{}')) as { userLocation?: { city?: string } };
    const city = body.userLocation?.city ?? '';
    const signal = init?.signal as AbortSignal | undefined;
    return new Promise<Response>((resolve, reject) => {
      signal?.addEventListener('abort', () =>
        reject(new DOMException('The operation was aborted.', 'AbortError')),
      );
      pending.push({
        city,
        signal,
        resolve: payload => resolve(new Response(JSON.stringify(payload), { status: 200 })),
        reject,
      });
    });
  });
  vi.stubGlobal('fetch', fetchMock);
  return { fetchMock, pending };
}

function renderDashboard() {
  return render(createElement(DashboardSettingsProvider, null, createElement(AIDashboard)));
}

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('AIDashboard analysis races', () => {
  it('keeps the newest location result when an older analysis finishes later', async () => {
    const { fetchMock, pending } = controllableFetch();
    renderDashboard();

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1), { timeout: 4000 });
    expect(pending[0].city).toContain('Philadelphia');

    fireEvent.change(screen.getByLabelText('Key hubs & states'), { target: { value: 'boston-ma' } });

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2), { timeout: 4000 });
    expect(pending[1].city).toContain('Boston');

    await act(async () => {
      pending[1].resolve(weatherFor('Boston', 'boston snow', 1));
    });
    await waitFor(() => expect(screen.getByText('boston snow')).toBeTruthy());
    expect(screen.getByText('Summary for Boston')).toBeTruthy();

    await act(async () => {
      pending[0].resolve(weatherFor('Philadelphia', 'philadelphia sun', 30));
    });

    expect(screen.getByText('boston snow')).toBeTruthy();
    expect(screen.queryByText('philadelphia sun')).toBeNull();
    expect(screen.getByText('Summary for Boston')).toBeTruthy();
    expect(screen.queryByText('Summary for Philadelphia')).toBeNull();
    expect(screen.getAllByText('Boston, Massachusetts').length).toBeGreaterThan(0);
    expect((screen.getByLabelText('Key hubs & states') as HTMLSelectElement).value).toBe('boston-ma');
  }, 15000);

  it('does not replace a newer success with a late failure from the previous location', async () => {
    const { fetchMock, pending } = controllableFetch();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderDashboard();

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1), { timeout: 4000 });
    fireEvent.change(screen.getByLabelText('Key hubs & states'), { target: { value: 'boston-ma' } });
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2), { timeout: 4000 });

    await act(async () => {
      pending[1].resolve(weatherFor('Boston', 'boston snow', 1));
    });
    await waitFor(() => expect(screen.getByText('boston snow')).toBeTruthy());

    await act(async () => {
      pending[0].reject(new Error('network down'));
    });

    expect(screen.getByText('boston snow')).toBeTruthy();
    expect(screen.queryByText('Unable to reach personalization services. Displaying cached metrics.')).toBeNull();
    expect(screen.queryByText('AI analysis temporarily unavailable. Using cached predictions.')).toBeNull();
  }, 15000);

  it('keeps the analyzing state until the newest request finishes', async () => {
    const { fetchMock, pending } = controllableFetch();
    renderDashboard();

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1), { timeout: 4000 });

    fireEvent.change(screen.getByLabelText('Key hubs & states'), { target: { value: 'boston-ma' } });

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2), { timeout: 4000 });

    await act(async () => {
      pending[0].resolve(weatherFor('Philadelphia', 'philadelphia sun', 30));
    });

    expect(screen.getByText('AI Analyzing...')).toBeTruthy();
    expect(screen.queryByText('philadelphia sun')).toBeNull();

    await act(async () => {
      pending[1].resolve(weatherFor('Boston', 'boston snow', 1));
    });
    await waitFor(() => expect(screen.getByText('boston snow')).toBeTruthy());
    expect(screen.queryByText('AI Analyzing...')).toBeNull();
  }, 15000);
});
