// At 375 px wide, key pages must not scroll sideways.
import { test, expect } from './fixtures';

test.use({ viewport: { width: 375, height: 800 } });

for (const path of ['/', '/projects/', '/contact/']) {
	test(`${path} does not scroll sideways at 375 px`, async ({ page }) => {
		await page.goto(path);
		await page.waitForLoadState('networkidle');
		const { scrollWidth, clientWidth } = await page.evaluate(() => ({
			scrollWidth: document.documentElement.scrollWidth,
			clientWidth: document.documentElement.clientWidth,
		}));
		expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
	});
}
