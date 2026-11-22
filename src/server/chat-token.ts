/*
 * Signed, short-lived tokens for the chat stream endpoint. Kept free of Prisma
 * and other server dependencies so the token logic can be unit-tested without
 * a DATABASE_URL. Never import this module from client code — it uses
 * `node:crypto`.
 */
import {
	createHash,
	createHmac,
	randomUUID,
	timingSafeEqual,
} from 'node:crypto';

const STREAM_TOKEN_TTL = 10 * 60 * 1000;
let signingSecret: string | undefined;

function streamSecret(): string {
	if (signingSecret) return signingSecret;
	const configured = process.env.BETTER_AUTH_SECRET?.trim();
	if (configured) {
		signingSecret = configured;
		return signingSecret;
	}
	if (process.env.NODE_ENV === 'production') {
		throw new Error('BETTER_AUTH_SECRET is required in production');
	}
	// Ephemeral per-process fallback keeps local development usable without
	// shipping a publicly known signing key. Tokens never survive a restart.
	signingSecret = randomUUID();
	console.warn(
		'[chat] BETTER_AUTH_SECRET is unset; stream tokens are process-local',
	);
	return signingSecret;
}

/** A stable fingerprint of the exact question a token was issued for. */
export function streamFingerprint(
	message: string,
	history?: { role: 'user' | 'assistant'; content: string }[],
): string {
	return createHash('sha256')
		.update(message)
		.update('\n')
		.update(JSON.stringify(history ?? []))
		.digest('hex');
}

/**
 * Signed, short-lived token binding a stream to one exact question. The id
 * alone was not enough: a valid token could replay against a different message
 * and overwrite another row's stored answer.
 */
export function streamToken(id: string, fingerprint: string): string {
	const payload = `${id}.${fingerprint}.${Date.now() + STREAM_TOKEN_TTL}`;
	const signature = createHmac('sha256', streamSecret())
		.update(payload)
		.digest('base64url');
	return `${Buffer.from(payload).toString('base64url')}.${signature}`;
}

/** Verify the signature, expiry, question id and message fingerprint. */
export function streamTokenMatches(
	token: string,
	id: string,
	fingerprint: string,
): boolean {
	const [encoded, signature] = token.split('.');
	if (!encoded || !signature) return false;
	const payload = Buffer.from(encoded, 'base64url').toString();
	const parts = payload.split('.');
	if (parts.length !== 3) return false;
	const [tokenId, tokenFingerprint, expiresAt] = parts;
	if (tokenId !== id || tokenFingerprint !== fingerprint) return false;
	if (!/^\d+$/.test(expiresAt) || Date.now() > Number(expiresAt)) return false;
	const expected = createHmac('sha256', streamSecret())
		.update(payload)
		.digest();
	const actual = Buffer.from(signature, 'base64url');
	return expected.length === actual.length && timingSafeEqual(expected, actual);
}
