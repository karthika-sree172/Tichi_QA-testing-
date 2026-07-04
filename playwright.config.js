// @ts-check
const { defineConfig, devices } = require('@playwright/test');
const path = require('path');

// Load environment variables from .env file if it exists.
// Example: process.env.BASE_URL will be read from the .env file.
require('dotenv').config();

/**
 * Playwright Configuration File.
 * This configuration manages cross-browser testing settings, timeouts, retries,
 * reporting systems, and browser context options.
 * 
 * @see https://playwright.dev/docs/test-configuration
 */
module.exports = defineConfig({
  // Directory where test files are located
  testDir: './tests',

  // Maximum time one test can run for (30 seconds)
  timeout: 30 * 1000,

  // Assertion timeout configuration (5 seconds)
  expect: {
    timeout: 5 * 1000,
  },

  // Run tests in files in parallel to optimize execution speed
  fullyParallel: true,

  // Fail the build on CI if test.only is left in the code
  forbidOnly: !!process.env.CI,

  // Retry failed tests. We retry on CI to eliminate transient/flaky test failures.
  retries: process.env.CI ? 2 : 0,

  // Opt out of parallel tests on CI to prevent hardware resource limitations
  workers: process.env.CI ? 1 : undefined,

  // Reporter to use. Standard console output + rich HTML reports
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }]
  ],

  // Shared settings for all the projects below.
  use: {
    // Base URL to use for actions like await page.goto('/')
    baseURL: process.env.BASE_URL || 'https://tichi-app-webapp-stage.web.app',

    // Collect trace only when retrying a failed test
    trace: 'retain-on-failure',

    // Capture screenshot for every failed test
    screenshot: 'only-on-failure',

    // Record video for every failed test
    video: 'retain-on-failure',

    // Action execution timeout (e.g. click, fill, type)
    actionTimeout: 10 * 1000,

    // Page navigation timeout (e.g. page.goto)
    navigationTimeout: 15 * 1000,

    // Headless stability arguments (prevents GPU process crashes on virtualized windows environments)
    launchOptions: {
      args: ['--disable-gpu', '--no-sandbox', '--disable-setuid-sandbox']
    },
  },

  // Configure projects for major browsers
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],

  // Folder for test artifacts like screenshots, videos, traces
  outputDir: 'test-results/',
});
