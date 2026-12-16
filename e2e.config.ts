import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';

const app = {
  url: 'http://127.0.0.1:0',
  command: {
    executable: 'node',
    args: ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '{port}'],
    env: { NODE_ENV: 'production' },
    startupTimeout: 120000,
    log: '.e2e/logs/app.log',
  },
};
export default {
  tests: 'tests/e2e/**/*.e2e.ts',
  targets: [
    { name: 'desktop', engine: web({ viewport: { width: 1440, height: 900 } }), app },
    { name: 'mobile', engine: web({ viewport: { width: 375, height: 812 } }), app },
  ],
  workers: 1,
  retries: 0,
  timeout: 90000,
  assertionTimeout: 15000,
  trace: 'retain-on-failure',
  reporters: ['list'],
} satisfies E2EConfig;
