'use client';

import { useState } from 'react';
import { FiActivity, FiCpu, FiDownload, FiGrid, FiShoppingBag, FiZap } from 'react-icons/fi';

import Link from 'next/link';

import { solutions as solutionCatalog } from '@/lib/cesData';
import { useAppTranslation } from '@/hooks/useAppTranslation';

const solutionTranslationKeys: Record<string, string> = {
  gold: 'generation',
  blue: 'retail',
  green: 'distributed',
  comets: 'emerging',
};

const solutionOutcomeMap: Record<string, string[]> = {
  gold: [
    'ISO registration + onboarding in under 30 days',
    'Automated telemetry, outage coordination, and settlement QA',
    'Hosted market operations staff augmentation when needed',
  ],
  blue: [
    'Integrated load forecasting, hedging, billing, and CRM workflows',
    'State-by-state compliance tracking and EDI automation',
    'Customer acquisition playbooks with embedded analytics',
  ],
  green: [
    'DER enrollment + telemetry packages purpose-built for aggregators',
    'Notifications, curtailment, and measurement & verification portal',
    'Performance dashboards for C&I portfolios and community programs',
  ],
  comets: [
    'Storage, EV, and microgrid models with stacked revenue forecasts',
    'Project finance-ready reporting with degradation and warranty insights',
    'Secure APIs to sync operational data with investor tools',
  ],
};

const solutionIcons = [FiZap, FiShoppingBag, FiGrid, FiCpu];

export default function SolutionsSection() {
  const { t } = useAppTranslation();
  const [primary, setPrimary] = useState(solutionCatalog[0].id);
  const [secondary, setSecondary] = useState('');

  const options = solutionCatalog.map(solution => {
    const key = solutionTranslationKeys[solution.id] ?? solution.id;
    return {
      ...solution,
      name: t(`solutions.card.${key}.name`, solution.name),
      target: t(`solutions.card.${key}.target`, solution.target),
      description: t(`solutions.card.${key}.description`, solution.description),
      title: t(`solutions.detail.${solution.id}.title`, solution.name),
      detail: t(`solutions.detail.${solution.id}.description`, solution.description),
      features: solution.features.map((feature, index) =>
        t(`solutions.detail.${solution.id}.features.${index}`, feature)),
      outcomes: solutionOutcomeMap[solution.id].map((item, index) =>
        t(`solutions.detail.${solution.id}.outcomes.${index}`, item)),
    };
  });
  const selected = [primary, secondary].flatMap(id => options.filter(option => option.id === id));
  const capabilities = t('solutions.keyCapabilities', 'Key capabilities');
  const outcomes = t('solutions.outcomes', 'Outcomes our teams deliver');
  const brief = selected.map(item => [
    item.title, item.target, item.detail, '', capabilities, ...item.features.map(text => '• ' + text),
    '', outcomes, ...item.outcomes.map(text => '• ' + text),
  ].join('\n')).join('\n\n');

  return (
    <section id="solutions" className="mt-16 text-slate-900">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {t('solutions.title', 'Explore Solutions')}
          </h2>
          <p className="mt-3 max-w-2xl text-slate-600">
            {t('solutions.description', 'Select a domain to see how CES transforms market operations, retail programs, emerging technologies, and distributed energy ecosystems.')}
          </p>
          <p className="mt-3 text-sm font-semibold text-sky-800">
            {t('solutions.subtitle', 'Localized delivery frameworks for the USA, Japan, and India.')}
          </p>
        </div>
        <a download="CES-solutions.txt" href={`data:text/plain;charset=utf-8,${encodeURIComponent('Customized Energy Solutions\n\n' + brief)}`}
          className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-sky-800 hover:border-sky-700">
          <FiDownload aria-hidden />{t('solutions.download', 'Download brief')}
        </a>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {options.map((option, index) => {
          const active = primary === option.id;
          const Icon = solutionIcons[index] ?? FiActivity;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              aria-controls="solution-details"
              onClick={() => {
                if (option.id === secondary) setSecondary(primary);
                setPrimary(option.id);
              }}
              className={`rounded-xl border p-4 text-left transition sm:p-6 ${
                active ? 'border-blue-950 bg-blue-950 text-white' : 'border-slate-200 bg-white hover:border-sky-600'
              }`}
            >
              <Icon aria-hidden className={`mb-4 size-6 ${active ? 'text-amber-300' : 'text-sky-700'}`} />
              <span className="block text-base leading-tight font-semibold sm:text-lg">{option.name}</span>
              <span className={`mt-2 block text-xs ${active ? 'text-blue-100' : 'text-slate-600'}`}>{option.target}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 rounded-xl border border-slate-200 bg-white">
        <label className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-5 text-sm font-semibold sm:px-7">
          {t('solutions.compare', 'Compare with')}
          <select value={secondary} onChange={event => setSecondary(event.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white p-2 text-slate-800 sm:w-auto">
            <option value="">{t('solutions.single', 'Single solution')}</option>
            {options.filter(item => item.id !== primary).map(item =>
              <option key={item.id} value={item.id}>{item.name}</option>
            )}
          </select>
        </label>
        <div id="solution-details" aria-live="polite" className={secondary ? 'grid divide-y divide-slate-200 md:grid-cols-2 md:divide-x md:divide-y-0' : ''}>
          {selected.map(item => (
            <article key={item.id} className="p-5 sm:p-7">
              <h3 className="text-xl font-semibold text-blue-950">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{item.detail}</p>
              <div className={`my-6 grid gap-5 ${secondary ? '' : 'md:grid-cols-2'}`}>
                {[{ title: capabilities, lines: item.features }, { title: outcomes, lines: item.outcomes }].map(group => (
                  <div key={group.title}>
                    <h4 className="text-xs font-semibold tracking-wider text-sky-800 uppercase">{group.title}</h4>
                    <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700 marker:text-cyan-600">
                      {group.lines.map(text => <li key={text}>{text}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
              <Link href={item.link} className="font-semibold text-sky-800 hover:underline">
                {t('solutions.exploreDetails', 'Explore solution details →')}
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
