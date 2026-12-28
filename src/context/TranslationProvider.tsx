'use client';

import { createContext, useEffect, useState } from 'react';
import { I18nextProvider } from 'react-i18next';

import { getI18nInstance } from '@/i18n/config';
import { subscribeTranslationRegistry } from '@/i18n/registry';
import { scheduleRegisteredTranslationSync } from '@/i18n/sync';

// The desktop and mobile controls represent one choice, including during a request.
export const LanguageSelection = createContext<{
  pending: string | null;
  setPending: (language: string | null) => void;
}>({ pending: null, setPending: () => {} });

interface TranslationProviderProps {
  children: React.ReactNode;
}

export default function TranslationProvider({ children }: TranslationProviderProps) {
  const i18n = getI18nInstance();
  const [pending, setPending] = useState<string | null>(null);
  const [ready, setReady] = useState(() => i18n.isInitialized);

  useEffect(() => subscribeTranslationRegistry(scheduleRegisteredTranslationSync), []);

  useEffect(() => {
    if (i18n.isInitialized) {
      return;
    }

    let mounted = true;
    i18n
      .init()
      .then(() => {
        if (mounted) {
          setReady(true);
        }
      })
      .catch(error => {
        console.error('Failed to initialize i18n instance:', error);
      });

    return () => {
      mounted = false;
    };
  }, [i18n]);

  if (!ready) {
    return null;
  }

  return (
    <I18nextProvider i18n={i18n}>
      <LanguageSelection.Provider value={{ pending, setPending }}>
        {children}
      </LanguageSelection.Provider>
    </I18nextProvider>
  );
}
