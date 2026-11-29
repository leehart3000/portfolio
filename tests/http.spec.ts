// Plain HTTP checks, with no browser: redirects, the 404 page and the
// security headers.
import { test, expect } from '@playwright/test';

const redirects = [
	{ from: '/cv', to: '/docs/Lee_Hart_public_CV_Nov2026.pdf' },
	{ from: '/projects/tetraminos', to: '/projects/codonandon' },
	{ from: '/tech/application-programming-interface-api', to: '/tech/api' },
];

for (const { from, to } of redirects) {
	test(`${from} redirects to ${to}`, async ({ request }) => {
		const response = await request.get(from, { maxRedirects: 0 });
		expect(response.status()).toBe(301);
		const location = new URL(response.headers()['location'], 'http://localhost');
		expect(location.pathname).toBe(to);
	});
}

test('an unknown URL returns the 404 page', async ({ request }) => {
	const response = await request.get('/no-such-page/');
	expect(response.status()).toBe(404);
	expect(await response.text()).toContain('Page not found');
});

const securityHeaders = [
	'content-security-policy',
	'strict-transport-security',
	'x-content-type-options',
	'x-frame-options',
	'referrer-policy',
	'permissions-policy',
	'cross-origin-opener-policy',
];

for (const { name, path } of [
	{ name: 'a page', path: '/' },
	{ name: 'the 404 page', path: '/no-such-page/' },
]) {
	test(`${name} has the security headers`, async ({ request }) => {
		const response = await request.get(path);
		const headers = response.headers();
		for (const header of securityHeaders) {
			expect(headers[header], header).toBeTruthy();
		}
	});
}
