// Shared test setup. Production pages load the Cloudflare Web Analytics
// script. Tests replace it with an empty script, so test runs don't count as
// visits and don't depend on that host.
import { test as base, expect } from '@playwright/test';

export const test = base.extend({
	page: async ({ page }, use) => {
		await page.route('https://static.cloudflareinsights.com/**', (route) =>
			route.fulfill({ contentType: 'text/javascript', body: '' }),
		);
		await use(page);
	},
});

export { expect };
