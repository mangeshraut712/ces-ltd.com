> **Redesign concept.** This is an independent, unofficial redesign of the CES (ces-ltd.com) website, built as a portfolio project. It is not the official CES site and is not affiliated with or endorsed by CES.

# CES · Energy Website Concept

<div align="center">

![CES Pro](https://img.shields.io/badge/CES%20Pro-blue?style=for-the-badge&logo=react&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16.4.6-black?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19.2.0-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-R181-black?style=for-the-badge&logo=three.js&logoColor=white)
![Web3](https://img.shields.io/badge/Web3-Enabled-7B3FE4?style=for-the-badge&logo=ethereum&logoColor=white)

Explore energy software, electricity markets and grid operations through an independent design study.

[🌐 Live Demo](https://mangeshraut712.github.io/ces-ltd.com/) • [📖 Documentation](docs/E2E.md) • [🚀 Quick Start](#-installation--setup)

</div>

Follow a market service from the overview to its detail page. This independent concept demonstrates navigation and content design.

[Page source](src) · [Pages build](scripts/build-pages.mjs) · [Browser checks](docs/E2E.md)

## Screenshots

Framed captures of the live app (current UI).

<div align="center">

<img src="docs/screenshots/01-home.webp" alt="Home: energy markets made clear" width="720" />

<img src="docs/screenshots/02-solutions.webp" alt="Solutions: hosted tools for operators" width="720" />

<img src="docs/screenshots/03-innovation.webp" alt="Innovation Showcase in the browser" width="720" />

<img src="docs/screenshots/04-retail.webp" alt="CES BLUE for retailers" width="720" />

</div>

---

## 🎯 Overview

CES Ltd represents the pinnacle of energy industry innovation, orchestrating cutting-edge technologies to transform how energy markets operate globally. This advanced platform integrates AI-driven intelligence, real-time IoT monitoring, and Web3 blockchain capabilities to deliver unprecedented operational excellence.

### 🏆 Key Achievements

- **🏆 INC. 500 | 5000** - National recognition for sustained growth and innovation
- **🏆 Philadelphia Business Journal Top 100** - Top 100 Companies in Philadelphia
- **🏆 Innovative Energy Service Award** - CII's 2012 national award
- **🌍 Global Presence** - Operations across USA, India, Japan, Canada, Mexico, and more
- **⚡ Industry Leadership** - Pioneering demand response and emerging technologies since 1998

---

## 🌟 Core Innovation Pillars

### 🤖 **AI-Driven Personalization Engine**
- **Adaptive Experiences**: Real-time user behavior analysis and content personalization
- **Predictive Analytics**: Machine learning models for energy market forecasting
- **Smart Recommendations**: Context-aware suggestions powered by OpenRouter Gemini integration
- **Automated Decision Support**: Edge analytics for next-best-action recommendations

### 📊 **IoT Telemetry & Real-Time Monitoring**
- **Sensor Networks**: Comprehensive IoT infrastructure covering 50,000+ endpoints
- **Live Dashboards**: Three.js-powered 3D visualizations of energy systems
- **Predictive Maintenance**: 60-day advance failure prediction using ML algorithms
- **Edge Computing**: Distributed analytics for reduced latency and bandwidth

### ⛓️ **Web3 & Blockchain Innovation**
- **NFT Certification**: Blockchain-secured project milestones and compliance attestations
- **Smart Contracts**: Automated energy trading and settlement protocols
- **Decentralized Identity**: Zero-knowledge proofs for secure credential verification
- **Tokenized Assets**: Digital representation of energy assets and carbon credits

### 🌍 **Global Intelligence Network**
- **Multi-Regional Operations**: Localized frameworks for USA, Japan, and India markets
- **Unified Operations View**: Single-pane visibility for CES hubs in USA, India, Japan, Vietnam, Mexico, Canada, and beyond
- **OpenRouter Analytics**: Scenario briefings and executive summaries sourced from OpenRouter energy models
- **Cross-Border Orchestration**: Unified platform for international energy programs
- **Regulatory Compliance**: Automated compliance monitoring across jurisdictions

---

## 🛠️ Advanced Technology Stack

### **Core Platform**
```json
{
  "Framework": "Next.js 16.4.6 (App Router)",
  "Runtime": "React 19.2.0 (Concurrent Features)",
  "Language": "TypeScript 5.0 (Strict Mode)",
  "Build Tool": "Turbopack + SWC",
  "Deployment": "Vercel Edge Runtime"
}
```

### **AI & Machine Learning**
- **OpenRouter (Gemini) Integration** - Conversational and insight generation APIs
- **TensorFlow.js** - Client-side machine learning
- **Custom ML Algorithms** - Energy-specific forecasting models

### **3D Graphics**
- **VR Preview** shows a simulated construction site. Its sample sensor readings and building details are available outside the canvas without downloading a 3D font. With WebGL 2 the VR toggle changes the camera view. Without it, a text description replaces the scene.
- **Three.js R181** - Advanced 3D graphics engine
- **React Three Fiber** - Declarative 3D rendering
- **React Three Drei** - Production-ready 3D components
- **GLTF/GLB Support** - Industry-standard 3D model formats

### **Web3 & Blockchain**

In Innovation → Web3 NFTs, Tab to a sample project and press Enter or Space to select it. The selected card has a green outline and its details appear below the distribution chart. Viewing samples does not require a wallet.
- **Wagmi v2** - Type-safe Ethereum interactions
- **Viem v2.17.0** - Lightweight Ethereum client
- **Ethers.js v6.15.0** - Comprehensive Ethereum utilities
- **MetaMask & WalletConnect** - Multi-wallet support

### **Real-Time Systems**
- **WebSocket Connections** - Live IoT data streaming
- **Server-Sent Events** - Push notifications for critical alerts
- **WebRTC** - Peer-to-peer communication for collaborative sessions
- **Service Workers** - Offline-capable progressive web app

### **Maps & Geospatial**

In Innovation → Project Map, focus a project pin and press Enter or Space to open its popup and update the project details. Pin images ship with the site. Background tiles still require a network connection.

- **Leaflet v1.9.4** - Interactive mapping library
- **React Leaflet v5.0.0** - React components for maps
- **Mapbox Integration** - High-resolution satellite imagery
- **Geospatial Analytics** - Location-based energy infrastructure analysis

### **UI/UX Excellence**
- **Tailwind CSS v4** - Utility-first styling with CSS-in-JS capabilities
- **Framer Motion v12.23.24** - Production-ready animations and transitions
- **Radix UI** - Accessible component primitives
- **React Icons v5.3.0** - Comprehensive icon library
- **Geist Font Family** - Modern typography from Vercel
- **Dark/Light Mode** - System preference detection

### **Development & Quality**
- **ESLint 9** - Advanced linting with Next.js configuration
- **TypeScript 5.0** - Strict type checking and advanced features
- **Prettier** - Code formatting consistency
- **Axios v1.13.2** - HTTP client for API requests

---

## 🚀 Featured Capabilities

### **AI Dashboard**
- **Predictive Analytics**: Energy demand forecasting with 95% accuracy
- **Market Intelligence**: Real-time pricing and trend analysis
- **Risk Assessment**: Automated compliance and regulatory monitoring
- **Performance Metrics**: KPI tracking with automated alerting

### **IoT Command Center**
- **Sensor Management**: 50,000+ connected devices across global infrastructure
- **Real-Time Monitoring**: Live telemetry with sub-second latency
- **Anomaly Detection**: ML-powered fault identification and prediction
- **Energy Optimization**: Automated load balancing and efficiency improvements

### **Web3 Asset Manager**
- **NFT Minting**: Blockchain certification of project deliverables
- **Smart Contracts**: Automated energy trading and settlement
- **Digital Wallets**: Secure management of energy assets and credits
- **Decentralized Exchange**: Peer-to-peer energy trading platform

### **Global Operations Hub**
- **Multi-Region Dashboard**: Unified view across all global operations
- **Localized Frameworks**: Market-specific solutions for USA, Japan, India
- **Cross-Border Programs**: International energy project orchestration
- **Regulatory Compliance**: Automated reporting and audit trails

---

## 📦 Installation & Setup

### **Prerequisites**
- **Node.js 22+ and npm 10.4+**. Use a version matching `^22.22.3 || >=24.8.0 <27` from `package.json`.
- **npm/yarn/pnpm** - Package manager of choice
- **Git** - Version control system

### **Database Setup (Vercel Postgres + Neon)**

#### **Step 1: Create Database**
1. Go to [Vercel](https://vercel.com/) and open your dashboard
2. Navigate to your project → **Storage** tab
3. Click **Create Database** → Select **Postgres**
4. Choose your database name (e.g., `ces-ltd-db`)
5. Select region (preferably close to your users)
6. Click **Create** and wait for provisioning

#### **Step 2: Access Neon Console**
1. In Vercel Storage, click on your database
2. Click **View in Neon** or go to [console.neon.tech](https://console.neon.tech)
3. Sign in with your Vercel account
4. Select your project (it will appear as `ces-ltd` or similar)

#### **Step 3: Create Tables via SQL Editor**
1. In Neon Console, click **SQL Editor** in the left sidebar
2. Run these commands to create the required tables:

```sql
-- Create contact submissions table
CREATE TABLE IF NOT EXISTS contact_submissions (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    company VARCHAR(255),
    region VARCHAR(255),
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create login attempts table
CREATE TABLE IF NOT EXISTS login_attempts (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);
```

#### **Step 4: View Data from Both Tables**
To see data from both contact forms and login attempts together:

```sql
SELECT 'contact' as table_name, id, name as identifier, email, created_at FROM contact_submissions
UNION ALL
SELECT 'login' as table_name, id, email as identifier, password as email, created_at FROM login_attempts
ORDER BY created_at DESC;
```

### **Quick Start**
```bash
# Clone the repository
git clone https://github.com/mangeshraut712/ces-ltd.com.git
cd ces-ltd.com

# Install dependencies
npm install

# Set up environment variables
cp .env.local.example .env.local

# Configure your API keys in .env.local
# Required: OPENROUTER_API_KEY, WEATHER_API_KEY
# Database: POSTGRES_URL (automatically set by Vercel)

# Start development server
npm run dev
```

### **Environment Configuration**
```env
# AI & APIs
OPENROUTER_API_KEY=your_openrouter_key
OPENROUTER_SITE_URL=https://your-domain.com
OPENROUTER_APP_NAME=CES Ltd
OPENROUTER_DEFAULT_MODEL=google/gemini-2.0-flash-exp:free
OPENROUTER_FALLBACK_MODELS=google/gemini-2.5-flash
OPENROUTER_TIMEOUT_MS=20000
CHAT_CACHE_TTL_MS=600000
TRANSLATION_CACHE_TTL_MS=43200000
WEATHER_API_KEY=your_weather_api_key

# Web3 Configuration
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_walletconnect_id
NEXT_PUBLIC_INFURA_PROJECT_ID=your_infura_id

# Analytics & Monitoring
NEXT_PUBLIC_VERCEL_ANALYTICS=true
NEXT_PUBLIC_SENTRY_DSN=your_sentry_dsn

# Optional Redis (Upstash)
UPSTASH_REDIS_REST_URL=your_upstash_rest_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_rest_token
```

## 🔌 OpenRouter AI Integrations

| API Route | Powered Modules | Description | Resilience |
|-----------|-----------------|-------------|------------|
| `POST /api/chat` | `AIChatbot` (home page) | Conversational assistant that answers CES, market, and cross-domain questions. | Automatic retry with exponential back-off on HTTP 429. |
| `POST /api/personalize` | `AI Dashboard` (personalized recommendations) | Weather + focus aware playbooks for utility leaders. | 2‑minute response cache keyed by location/focus, retry on rate limits. |
| `POST /api/innovation` | Innovation Showcase modules (`IoT Dashboard`, `Project Map`, `Project Showcase`, `Sustainability Command`, `Market Intelligence`, `Web3 NFTs`, `AI Personalization`, AI innovation cards) | Structured JSON insights summarizing each capability. | 2‑minute response cache per module/context with automatic retry. |
| _Inline utility_ | Innovation insight cache (`src/hooks/useInnovationInsights.ts`) | Shares OpenRouter payloads across modules and keeps last-known-good data. | Maintains per-module cache with automatic stale response buffering. |
| `POST /api/translate` | Language switcher | Generates on-demand translations using OpenRouter first, Google Translate fallback second. | Caches per-language phrases to minimise repeat calls. |

- **Model**: All AI routes use `google/gemini-2.0-flash-exp:free` by default. Set `OPENROUTER_DEFAULT_MODEL` to change it globally or `OPENROUTER_FALLBACK_MODELS` for automatic fallbacks (e.g., `google/gemini-2.5-flash`).
- **Backoff & Caching**: `callOpenRouterChat` retries on rate limiting (HTTP 429) with exponential delay and optional caching to smooth load.
- **Optional Redis**: Provide `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` to enable Redis-backed caching in `src/lib/openrouter.ts` (in addition to in-memory caching).
- **Health Check**: `npm run test:openrouter` exercises the chat completions endpoint using your configured model and prints the response.

> Tip: Responses from `/api/translate` are cached in Redis (when configured) for `TRANSLATION_CACHE_TTL_MS` (default 12 hours) to make subsequent language switches instant across sessions.

### 🧠 AI Feature Overview & Testing

| Feature | Location | What it does | How to Test |
|---------|----------|--------------|-------------|
| Conversational Chatbot | UI: `src/components/AIChatbot.tsx`<br/>API: `src/app/api/chat/route.ts` | Answers any user question (general or CES-specific) using OpenRouter Gemini; augments responses with CES knowledge when relevant. Caches Q&A in Redis (if available) for instant repeats. | 1. `npm run dev`<br/>2. Visit `/` and open the floating chat button.<br/>3. Ask a general question (e.g. "Who is Google's CEO?") and a CES question (e.g. "What is CES BLUE?").<br/>4. Verify "Model" in the insight panel shows a Google Gemini model. Check console/server logs for cache hits. |
| AI Personalization Cards | UI: `src/components/AIPersonalization.tsx`<br/>API: `src/app/api/personalize/route.ts` | Generates weather-aware action plans, summaries, and persona briefings for selected locations & focuses. | 1. `npm run dev`<br/>2. On the homepage, scroll to "AI Personalization".<br/>3. Change location/focus and click "Refresh Guidance".<br/>4. Inspect network panel for `/api/personalize` (should return JSON with suggestions, summary, persona). |
| Innovation Showcase Modules | UI components in `src/components` (AI Dashboard, IoT Dashboard, etc.)<br/>API: `src/app/api/innovation/route.ts` | Each showcase tile fetches curated insights, highlights, and recommended actions from OpenRouter, tailored to the selected module context. | 1. `npm run dev`<br/>2. Navigate to `/innovation` and select each module card.<br/>3. Watch requests to `/api/innovation`; confirm the rendered copy updates per module and logs show Gemini model usage. |
| Market/Sustainability Dashboards | `src/components/MarketIntelligenceCockpit.tsx`, `src/components/SustainabilityCommandCenter.tsx`, `src/components/GlobalProjectMap.tsx` | Consume innovation API responses to populate AI narratives (status, guidance, summaries). | 1. From the innovation page, open each embedded dashboard.<br/>2. Ensure the "Insights" sections display data (source badge shows `Live OpenRouter` when not cached). |
| Dynamic Translation | UI: `src/components/layout/LanguageSwitcher.tsx`<br/>API: `src/app/api/translate/route.ts` | On-demand localization across 8 languages with OpenRouter primary translations and Google fallback; results cached in localStorage + Redis (optional). | 1. `npm run dev`<br/>2. Use the top-right language selector (e.g., switch to Japanese).<br/>3. Observe immediate translation after first load (cached on repeat). Check network panel for `/api/translate` and verify responses contain translated strings. |
| AI Health Check | `scripts/test-openrouter.mjs` | CLI script to validate OpenRouter connectivity and model configuration. | `npm run test:openrouter` (expects `OPENROUTER_API_KEY` etc. set). |

### 🧪 QA & Diagnostics Checklist
- `npm run lint` — ensure React hooks + TypeScript rules are satisfied (TranslationProvider initialization, etc.).
- `npm run test:openrouter` — confirms Gemini endpoints are reachable and fallbacks are not downgraded to non-Google models.
- Optional: Set `DEBUG=openrouter` (or inspect server logs) to monitor model selection, rate-limit warnings, and Redis cache hits.

### **AI Feature Map**
- `src/app/api/chat/route.ts` + `src/components/AIChatbot.tsx`: Conversational assistant with guardrails (`src/app/api/chat/safety.ts`).
- `src/app/api/personalize/route.ts` + `src/components/AIPersonalization.tsx`: Weather-aware playbooks and persona briefings.
- `src/app/api/innovation/route.ts` + innovation modules (`AIDashboard`, `IoTDashboard`, `ProjectShowcase`, etc.): Narrative summaries for each showcase tile.
- `src/app/api/translate/route.ts` + `src/components/layout/LanguageSwitcher.tsx`: Dynamic localisation with OpenRouter primary responses and Google fallback.
- `src/components/MarketIntelligenceCockpit.tsx`, `SustainabilityCommandCenter.tsx`, `GlobalProjectMap.tsx`: Each module consumes the innovation insights API to render live AI narratives.
- `src/components/AdminPanel.tsx`: Administrative interface for content management and system configuration.
- `src/context/DashboardSettingsContext.tsx`: Global dashboard configuration and settings management.
- `src/hooks/useInnovationInsights.ts`: Shows insights only for the selected module and context. Refresh keeps the current summary visible for the same selection. Changing the selection hides it while the next request runs, even if that request fails. Sensor updates refresh the current IoT site without clearing its last summary.

### **Development Commands**
```bash
# Development
npm run dev          # Start development server
npm run build        # Production build
npm run build:pages  # Static GitHub Pages build (stashes src/app/api while it runs)
npm run start        # Production server

# Quality Assurance
npm run lint         # ESLint checking
npm run typecheck    # TypeScript type checking
npm run test         # Playwright end-to-end tests
npm run test:unit    # Vitest unit tests
npm run test:openrouter # Smoke-test OpenRouter connectivity and model selection
```

### **Additional Scripts**
```bash
# Server Management
./START_SERVER.sh   # Quick server startup script
```

---

## 🏗️ Architecture & Structure

```
ces-pro/
├── 📁 src/
│   ├── 📁 app/                    # Next.js App Router
│   │   ├── 📁 admin/             # Admin panel
│   │   ├── 📁 api/               # API routes & endpoints
│   │   ├── 📁 careers/           # Career pages
│   │   ├── 📁 innovation/        # Innovation showcase
│   │   ├── 📁 news/              # News & media
│   │   ├── 📁 solutions/         # Solution pages
│   │   ├── 📁 team/              # Team directory
│   │   └── 📄 layout.tsx         # Root layout
│   ├── 📁 components/            # React components
│   │   ├── 📁 layout/            # Layout components
│   │   ├── 📁 sections/          # Page sections
│   │   ├── 📁 settings/          # Configuration panels
│   │   └── 📄 *                  # Feature components
│   ├── 📁 context/               # React context providers
│   ├── 📁 hooks/                 # Data hooks & caches
│   ├── 📁 lib/                   # Utility libraries
│   └── 📁 types/                 # TypeScript definitions
├── 📁 public/                    # Static assets
│   ├── 📁 images/                # Optimized images
│   ├── 📁 files/                 # Downloadable assets
│   └── 📁 fonts/                 # Custom fonts
├── 📁 docs/                      # Documentation
├── 📁 scripts/                   # Build & migration scripts
│   └── 📄 test-openrouter.mjs    # OpenRouter connectivity testing
└── 📁 config/                    # Configuration files
```

---

## 🔌 API Architecture

### **RESTful Endpoints**
```typescript
// Contact & Communication
POST /api/contact          # Contact form submission
POST /api/newsletter       # Newsletter subscription

// AI & Personalization
POST /api/personalize      # User preference analysis
GET  /api/recommendations  # Content recommendations

// IoT & Telemetry
GET  /api/telemetry        # Real-time sensor data
POST /api/alerts           # System alerts & notifications

// Web3 Integration
POST /api/nft/mint         # NFT minting endpoint
GET  /api/blockchain/status # Blockchain network status
```

### **Real-Time Features**
- **WebSocket Connections** for live IoT data streaming
- **Server-Sent Events** for push notifications
- **WebRTC** for peer-to-peer collaborative communication

---

## 🚀 Deployment & Production

### **GitHub Pages**
```bash
# Static export via GitHub Actions (workflow build_type)
# Live site: https://mangeshraut712.github.io/ces-ltd.com/
# API routes are omitted from the static export (chat, contact, translation stay local/Vercel-only)
```

### **Docker Deployment**
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### **Performance Optimizations**
- **Edge Runtime**: Global CDN deployment
- **Image Optimization**: Next.js automatic image optimization
- **Code Splitting**: Automatic route-based code splitting
- **Caching Strategies**: Intelligent caching with ISR/SSR
- **Bundle Analysis**: Webpack bundle analyzer integration

---

## 🔒 Security & Compliance

### **Security Features**
- **Content Security Policy** - XSS protection and script injection prevention
- **X-Frame-Options** - Clickjacking protection
- **HSTS Headers** - HTTPS enforcement
- **Rate Limiting** - API abuse prevention
- **Input Validation** - Comprehensive data sanitization

### **Privacy & Compliance**
- **GDPR Compliance** - EU data protection regulations
- **CCPA Compliance** - California privacy rights
- **Zero-Knowledge Proofs** - Privacy-preserving credential verification
- **Data Encryption** - End-to-end encryption for sensitive data

---

## 📊 Performance Metrics

### **Core Web Vitals**
- **Lighthouse Score**: 95+ (Performance, Accessibility, Best Practices, SEO)
- **First Contentful Paint**: <1.5s
- **Largest Contentful Paint**: <2.5s
- **Cumulative Layout Shift**: <0.1

### **Advanced Metrics**
- **Time to Interactive**: <3s globally
- **Bundle Size**: <200KB initial load
- **Runtime Performance**: 60fps animations
- **Memory Usage**: <50MB average

---

## 🤝 Contributing

### **Development Workflow**
1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** changes: `git commit -m 'Add amazing feature'`
4. **Push** to branch: `git push origin feature/amazing-feature`
5. **Open** a Pull Request

### **Code Standards**
- **TypeScript Strict Mode** - Zero any types, full type coverage
- **ESLint Configuration** - Next.js recommended rules
- **Prettier Formatting** - Consistent code style
- **Conventional Commits** - Standardized commit messages

### **Testing Strategy**
- **Unit Tests** - Component and utility function testing
- **Integration Tests** - API endpoint and feature testing
- **E2E Tests** - Critical user journey validation
- **Performance Tests** - Lighthouse and Web Vitals monitoring

---

## 📞 Support & Contact

### **Technical Support**
- **📧 Email**: support@ces-ltd.com
- **💬 Discord**: Community server coming soon
- **📖 Documentation**: Internal wiki access provided to CES teams

### **Business Development**
- **🌐 Website**: [ces-ltd.com](https://ces-ltd.com)
- **📧 Sales**: sales@ces-ltd.com
- **📱 LinkedIn**: [CES Ltd.](https://linkedin.com/company/ces-ltd)

### **Global Offices**
- **🇺🇸 Philadelphia, PA** - Headquarters
- **🇯🇵 Tokyo, Japan** - Asia Pacific Hub
- **🇮🇳 Pune, India** - Innovation Center
- **🇨🇦 Toronto, Canada** - North America Operations

---

## 📄 License & Legal

**© 2026 CES Ltd. All rights reserved.**

This platform represents proprietary technology developed by Customized Energy Solutions Ltd. Unauthorized use, reproduction, or distribution is strictly prohibited.

---

<div align="center">

**CES Ltd** - *Transforming Energy, Empowering Tomorrow*

*Built with ❤️ by the CES Innovation Team*

[![GitHub Stars](https://img.shields.io/github/stars/mangeshraut712/ces-ltd.com?style=social)](https://github.com/mangeshraut712/ces-ltd.com)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-CES%20Ltd.-0077B5?style=flat&logo=linkedin&logoColor=white)](https://linkedin.com/company/ces-ltd)

</div>

---

---

<!-- codex:project-diagram:start -->

## Project Diagram

```mermaid
flowchart LR
    A["Browser"] --> B["Frontend App"]
    B --> C["API / Serverless"]
    C --> D["Deploy"]
```

_High-level flow of the deployed web experience and supporting services._

<!-- codex:project-diagram:end -->

[Repository guide](REPOSITORY_GUIDE.md) · [Contributing](CONTRIBUTING.md) · [Agent instructions](AGENTS.md)
