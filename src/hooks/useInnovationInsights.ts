'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { withBasePath } from '@/lib/basePath';
import type {
  InnovationInsightContext,
  InnovationInsightResponse,
  InnovationModuleId,
} from '@/types/innovation';

interface UseInnovationInsightsOptions {
  auto?: boolean;
}

interface UseInnovationInsightsResult {
  data: InnovationInsightResponse | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useInnovationInsights(
  module: InnovationModuleId,
  context: InnovationInsightContext = {},
  options: UseInnovationInsightsOptions = {},
): UseInnovationInsightsResult {
  const auto = options.auto ?? true;

  const abortRef = useRef<AbortController | null>(null);

  const serializedContext = useMemo(() => JSON.stringify(context ?? {}), [context]);
  const contextPayload = useMemo(() => {
    try {
      return JSON.parse(serializedContext) as InnovationInsightContext;
    } catch {
      return {};
    }
  }, [serializedContext]);

  // Sensor values change throughout a visit. Refresh from the full payload,
  // but retain the last site summary until the user switches sites.
  const selection = module === 'iot-dashboard' && typeof context.site === 'string'
    ? JSON.stringify([context.region, context.site])
    : serializedContext;
  const key = `${module}:${selection}`;
  const [result, setResult] = useState<Omit<UseInnovationInsightsResult, 'refresh'> & { key: string }>({
    key, data: null, loading: auto, error: null,
  });

  const fetchInsights = useCallback(async () => {
    if (abortRef.current) {
      abortRef.current.abort();
    }

    const controller = new AbortController();
    abortRef.current = controller;

    setResult(previous => ({
      key,
      data: previous.key === key ? previous.data : null,
      loading: true,
      error: null,
    }));

    try {
      const response = await fetch(withBasePath('/api/innovation'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ module, context: contextPayload }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch innovation insights (${response.status})`);
      }

      const payload = (await response.json()) as InnovationInsightResponse;
      // Body parsing can settle after a refresh or a selection change.
      if (controller.signal.aborted) return;
      setResult({
        key, data: payload, loading: false, error: payload.error || payload.parseError || null,
      });
    } catch (err) {
      if (controller.signal.aborted) return;
      const error = err instanceof Error ? err.message : 'Unable to load innovation insights';
      setResult(previous => ({ ...previous, loading: false, error }));
    }
  }, [contextPayload, key, module]);

  useEffect(() => {
    if (auto) {
      void fetchInsights();
    } else {
      setResult(previous => previous.loading ? { ...previous, loading: false } : previous);
    }
    return () => {
      abortRef.current?.abort();
    };
  }, [auto, fetchInsights]);

  const refresh = useCallback(async () => {
    await fetchInsights();
  }, [fetchInsights]);

  return {
    data: result.key === key ? result.data : null,
    loading: result.key === key ? result.loading : auto,
    error: result.key === key ? result.error : null,
    refresh,
  };
}
