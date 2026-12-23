'use client';

import { useEffect, useMemo, useState } from 'react';

import { changeLanguage, supportedLanguages } from '@/i18n/config';
import { getLanguageRequestGeneration, requestLanguage, syncLanguageTranslations } from '@/i18n/sync';
import { useAppTranslation } from '@/hooks/useAppTranslation';

export default function LanguageSwitcher() {
  const { i18n } = useAppTranslation();
  const [currentLanguage, setCurrentLanguage] = useState(() => i18n.language ?? 'en');
  const [loading, setLoading] = useState(false);

  const sortedLanguages = useMemo(() => supportedLanguages, []);

  useEffect(() => {
    setCurrentLanguage(i18n.language ?? 'en');
  }, [i18n.language]);

  async function handleLanguageChange(lang: string) {
    if (lang === currentLanguage) {
      return;
    }

    setLoading(true);

    try {
      const generation = requestLanguage(lang);
      if (lang === 'en') {
        await changeLanguage('en');
        setCurrentLanguage('en');
        return;
      }

      await syncLanguageTranslations(lang);
      if (getLanguageRequestGeneration() !== generation) {
        return;
      }
      await changeLanguage(lang);
      setCurrentLanguage(lang);
    } finally {
      setLoading(false);
    }
  }

  return (
    <label className="inline-flex items-center gap-2 text-sm text-slate-600" aria-label="Language selector">
      <select
        className="rounded-md border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-700 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:opacity-70"
        value={currentLanguage}
        onChange={event => {
          void handleLanguageChange(event.target.value);
        }}
        disabled={loading}
      >
        {sortedLanguages.map(language => (
          <option key={language.code} value={language.code}>
            {language.label}
          </option>
        ))}
      </select>
    </label>
  );
}
