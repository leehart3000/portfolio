// The contact API. The rate limit allows 3 requests a minute, so this file
// sends exactly 3. It sends no real email: the Resend key is a dummy.
import { test, expect } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

const valid = { name: 'Test Person', email: 'test@example.com', message: 'Hello' };

test('a missing field returns 400 and names the field', async ({ request, baseURL }) => {
	const response = await request.post('/api/contact', {
		headers: { Origin: baseURL! },
		data: { name: valid.name, message: valid.message },
	});
	expect(response.status()).toBe(400);
	expect((await response.json()).field).toBe('email');
});

test('a filled honeypot returns 200', async ({ request, baseURL }) => {
	const response = await request.post('/api/contact', {
		headers: { Origin: baseURL! },
		data: { ...valid, website: 'https://spam.example' },
	});
	expect(response.status()).toBe(200);
});

test('a valid request with the test Turnstile token returns 200', async ({ request, baseURL }) => {
	const response = await request.post('/api/contact', {
		headers: { Origin: baseURL! },
		data: { ...valid, turnstileToken: 'XXXX.DUMMY.TOKEN.XXXX' },
	});
	expect(response.status()).toBe(200);
	const body = await response.json();
	expect(body.success).toBe(true);
	// The dummy Resend key is rejected (or unreachable), so nothing was sent.
	expect(body.emailSent).toBe(false);
});
