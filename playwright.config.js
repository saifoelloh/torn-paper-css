import { defineConfig } from '@playwright/test'

const chromium = { browserName: 'chromium' }
const port = process.env.PORT ?? 4179

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: 3, // more is not faster on 8 GB of memory
  snapshotPathTemplate: '{testDir}/screenshots/{arg}-{projectName}-{platform}{ext}',
  // A full page of texture takes a second to encode as PNG, and much longer on a computer that is short of memory.
  timeout: 90_000,
  expect: { timeout: 45_000 },
  use: { baseURL: `http://127.0.0.1:${port}` },
  // The tests read the production build, because that is where Tailwind adds the -webkit- prefixes.
  webServer: { command: `npx vite build && npx vite preview --host 127.0.0.1 --port ${port} --strictPort`, url: `http://127.0.0.1:${port}/demo/` },
  projects: [
    { name: 'mobile', testMatch: 'page.spec.js', use: { ...chromium, viewport: { width: 375, height: 812 } } },
    { name: 'tablet', testMatch: 'page.spec.js', use: { ...chromium, viewport: { width: 768, height: 1024 } } },
    { name: 'desktop', testMatch: 'page.spec.js', use: { ...chromium, viewport: { width: 1280, height: 800 } } },
    { name: 'right-to-left', testMatch: 'page.spec.js', grep: /, light/, use: { ...chromium, viewport: { width: 375, height: 812 } } },
    // The catalogue has a maximum width, so at 1920px it looks exactly as at 1280px.
    { name: 'wide', testMatch: 'page.spec.js', grep: /page, /, use: { ...chromium, viewport: { width: 1920, height: 1080 } } },
    // A new test file runs in all three engines.
    { name: 'chromium', testIgnore: 'page.spec.js', use: chromium },
    { name: 'firefox', testIgnore: /(consumer|usability)\.spec\.js/, use: { browserName: 'firefox' } },
    { name: 'webkit', testIgnore: /(consumer|modes|usability)\.spec\.js/, use: { browserName: 'webkit' } },
    // Safari draws other lines than Chrome. Its screens have no scale between 100% and 200%.
    { name: 'webkit-lines', testMatch: 'usability.spec.js', grep: /straight line.*(100|200)%/, use: { browserName: 'webkit' } },
  ],
})
