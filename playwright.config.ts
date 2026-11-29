import { defineConfig } from '@playwright/test';

const port = 8787;
const baseURL = `http://localhost:${port}`;

export default defineConfig({
	testDir: 'tests',
	// The contact API has a rate limit that lives in memory, so a retry could
	// hit it. Fail the first time instead.
	retries: 0,
	forbidOnly: !!process.env.CI,
	reporter: process.env.CI ? [['list'], ['github']] : 'list',
	// Kept apart from test-results/screenshots/, which Playwright would clear.
	outputDir: 'test-results/playwright',
	use: {
		baseURL,
		// Locally: the system Chromium. On the GitHub runner: the Google Chrome
		// that is already installed. Either way, nothing is downloaded.
		...(process.env.CHROMIUM_PATH
			? { launchOptions: { executablePath: process.env.CHROMIUM_PATH } }
			: { channel: 'chrome' }),
	},
	webServer: {
		// Builds the site, then runs it in the local Workers runtime. The env
		// file holds public test values, and makes wrangler ignore .dev.vars.
		command: 'npm run preview -- --env-file tests/preview.env',
		url: baseURL,
		// A fresh server each run, so the rate limiter starts empty.
		reuseExistingServer: false,
		timeout: 180_000,
		env: { WRANGLER_SEND_METRICS: 'false' },
	},
});
