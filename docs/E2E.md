# Browser journeys

Official tester-army/e2e runner: e2e 0.26.1, @e2e-dev/web 0.17.2, Playwright 1.65.1. Requires Node 22.22.3+ on 22.x or Node 24.8+. Use the latest Node 22 release, `npm ci`, `npx playwright install chromium`, `npm run build`, then `npm run test:e2e`. `npm run test:e2e:desktop` selects desktop. The runner manages isolated production Next servers on free ports and stops them after the run. Telemetry is disabled. Tests do not require model keys.

Run `npm test -- e2e/directory-search.spec.ts` to check pasted whitespace, selected filters and announced result counts in News and Experts on the local development server.

## Flow manifest and boundaries

| Journey | Outcome |
| --- | --- |
| Contact outage/retry | Preserves fields; visible error; exactly one POST per click; successful retry clears fields |
| News category/search | Category reduces content; empty search renders empty state; clearing restores count; source link works structurally |
| Service catalog | Selecting service changes capabilities and opens the corresponding detail page |
| Navigation | Keyboard mobile menu; contact anchor; no horizontal overflow |
| Admin | Password visibility control; invalid demo credentials remain on login |
| Local backend | Invalid contact rejected without persistence; unsupported auth rejects requests and credential-history reads |
| PDFs | Both brochure links return HTTP 200 and PDF MIME type |
| Experts | Empty search and recovery; position filter reduces results |
| Chat | Service outage then successful keyboard retry, close restores launcher |
| Language | Translation outage leaves selector recoverable; English restored |
| IoT | Launch from direct innovation route; temperature unit and humidity controls; clean close |
| Projects | Region filtering and keyboard card selection; 3D-independent details |

Contact, chat, translation, and innovation services use explicit synthetic browser interception where needed. Only incomplete contact requests reach the real local backend. No leads, email, applications, external messages, wallet transactions, permissions, or uploads occur. Source links are checked locally without opening external destinations. Admin is an existing client-only demo, not production authentication. Authentication API no longer stores plaintext credentials.

Limits: no real model quality checks, no authenticated production backend, no physical XR or paid blockchain actions. Full suite uses Chromium at 1440x900 and 375x812. Visual inspection includes 375/1440 light and dark preferences; components largely retain their existing light design. Output is `.e2e/report.json` with failure artifacts. No model agents or framework feedback are used.

Engineering: GPT-6 / Codex added deterministic journeys and fixed observed contact, module-provider, inert-action, credential-storage, and canvas-fallback defects. Reasoning mode and token usage unavailable.

## Verified local run — 2026-10-03

`npm run lint` and production `npm run build` passed under Node 22.23.2.
Final runner report: `01a102fd-51d3-78fa-b396-0588d4208a18`: 15 journeys × desktop/mobile = **30 executed, 30 passed, 0 failed, 0 skipped, 0 flaky**. The expanded cases verify every solution contact CTA, career detail/application/share destinations and contact navigation, plus content and zero horizontal overflow across all 11 main public routes. Career application/share links are verified structurally without sending applications or messages.

Additional confirmed defects fixed: solution and innovation contact CTAs pointed at nonexistent `/contact`; careers contact pointed at a missing local anchor; job detail application and sharing buttons had no actions. They now expose actual contact and official career/share destinations.

Contact and career rendering screenshots were captured and inspected at 375px/1440px with both light and dark preferences (`docs/qa-visual/`). All eight had zero horizontal overflow. This prototype retains light surfaces with dark preference; it does not have a separate complete dark theme. Production servers and Playwright browsers started for verification were stopped.

Coverage limits: these 15 journeys cover public navigation, contact, content filters, downloads, safe admin rejection, chat/translation failures and retries, IoT settings, and project selection. They are not an exhaustive assertion of every chart, innovation refresh control, map marker, recommendation, simulated wallet, physical XR, or external destination. No real backend success submission, external model response, email, application, blockchain transaction, deployment, or feedback transmission was performed.

## Mobile menu regression checks

Run `npm test -- e2e/mobile-navigation.spec.ts` to check Escape, keyboard focus leaving the menu, browser Back and resizing across the desktop breakpoint. These Playwright tests run on the local development server.
