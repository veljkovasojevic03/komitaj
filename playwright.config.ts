import { defineConfig, devices } from '@playwright/test'

const PORT = 4173

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}/komitaj/`,
    // The game picks its language from the browser; the tests read the Serbian texts.
    locale: 'sr-RS',
    trace: 'on-first-retry',
  },
  // `npm run e2e` (and CI) use Chromium; `npm run e2e:browsers` runs all four locally.
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'edge', use: { ...devices['Desktop Edge'], channel: 'msedge' } },
  ],
  // e2e runs against the production build, the same files GitHub Pages serves.
  webServer: {
    command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/komitaj/`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
