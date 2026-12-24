import { defineConfig } from '@playwright/test'

/**
 * Uçtan uca testler. Çalıştırmadan önce API (:4000) ve uygulama (:3000) çalışıyor olmalı:
 *   npm run dev            (kökte)
 *   npm run test:e2e -w app
 * Sistemde kurulu Google Chrome kullanılır (channel: chrome).
 */
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000',
    channel: 'chrome',
    locale: 'tr-TR',
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
  },
})
