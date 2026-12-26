'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import ModuleErrorBoundary from '@/components/ModuleErrorBoundary';
import ModuleLoadingState from '@/components/ModuleLoadingState';

const AIDashboard = dynamic(() => import('@/components/AIDashboard'), {
  ssr: false,
  loading: () => <ModuleLoadingState />,
});
const IoTDashboard = dynamic(() => import('@/components/IoTDashboard'), {
  ssr: false,
  loading: () => <ModuleLoadingState />,
});
const GlobalProjectMap = dynamic(() => import('@/components/GlobalProjectMap'), {
  ssr: false,
  loading: () => <ModuleLoadingState />,
});
const ProjectShowcase = dynamic(() => import('@/components/ProjectShowcase'), {
  ssr: false,
  loading: () => <ModuleLoadingState />,
});
const SustainabilityCommandCenter = dynamic(() => import('@/components/SustainabilityCommandCenter'), {
  ssr: false,
  loading: () => <ModuleLoadingState />,
});
const MarketIntelligenceCockpit = dynamic(() => import('@/components/MarketIntelligenceCockpit'), {
  ssr: false,
  loading: () => <ModuleLoadingState />,
});
const Web3NFTMinter = dynamic(() => import('@/components/Web3NFTMinter'), {
  ssr: false,
  loading: () => <ModuleLoadingState />,
});
const VRPreview = dynamic(() => import('@/components/VRPreview'), {
  ssr: false,
  loading: () => <ModuleLoadingState />,
});
const AIPersonalization = dynamic(() => import('@/components/AIPersonalization'), {
  ssr: false,
  loading: () => <ModuleLoadingState />,
});

const innovationStories = [
  {
    title: 'AI-Driven Energy Optimization: How CES Transformed Grid Management',
    description: 'Discover how CES implemented machine learning algorithms to optimize energy distribution across multiple ISOs, resulting in 15% efficiency improvements.',
    category: 'Technology Innovation',
    date: 'November 2024',
    impact: '15% efficiency improvement',
    image: '/images/innovation/ai-optimization.jpg'
  },
  {
    title: 'Blockchain for Energy Trading: CES Pioneers Decentralized Markets',
    description: 'CES developed a blockchain-based platform for peer-to-peer energy trading, enabling microgrids to participate directly in wholesale markets.',
    category: 'Digital Transformation',
    date: 'October 2024',
    impact: 'New market participation model',
    image: '/images/innovation/blockchain-trading.jpg'
  },
  {
    title: 'Hydrogen Storage Breakthrough: CES Advances Clean Energy Storage',
    description: 'Our research team developed innovative hydrogen storage solutions that maintain 98% efficiency over extended periods.',
    category: 'Clean Energy',
    date: 'September 2024',
    impact: '98% storage efficiency',
    image: '/images/innovation/hydrogen-storage.jpg'
  },
  {
    title: 'IoT-Enabled Demand Response: Real-Time Energy Management',
    description: 'CES deployed an IoT network covering 50,000+ endpoints, enabling real-time demand response across multiple utility territories.',
    category: 'Smart Grid',
    date: 'August 2024',
    impact: '50,000+ connected devices',
    image: '/images/innovation/iot-demand.jpg'
  },
  {
    title: 'Predictive Analytics for Asset Management',
    description: 'Using advanced machine learning, CES predicts equipment failures 60 days in advance, reducing maintenance costs by 40%.',
    category: 'Predictive Maintenance',
    date: 'July 2024',
    impact: '40% cost reduction',
    image: '/images/innovation/predictive-analytics.jpg'
  },
  {
    title: 'Virtual Power Plants: CES Orchestrates Distributed Energy Resources',
    description: 'CES successfully aggregated 500MW of distributed solar, storage, and demand response assets into a single virtual power plant.',
    category: 'DER Integration',
    date: 'June 2024',
    impact: '500MW aggregated capacity',
    image: '/images/innovation/virtual-power-plant.jpg'
  }
];

const interactiveModules = [
  {
    id: 'ai-dashboard',
    title: '🤖 AI Dashboard',
    description: 'Predictive intelligence & analytics',
    component: AIDashboard,
    category: 'AI & Analytics'
  },
  {
    id: 'iot-dashboard',
    title: '📊 IoT Dashboard',
    description: 'Real-time sensor monitoring',
    component: IoTDashboard,
    category: 'IoT & Monitoring'
  },
  {
    id: 'project-map',
    title: '🗺️ Project Map',
    description: 'Global project visualization',
    component: GlobalProjectMap,
    category: 'Visualization'
  },
  {
    id: 'project-showcase',
    title: '🏗️ Project Showcase',
    description: 'Immersive 3D project tours',
    component: ProjectShowcase,
    category: '3D Experience'
  },
  {
    id: 'sustainability',
    title: '🌱 Sustainability Command',
    description: 'Carbon & ESG intelligence',
    component: SustainabilityCommandCenter,
    category: 'Sustainability'
  },
  {
    id: 'market-intelligence',
    title: '📈 Market Intelligence',
    description: 'ISO & PPA price radar',
    component: MarketIntelligenceCockpit,
    category: 'Markets'
  },
  {
    id: 'web3-nfts',
    title: '⛓️ Web3 NFTs',
    description: 'Blockchain certificates',
    component: Web3NFTMinter,
    category: 'Blockchain'
  },
  {
    id: 'ai-personalization',
    title: '🎯 AI Personalization',
    description: 'Smart recommendations',
    component: AIPersonalization,
    category: 'AI & Personalization'
  },
  {
    id: 'vr-preview',
    title: 'VR Preview',
    description: 'Virtual reality experience',
    component: VRPreview,
    category: 'VR Experience'
  }
];

export default function InnovationPage() {
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const moduleHeading = useRef<HTMLHeadingElement>(null);
  const moduleSection = useRef<HTMLElement>(null);

  useEffect(() => {
    if (activeModule) moduleHeading.current?.focus();
  }, [activeModule]);

  function launchModule(id: string) {
    if (id === activeModule) moduleHeading.current?.focus();
    else setActiveModule(id);
  }

  function closeModule() {
    const section = moduleSection.current;
    const card = section?.querySelector<HTMLElement>('[data-active-launcher]');
    (card ?? section?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]'))?.focus();
    setActiveModule(null);
  }

  const filteredModules = selectedCategory === 'All'
    ? interactiveModules
    : interactiveModules.filter(module => module.category === selectedCategory);

  const categories = ['All', ...Array.from(new Set(interactiveModules.map(m => m.category)))];

  const ActiveComponent = activeModule ? interactiveModules.find(m => m.id === activeModule)?.component : null;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="market-grid market-heading text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Innovation Showcase
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-purple-100 max-w-4xl mx-auto">
              Explore the interactive modules that power CES, from AI-driven forecasting to VR project previews and blockchain-secured certifications.
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm">
              <span className="bg-white/20 px-4 py-2 rounded-full">AI & Machine Learning</span>
              <span className="bg-white/20 px-4 py-2 rounded-full">Clean Energy</span>
              <span className="bg-white/20 px-4 py-2 rounded-full">Digital Transformation</span>
              <span className="bg-white/20 px-4 py-2 rounded-full">Smart Grid Technology</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Modules Section */}
      <section ref={moduleSection} className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">CES Interactive Innovation Modules</h2>
            <p className="text-lg text-slate-600 max-w-3xl mx-auto mb-8">
              Experience cutting-edge energy technology through our interactive dashboards, powered by OpenRouter AI models and advanced data visualizations.
            </p>

            {/* Category Filter */}
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {categories.map(category => (
                <motion.button
                  key={category}
                  aria-pressed={category === selectedCategory}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                    selectedCategory === category
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {category}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Module Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-12">
            {filteredModules.map((module, index) => (
              <motion.div
                key={module.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                role="button"
                tabIndex={0}
                data-testid={`launch-module-${module.id}`}
                data-active-launcher={activeModule === module.id ? true : undefined}
                onClick={() => launchModule(module.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    launchModule(module.id);
                  }
                }}
                className="bg-slate-50 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer border-2 border-transparent hover:border-blue-300"
              >
                <div className="h-32 market-grid flex items-center justify-center">
                  <div className="text-white text-center">
                    <div className="text-2xl mb-2">{module.title}</div>
                    <p className="text-sm opacity-90">{module.description}</p>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                      {module.category}
                    </span>
                    <span className="text-xs text-slate-500">Interactive</span>
                  </div>
                  <span className="block w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-semibold text-center hover:bg-blue-700 transition-colors">
                    Launch Module →
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Active Module Display */}
          <div inert={!activeModule}>
            <AnimatePresence>
              {activeModule && ActiveComponent && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="mb-12"
                >
                  <div className="bg-slate-100 rounded-lg p-6" data-testid="active-module">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 ref={moduleHeading} tabIndex={-1} className="text-2xl font-bold text-slate-900">
                          {interactiveModules.find(m => m.id === activeModule)?.title}
                        </h3>
                        <p className="text-slate-600">
                          {interactiveModules.find(m => m.id === activeModule)?.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        data-testid="close-module"
                        onClick={closeModule}
                        className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600 transition-colors"
                      >
                        Close Module
                      </button>
                    </div>
                    <ModuleErrorBoundary
                      key={activeModule}
                      moduleTitle={interactiveModules.find(m => m.id === activeModule)?.title}
                    >
                      <ActiveComponent />
                    </ModuleErrorBoundary>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Innovation Stories */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Innovation Stories</h2>
            <p className="text-lg text-slate-600 max-w-3xl mx-auto">
              From AI-driven optimization to blockchain-based trading platforms, explore the technologies shaping the future of energy.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {innovationStories.map((story, index) => (
              <article key={index} className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="h-48 market-grid flex items-center justify-center">
                  <div className="text-white text-center">
                    <svg className="w-16 h-16 mx-auto mb-2 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    <p className="text-sm font-medium">{story.category}</p>
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                      {story.category}
                    </span>
                    <span className="text-xs text-slate-500">{story.date}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-3 leading-tight">
                    {story.title}
                  </h3>
                  <p className="text-slate-600 text-sm mb-4 leading-relaxed">
                    {story.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-green-600 bg-green-100 px-3 py-1 rounded-full">
                      {story.impact}
                    </span>
                    <Link href="/#contact" className="text-blue-600 hover:text-blue-700 font-medium text-sm">Discuss this concept →</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Innovation Impact */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Innovation Impact</h2>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              CES innovations are transforming the energy industry, delivering measurable results for clients worldwide.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">$2.4B+</div>
              <p className="text-blue-100">Client savings through CES innovations</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">500MW+</div>
              <p className="text-blue-100">Aggregated distributed energy resources</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">98%</div>
              <p className="text-blue-100">Energy storage system efficiency</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">60 days</div>
              <p className="text-blue-100">Predictive maintenance lead time</p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Partner with CES Innovation</h2>
          <p className="text-lg text-slate-600 mb-8 max-w-2xl mx-auto">
            Ready to transform your energy operations with cutting-edge technology? Let's discuss how CES innovations can drive your success.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/#contact"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Start a Conversation
            </Link>
            <Link
              href="/news"
              className="border border-slate-300 text-slate-700 px-8 py-3 rounded-lg font-semibold hover:bg-slate-50 transition-colors"
            >
              View Latest News
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
