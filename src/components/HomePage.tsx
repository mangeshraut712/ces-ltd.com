'use client';

import dynamic from 'next/dynamic';
import PrimaryNavigation from '@/components/layout/PrimaryNavigation';
import SiteFooter from '@/components/layout/SiteFooter';
import AboutSection from './sections/AboutSection';
import CareersSection from './sections/CareersSection';
import ContactSection from './sections/ContactSection';
import HeroSection, { InnovationPillars } from './sections/HeroSection';
import IndustriesSection from './sections/IndustriesSection';
import InnovationSection from './sections/InnovationSection';
import ExpertsSection from './sections/ExpertsSection';
import NewsSection from './sections/NewsSection';
import SolutionsSection from './sections/SolutionsSection';

const AIChatbot = dynamic(() => import('./AIChatbot'), { ssr: false });

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <PrimaryNavigation />
      <main className="flex-1">
        <HeroSection />
        <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
          <SolutionsSection />
          <InnovationPillars />
          <AboutSection />
          <IndustriesSection />
          <InnovationSection />
          <ExpertsSection />
          <NewsSection />
          <CareersSection />
          <ContactSection />
          <AIChatbot />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
