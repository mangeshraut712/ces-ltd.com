'use client';

import { useContext } from 'react';

import { LanguageSelection } from '@/context/TranslationProvider';
import { changeLanguage, supportedLanguages } from '@/i18n/config';
import { getLanguageRequestGeneration, requestLanguage, syncLanguageTranslations } from '@/i18n/sync';
import { useAppTranslation } from '@/hooks/useAppTranslation';

export default function LanguageSwitcher() {
  const { i18n } = useAppTranslation();
  const { pending, setPending } = useContext(LanguageSelection);
  const currentLanguage = pending ?? i18n.language ?? 'en';

  async function handleLanguageChange(lang: string) {
    if (lang === currentLanguage) return;

    const generation = requestLanguage(lang);
    setPending(lang);
    try {
      if (lang !== 'en') await syncLanguageTranslations(lang);
      if (getLanguageRequestGeneration() === generation) await changeLanguage(lang);
    } finally {
      if (getLanguageRequestGeneration() === generation) setPending(null);
    }
  }

  return (
    <label className="inline-flex items-center gap-2 text-sm text-slate-600" aria-label="Language selector">
      <select
        className="rounded-md border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-700 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        value={currentLanguage}
        onChange={event => {
          void handleLanguageChange(event.target.value);
        }}
        aria-busy={pending !== null}
      >
        {supportedLanguages.map(language => (
          <option key={language.code} value={language.code}>
            {language.label}
          </option>
        ))}
      </select>
    </label>
  );
}
