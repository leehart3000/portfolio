// Things a visitor clicks: the theme toggle and the screenshot lightbox.
import { test, expect } from './fixtures';

test.use({ colorScheme: 'light' });

test('the theme toggle switches data-theme', async ({ page }) => {
	await page.goto('/');
	const html = page.locator('html');
	await expect(html).toHaveAttribute('data-theme', 'light');

	await page.locator('#theme-toggle').click();
	await expect(html).toHaveAttribute('data-theme', 'dark');
	await expect(page.locator('#theme-toggle-label')).toHaveText('Light');

	await page.locator('#theme-toggle').click();
	await expect(html).toHaveAttribute('data-theme', 'light');
});

test('the lightbox opens, moves on and closes with Escape', async ({ page }) => {
	await page.goto('/projects/');
	const overlay = page.locator('#lightbox-overlay');
	const image = page.locator('#lightbox-image');

	await page.locator('.thumbnail-group[data-title="CodonAndon"] .thumbnail-item').first().click();
	await expect(overlay).toBeVisible();
	await expect(image).toHaveAttribute('alt', 'CodonAndon — screenshot 1');

	await page.locator('#lightbox-next').click();
	await expect(image).toHaveAttribute('alt', 'CodonAndon — screenshot 2');

	await page.keyboard.press('Escape');
	await expect(overlay).toBeHidden();
});
