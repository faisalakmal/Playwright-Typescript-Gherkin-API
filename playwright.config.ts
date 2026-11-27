import { defineConfig } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';
import { apiHeaders, env } from './src/utils/env.config';

const testDir = defineBddConfig({
  features: 'tests/{pet,store,user}/*.feature',
  steps: ['src/fixtures/api.fixture.ts', 'tests/steps/**/*.ts'],
  featuresRoot: 'tests',
  outputDir: '.features-gen',
  missingSteps: 'fail-on-gen',
});

export default defineConfig({
  metadata: { environment: env.TEST_ENV },
  testDir,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: env.WORKERS,
  timeout: 60_000,
  expect: { timeout: 5000 },
  outputDir: 'test-results',
  reporter: [
    ['list'],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        detail: true,
        environmentInfo: {
          TEST_ENV: env.TEST_ENV,
          BASE_URL: env.BASE_URL,
        },
      },
    ],
  ],
  use: {
    baseURL: env.BASE_URL,
    extraHTTPHeaders: apiHeaders(),
    ignoreHTTPSErrors: false,
  },
});
