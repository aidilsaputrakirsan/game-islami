import { defineConfig, devices } from '@playwright/test'

const gpu = { channel: 'chrome', launchOptions: { args: ['--use-angle=metal', '--enable-gpu'] } }
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 40_000,
  fullyParallel: true,
  workers: 4,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4392', actionTimeout: 5_000, ...gpu },
  webServer: { command: 'npx vite preview --outDir dist-uji --port 4392 --strictPort', url: 'http://localhost:4392', reuseExistingServer: false },
  projects: [
    { name: 'laptop', use: { ...devices['Desktop Chrome'], ...gpu, viewport: { width: 1280, height: 760 } }, testMatch: /laptop|umum/ },
    { name: 'hp', use: { ...devices['Pixel 7'], ...gpu }, testMatch: /hp/ },
  ],
})
