import { defineConfig, devices } from '@playwright/test'

const gpu = { channel: 'chrome', launchOptions: { args: ['--use-angle=metal', '--enable-gpu'] } }
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 40_000,
  fullyParallel: true,
  workers: 6,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4392', actionTimeout: 5_000,
    // Tanpa ini, uji bisa memakai berkas simpanan. Mode tanpa internet diuji sendiri di pwa.spec.ts.
    serviceWorkers: 'block' },
  webServer: { command: 'npx vite preview --outDir dist-uji --port 4392 --strictPort', url: 'http://localhost:4392', reuseExistingServer: false },
  projects: [
    { name: 'laptop', use: { ...devices['Desktop Chrome'], ...gpu, viewport: { width: 1280, height: 760 } }, testMatch: /(laptop|umum|kisah|bab\d|pandangan|warga)[^/]*\.spec\.ts$/ },
    { name: 'hp', use: { ...devices['Pixel 7'], ...gpu }, testMatch: /(hp|layar|analog|setelan|pandangan|warga)[^/]*\.spec\.ts$/ },
    // WebKit adalah mesin Safari dan semua browser di iPhone. Pasang sekali dengan: npx playwright install webkit
    { name: 'iphone', use: { ...devices['iPhone 15'] }, testMatch: /(layar|analog)[^/]*\.spec\.ts$/ },
    { name: 'pwa', use: { ...devices['Pixel 7'], ...gpu, serviceWorkers: 'allow' }, testMatch: /(pwa)[^/]*\.spec\.ts$/ },
  ],
})
