import { defineConfig } from '@playwright/test';

export default defineConfig({
  timeout: 60000,
  use: {
    baseURL: 'https://www.demoblaze.com',
    headless: true,
    trace: 'on-first-retry',
  },
});
