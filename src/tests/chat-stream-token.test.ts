import { afterEach, describe, expect, setSystemTime, test } from 'bun:test';
import {
	streamFingerprint,
	streamToken,
	streamTokenMatches,
} from '@/server/chat-token';

afterEach(() => {
	setSystemTime();
});

const ID = '2f1e8c6a-4b7d-4a21-9f3c-1d2e4b5a6c7d';

describe('stream tokens', () => {
	test('accepts the exact question the token was issued for', () => {
		const fingerprint = streamFingerprint('What do you do?', [
			{ role: 'user', content: 'Hello' },
		]);
		const token = streamToken(ID, fingerprint);

		expect(streamTokenMatches(token, ID, fingerprint)).toBe(true);
	});

	test('rejects a different message with a replayed token', () => {
		const fingerprint = streamFingerprint('What do you do?');
		const token = streamToken(ID, fingerprint);

		expect(
			streamTokenMatches(token, ID, streamFingerprint('Give me a refund')),
		).toBe(false);
	});

	test('rejects a different question id', () => {
		const fingerprint = streamFingerprint('What do you do?');
		const token = streamToken(ID, fingerprint);

		expect(
			streamTokenMatches(
				token,
				'00000000-0000-4000-8000-000000000000',
				fingerprint,
			),
		).toBe(false);
	});

	test('expires after the token lifetime', () => {
		setSystemTime(new Date('2030-01-01T00:00:00Z'));
		const fingerprint = streamFingerprint('What do you do?');
		const token = streamToken(ID, fingerprint);

		expect(streamTokenMatches(token, ID, fingerprint)).toBe(true);

		setSystemTime(new Date('2030-01-01T00:11:00Z'));
		expect(streamTokenMatches(token, ID, fingerprint)).toBe(false);
	});
});
