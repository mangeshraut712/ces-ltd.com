'use client';

const registry = new Map<string, string>();
const listeners = new Set<() => void>();

export function registerTranslationKey(key: string, defaultValue: string) {
  if (!key || registry.get(key) === defaultValue) {
    return;
  }
  registry.set(key, defaultValue);
  listeners.forEach(listener => listener());
}

export function getRegisteredTranslationEntries() {
  return Array.from(registry.entries()).map(([key, text]) => ({ key, text }));
}

export function subscribeTranslationRegistry(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function clearTranslationRegistry() {
  registry.clear();
}
