'use client';

import { FiArrowDown, FiArrowUpRight, FiPlus } from 'react-icons/fi';
import EnergyGrid from './EnergyGrid';
import { businessLines } from '@/lib/cesData';
import { useAppTranslation } from '@/hooks/useAppTranslation';

export const heroHighlights = [
  {
    icon: '📊',
    title: 'Expertise & Market Intelligence',
    description:
      'Cross-market ISO/RTO intelligence, regulatory monitoring, and advisory depth spanning wholesale, retail, and emerging technologies.',
  },
  {
    icon: '🖥️',
    title: 'Hosted Software Solutions',
    description:
      'Performance-guaranteed platforms such as CES | GOLD and CES | BLUE covering forecasting, billing, settlements, and analytics.',
  },
  {
    icon: '🛰️',
    title: 'Operational Reliability',
    description:
      '24/7 Market Operations Centers, CES | SecureNet communications, and continuum-of-operations runbooks for mission-critical assets.',
  },
  {
    icon: '⚙️',
    title: 'Innovation & Emerging Tech',
    description:
      'Acceleration of storage, EV, hydrogen, and smart-grid deployments with interconnection, dispatch, and monetization expertise.',
  },
  {
    icon: '🤝',
    title: 'Client Empowerment & Service',
    description:
      'Transparent engagements, knowledge transfer, and cost-optimization strategies that prioritize client goals and stakeholder alignment.',
  },
];

export default function HeroSection() {
  const { t } = useAppTranslation();
  const businessHighlights = businessLines.filter(line => line.adoptionRate).slice(0, 3);

  return (
    <>
      <section className="overflow-hidden bg-[radial-gradient(ellipse_at_78%_40%,#1165a1,#092f5b_46%,#061d3d_85%)] text-white">
        <div className="mx-auto grid max-w-7xl gap-5 px-5 pt-10 pb-6 sm:px-6 sm:py-14 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:px-8 lg:py-16">
          <div>
            <p className="flex items-center gap-3 text-[11px] font-bold tracking-[.19em] text-cyan-100 uppercase sm:text-xs">
              <span className="h-0.5 w-9 bg-amber-300" />
              {t('hero.tagline', 'ANALYZE. SIMPLIFY. IMPLEMENT.')}
            </p>
            <h1 className="mt-5 text-[clamp(2.1rem,4.25vw,3.9rem)] leading-[1.065] font-semibold tracking-[-.048em] text-balance">
              {t('hero.title', 'Customized Energy Solutions for a Transparent, Efficient Future')}
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-blue-100 sm:text-lg">
              {t('hero.description', 'Since 1998, CES Ltd. has partnered with market operators, retailers, and innovators to analyze complex energy landscapes, simplify decision-making, and implement scaled solutions across the globe.')}
            </p>
            <div className="mt-7 flex flex-wrap gap-3 text-sm font-semibold">
              <a href="#solutions" className="flex items-center gap-2 rounded-md bg-amber-300 px-4 py-3 text-blue-950 hover:bg-amber-200 sm:px-6">
                {t('hero.ctaPrimary', 'View Solutions')} <FiArrowDown aria-hidden />
              </a>
              <a href="#contact" className="flex items-center gap-2 rounded-md border border-white/50 px-4 py-3 hover:bg-white/10 sm:px-6">
                {t('hero.ctaSecondary', 'Talk to an Expert')} <FiArrowUpRight aria-hidden />
              </a>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[420px] lg:max-w-none"><EnergyGrid /></div>
        </div>
      </section>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-5 px-5 py-8 sm:grid-cols-3 lg:grid-cols-4 lg:px-8">
          <div className="sm:col-span-3 lg:col-span-1">
            <h2 className="text-xl font-semibold text-blue-950">{t('hero.business.title', 'Operational Impact')}</h2>
            <p className="mt-2 text-sm text-slate-600">
              {t('hero.business.subtitle', 'Measured adoption across demand, renewable, and market intelligence programs.')}
            </p>
          </div>
          {businessHighlights.map(item => (
            <div key={item.id} className="border-l-2 border-cyan-500 pl-5">
              <p className="text-sm font-semibold text-blue-950">{t(`hero.business.${item.id}.category`, item.category)}</p>
              <div className="my-1 flex items-baseline gap-2">
                <span className="text-3xl font-semibold tracking-tight text-sky-800">{item.adoptionRate}%</span>
                <span className="text-xs font-medium text-slate-600">{item.year} {item.forecast ? t('hero.business.forecast', 'forecast') : t('hero.business.metricLabel', 'Adoption')}</span>
              </div>
              <p className="text-sm text-slate-600">{t(`hero.business.${item.id}.description`, item.description)}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export function InnovationPillars() {
  const { t } = useAppTranslation();
  return (
    <section className="mt-16 grid gap-8 border-y border-slate-200 py-12 lg:grid-cols-[1fr_1.5fr]">
      <div>
        <h2 className="text-3xl font-bold text-slate-900">{t('hero.pillars.title', 'Innovation Pillars')}</h2>
        <p className="mt-3 leading-relaxed text-slate-600">{t('hero.pillars.description', 'CES delivers comprehensive energy solutions through market intelligence, regulatory expertise, and emerging technologies.')}</p>
        <div className="mt-6 flex flex-wrap gap-4 text-xs font-semibold tracking-widest text-sky-800 uppercase">
          {['Safety', 'Quality', 'Efficiency'].map(pillar => (
            <span key={pillar}>{t(`hero.utilityPillars.${pillar.toLowerCase()}`, pillar)}</span>
          ))}
        </div>
      </div>
      <div className="divide-y divide-slate-200">
        {heroHighlights.map((highlight,index) => (
          <details key={highlight.title} className="group py-4">
            <summary className="flex cursor-pointer items-center gap-4 font-semibold text-blue-950">
              <span className="text-sm font-normal text-sky-700">0{index+1}</span>
              {t(`hero.highlights.${index}.title`, highlight.title)}
              <FiPlus aria-hidden className="ml-auto shrink-0 group-open:rotate-45" />
            </summary>
            <p className="mt-2 pl-8 text-sm leading-relaxed text-slate-600">{t(`hero.highlights.${index}.description`, highlight.description)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
