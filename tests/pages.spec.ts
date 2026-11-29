// Key pages: each returns 200 with the right title, and loads with no
// Content-Security-Policy violations and no console errors.
import { test, expect } from './fixtures';

const pages = [
	{ path: '/', title: 'Lee Hart | Software Development' },
	{ path: '/projects/', title: 'Projects | Lee Hart' },
	{ path: '/projects/codonandon/', title: 'CodonAndon | Lee Hart' },
	{ path: '/tech/', title: 'Tech | Lee Hart' },
	{ path: '/tech/api/', title: 'API | Lee Hart' },
	{ path: '/employments/', title: 'Employments | Lee Hart' },
	{ path: '/certificates/', title: 'Certificates | Lee Hart' },
	{ path: '/contact/', title: 'Contact | Lee Hart' },
	{ path: '/privacy/', title: 'Privacy Policy | Lee Hart' },
	{ path: '/project-statuses/', title: 'Project Statuses | Lee Hart' },
];

// Console errors we can't avoid in the test environment. Keep this list short.
const ignoredConsoleErrors: RegExp[] = [];

for (const { path, title } of pages) {
	test(`${path} loads cleanly`, async ({ page }) => {
		const problems: string[] = [];
		page.on('console', (msg) => {
			if (msg.type() === 'error' && !ignoredConsoleErrors.some((re) => re.test(msg.text()))) {
				problems.push(`console error: ${msg.text()}`);
			}
		});
		page.on('pageerror', (err) => problems.push(`page error: ${err.message}`));
		// Report CSP violations from the page itself.
		await page.addInitScript(() => {
			document.addEventListener('securitypolicyviolation', (e) => {
				console.error(`CSP violation: ${e.violatedDirective} blocked ${e.blockedURI}`);
			});
		});

		const response = await page.goto(path);
		expect(response?.status()).toBe(200);
		await expect(page).toHaveTitle(title);
		// Give scripts, images and the Turnstile widget a moment to load.
		await page.waitForLoadState('networkidle');

		expect(problems).toEqual([]);
	});
}
