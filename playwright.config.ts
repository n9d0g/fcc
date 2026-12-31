import { mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { defineConfig, devices } from '@playwright/test'

/**
 * Playwright's Firefox tries to create ~/Library/Application Support/Firefox at
 * launch. macOS 27 denies that, so it exits with "Could not find profile
 * folder". Pointing CFFIXED_USER_HOME at a folder of its own lets it start.
 * Upstream closed https://github.com/microsoft/playwright/issues/42768 for 1.65,
 * but 1.66.1 (Firefox 162.0.1) still fails on macOS 27.3 without this (#454).
 * Try removing it on each Playwright upgrade.
 */
const firefoxLaunchEnv = () => {
	if (process.platform !== 'darwin') return undefined
	const home = join(tmpdir(), 'fcc-playwright-firefox-home')
	mkdirSync(home, { recursive: true })
	return { ...process.env, CFFIXED_USER_HOME: home }
}

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// require('dotenv').config();

/**
 * See https://playwright.dev/docs/test-configuration.
 */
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
	/* On CI, annotate failures on the PR and keep the HTML report for upload */
	reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'html',
	/* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
	use: {
		/* Tests navigate by path against this branch's local build. */
		baseURL: 'http://localhost:8787',

		/* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
		trace: 'on-first-retry',
	},

	/* Configure projects for major browsers */
	projects: [
		{
			name: 'chromium',
			use: { ...devices['Desktop Chrome'] },
		},

		{
			name: 'firefox',
			use: {
				...devices['Desktop Firefox'],
				launchOptions: { env: firefoxLaunchEnv() },
			},
		},

		{
			name: 'webkit',
			use: { ...devices['Desktop Safari'] },
		},

		/* Test against mobile viewports. */
		// {
		//   name: 'Mobile Chrome',
		//   use: { ...devices['Pixel 5'] },
		// },
		// {
		//   name: 'Mobile Safari',
		//   use: { ...devices['iPhone 12'] },
		// },

		/* Test against branded browsers. */
		// {
		//   name: 'Microsoft Edge',
		//   use: { ...devices['Desktop Edge'], channel: 'msedge' },
		// },
		// {
		//   name: 'Google Chrome',
		//   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
		// },
	],

	/* Build the site and serve it on the Workers runtime, as `pnpm preview` does */
	webServer: {
		command: 'pnpm preview --port 8787',
		url: 'http://localhost:8787',
		reuseExistingServer: !process.env.CI,
		timeout: 180_000,
	},
})
