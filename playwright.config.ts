import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporters: include Allure reporter */
  reporter: [['list'], ['html'], ['allure-playwright']],
  /* Shared settings for all the projects below. */
  use: {
    trace: 'on-first-retry',
    // Save test artifacts to a folder we can inspect later
    outputDir: 'test-results',
    // Configure allure-playwright output directory via environment variable if desired
    // environment variable ALLURE_RESULTS_DIR can override default
  },

  projects: [
    {
      name: 'api',
      use: {},
    },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // Optionally override global test timeout here
  timeout: 30 * 1000,
});