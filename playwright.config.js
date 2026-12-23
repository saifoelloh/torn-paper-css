import { defineConfig } from '@playwright/test'

const chromium = { browserName: 'chromium' }

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: 4,
  snapshotPathTemplate: '{testDir}/screenshots/{arg}-{projectName}-{platform}{ext}',
  expect: { timeout: 15_000 }, // a full page of texture takes a second to encode as PNG
  use: { baseURL: 'http://127.0.0.1:4179' },
  // The tests read the production build, because that is where Tailwind adds the -webkit- prefixes.
  webServer: { command: 'npx vite build && npx vite preview --host 127.0.0.1 --port 4179 --strictPort', url: 'http://127.0.0.1:4179/demo/' },
  projects: [
    { name: 'mobile', testMatch: 'page.spec.js', use: { ...chromium, viewport: { width: 375, height: 812 } } },
    { name: 'tablet', testMatch: 'page.spec.js', use: { ...chromium, viewport: { width: 768, height: 1024 } } },
    { name: 'desktop', testMatch: 'page.spec.js', use: { ...chromium, viewport: { width: 1280, height: 800 } } },
    { name: 'wide', testMatch: 'page.spec.js', use: { ...chromium, viewport: { width: 1920, height: 1080 } } },
    { name: 'chromium', testMatch: /(frameworks|surfaces|focus|button|consumer|modes|usability)\.spec\.js/, use: chromium },
    { name: 'firefox', testMatch: /(page|frameworks|surfaces|focus|button|modes)\.spec\.js/, use: { browserName: 'firefox' } },
    { name: 'webkit', testMatch: /(page|frameworks|surfaces|focus|button)\.spec\.js/, use: { browserName: 'webkit' } },
  ],
})
