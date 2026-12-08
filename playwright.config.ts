import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'e2e',
  timeout: 60000,
  use: { baseURL: 'http://localhost:4186' },
  webServer: { command: 'node scripts/serve.mjs 4186', port: 4186, reuseExistingServer: true },
});
