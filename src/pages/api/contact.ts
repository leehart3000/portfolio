import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

// How long stored submissions are kept: 90 days, in seconds.
const RETENTION_SECONDS = 90 * 24 * 60 * 60;

const MAX_BODY_LENGTH = 16 * 1024;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 5000;
const MAX_STORED_ERROR_LENGTH = 500;
const MAX_TURNSTILE_TOKEN_LENGTH = 2048;

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TURNSTILE_TIMEOUT_MS = 5000;

const TURNSTILE_FAILED_ERROR = "The spam check didn't pass. Please try again.";
const TURNSTILE_UNAVAILABLE_ERROR =
	"The spam check isn't available right now. Please try again later, or email me at lee@hartsoft.dev.";

const GENERIC_ERROR =
	"Sorry, your message couldn't be sent. Please email me at lee@hartsoft.dev.";

interface ContactSubmission {
	name: string;
	email: string;
	message: string;
	submittedAt: string;
	emailSent: boolean;
	emailError?: string;
}

function json(status: number, body: unknown, headers: Record<string, string> = {}): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			'Content-Type': 'application/json',
			'Cache-Control': 'no-store',
			// This route is served by the Worker, so the _headers file doesn't
			// apply. These replies are data, never pages.
			'X-Content-Type-Options': 'nosniff',
			'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
			...headers,
		},
	});
}

function fieldError(field: string, error: string): Response {
	return json(400, { error, field });
}

type TurnstileResult = 'passed' | 'failed' | 'unavailable';

// Asks Cloudflare whether the token is genuine. Nothing here is logged except
// fixed error codes, never the token or the visitor's address.
async function verifyTurnstile(token: string, visitorIp: string | null): Promise<TurnstileResult> {
	const form = new FormData();
	form.append('secret', env.TURNSTILE_SECRET_KEY);
	form.append('response', token);
	if (visitorIp) form.append('remoteip', visitorIp);

	try {
		const response = await fetch(TURNSTILE_VERIFY_URL, {
			method: 'POST',
			body: form,
			signal: AbortSignal.timeout(TURNSTILE_TIMEOUT_MS),
		});
		if (!response.ok) {
			console.error('Turnstile verify: HTTP status', response.status);
			return 'unavailable';
		}
		const result = (await response.json()) as { success?: boolean; 'error-codes'?: unknown };
		if (result.success === true) return 'passed';

		const codes = Array.isArray(result['error-codes'])
			? result['error-codes'].filter((c): c is string => typeof c === 'string' && /^[a-z-]{1,40}$/.test(c))
			: [];
		console.warn('Turnstile verify: failed.', codes.join(',') || 'no error codes');
		return codes.includes('internal-error') ? 'unavailable' : 'failed';
	} catch (err) {
		console.error('Turnstile verify: request failed:', err instanceof Error ? err.name : 'unknown error');
		return 'unavailable';
	}
}

function isValidEmail(email: string): boolean {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// C0 and C1 control characters, plus the Unicode line and paragraph separators.
const CONTROL_CHARS = /[\u0000-\u001F\u007F-\u009F\u{2028}\u{2029}]/gu;
// The same, without the global flag, for a plain yes/no test.
const HAS_CONTROL_CHARS = /[\u0000-\u001F\u007F-\u009F\u{2028}\u{2029}]/u;
// The same, but keeping tabs and newlines (used for the message).
const CONTROL_CHARS_EXCEPT_NEWLINE = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u{2028}\u{2029}]/gu;

export const POST: APIRoute = async ({ request }) => {
	try {
		// 1. JSON only.
		const contentType = (request.headers.get('Content-Type') ?? '').toLowerCase();
		if (contentType.split(';')[0].trim() !== 'application/json') {
			return json(415, { error: GENERIC_ERROR });
		}

		// 2. Same-origin only.
		if (request.headers.get('Origin') !== new URL(request.url).origin) {
			return json(403, { error: GENERIC_ERROR });
		}

		// 3. Rate limit per visitor.
		const visitor = request.headers.get('CF-Connecting-IP') ?? 'unknown';
		const { success: allowed } = await env.CONTACT_RATE_LIMITER.limit({ key: visitor });
		if (!allowed) {
			console.warn('Contact form: rate limit reached.');
			return json(
				429,
				{ error: "You've sent several messages in a short time. Please wait a minute and try again." },
				{ 'Retry-After': '60' },
			);
		}

		// 4. Body size and shape.
		const declaredLength = Number(request.headers.get('Content-Length') ?? 0);
		if (declaredLength > MAX_BODY_LENGTH) {
			return json(413, { error: GENERIC_ERROR });
		}
		const text = await request.text();
		if (text.length > MAX_BODY_LENGTH) {
			return json(413, { error: GENERIC_ERROR });
		}
		let body: unknown;
		try {
			body = JSON.parse(text);
		} catch {
			return json(400, { error: GENERIC_ERROR });
		}
		if (typeof body !== 'object' || body === null || Array.isArray(body)) {
			return json(400, { error: GENERIC_ERROR });
		}
		const fields = body as Record<string, unknown>;

		// 5. Field validation. Missing fields count as empty; other types are rejected.
		for (const field of ['name', 'email', 'message', 'website', 'turnstileToken']) {
			if (fields[field] !== undefined && typeof fields[field] !== 'string') {
				return json(400, { error: GENERIC_ERROR });
			}
		}
		const name = ((fields.name as string | undefined) ?? '')
			.replace(CONTROL_CHARS, ' ')
			.replace(/ {2,}/g, ' ')
			.trim();
		const email = ((fields.email as string | undefined) ?? '').trim();
		const message = ((fields.message as string | undefined) ?? '')
			.replace(/\r\n?/g, '\n')
			.replace(CONTROL_CHARS_EXCEPT_NEWLINE, '')
			.trim();

		if (!name) return fieldError('name', 'Please enter your name.');
		if (!email) return fieldError('email', 'Please enter your email address.');
		if (!message) return fieldError('message', 'Please enter a message.');
		if (name.length > MAX_NAME_LENGTH) {
			return fieldError('name', `Please keep your name under ${MAX_NAME_LENGTH} characters.`);
		}
		if (
			email.length > MAX_EMAIL_LENGTH ||
			HAS_CONTROL_CHARS.test(email) ||
			!isValidEmail(email)
		) {
			return fieldError('email', 'Please enter a valid email address.');
		}
		if (message.length > MAX_MESSAGE_LENGTH) {
			return fieldError(
				'message',
				`Please keep your message under ${MAX_MESSAGE_LENGTH.toLocaleString('en-GB')} characters.`,
			);
		}

		// 6. Honeypot: pretend it worked, but store and send nothing.
		if (((fields.website as string | undefined) ?? '').trim() !== '') {
			console.warn('Contact form: honeypot filled.');
			return json(200, { success: true, emailSent: true });
		}

		// 7. Turnstile: must pass before anything is stored or sent.
		const turnstileToken = ((fields.turnstileToken as string | undefined) ?? '').trim();
		if (!turnstileToken || turnstileToken.length > MAX_TURNSTILE_TOKEN_LENGTH) {
			return json(403, { error: TURNSTILE_FAILED_ERROR });
		}
		const turnstile = await verifyTurnstile(turnstileToken, request.headers.get('CF-Connecting-IP'));
		if (turnstile === 'failed') {
			return json(403, { error: TURNSTILE_FAILED_ERROR });
		}
		if (turnstile === 'unavailable') {
			return json(503, { error: TURNSTILE_UNAVAILABLE_ERROR });
		}

		// 8. Store first, so the submission survives even if the email step fails.
		const submissionId = crypto.randomUUID();
		const submission: ContactSubmission = {
			name,
			email,
			message,
			submittedAt: new Date().toISOString(),
			emailSent: false,
		};
		await env.CONTACT_SUBMISSIONS.put(submissionId, JSON.stringify(submission), {
			expirationTtl: RETENTION_SECONDS,
		});

		let emailSent = false;
		let emailError: string | undefined;
		try {
			const resendResponse = await fetch('https://api.resend.com/emails', {
				method: 'POST',
				headers: {
					'Authorization': `Bearer ${env.RESEND_API_KEY}`,
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					from: 'HartSoft.Dev - Contact Form <contact@hartsoft.dev>',
					to: 'contact@hartsoft.dev',
					reply_to: email,
					subject: `Message from ${name}`,
					text: `From: ${name} <${email}>\n\n${message}`,
				}),
			});
			emailSent = resendResponse.ok;
			if (!emailSent) {
				// Resend's error text can repeat submitted data, so it is only
				// kept in the stored submission and never logged.
				emailError = (await resendResponse.text()).slice(0, MAX_STORED_ERROR_LENGTH);
				console.error('Resend API error: status', resendResponse.status);
			}
		} catch (err) {
			emailError = (err instanceof Error ? err.message : String(err)).slice(0, MAX_STORED_ERROR_LENGTH);
			console.error('Resend fetch failed:', err instanceof Error ? err.name : 'unknown error');
		}

		submission.emailSent = emailSent;
		submission.emailError = emailError;
		await env.CONTACT_SUBMISSIONS.put(submissionId, JSON.stringify(submission), {
			expirationTtl: RETENTION_SECONDS,
		});

		return json(200, { success: true, emailSent });
	} catch (err) {
		// The error's message can quote the request, so only its type is logged.
		console.error('Contact form: unexpected error:', err instanceof Error ? err.name : 'unknown error');
		return json(500, { error: GENERIC_ERROR });
	}
};
