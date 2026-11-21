import { afterEach, describe, expect, setSystemTime, test } from 'bun:test';
import { randomUUID } from 'node:crypto';
import { rateLimited } from '@/server/rate-limit';

afterEach(() => {
	// Restore the real clock after any test that moves it.
	setSystemTime();
});

describe('rateLimited', () => {
	test('allows calls up to the cap and blocks after it', () => {
		const key = `test:${randomUUID()}`;

		expect(rateLimited(key, 3)).toBe(false);
		expect(rateLimited(key, 3)).toBe(false);
		expect(rateLimited(key, 3)).toBe(false);
		expect(rateLimited(key, 3)).toBe(true);
	});

	test('keys are independent', () => {
		const a = `test:${randomUUID()}`;
		const b = `test:${randomUUID()}`;

		expect(rateLimited(a, 1)).toBe(false);
		expect(rateLimited(a, 1)).toBe(true);
		expect(rateLimited(b, 1)).toBe(false);
	});

	test('the bucket resets after the window elapses', () => {
		const key = `test:${randomUUID()}`;
		setSystemTime(new Date('2030-01-01T00:00:00Z'));

		expect(rateLimited(key, 1)).toBe(false);
		expect(rateLimited(key, 1)).toBe(true);

		setSystemTime(new Date('2030-01-01T00:10:01Z'));
		expect(rateLimited(key, 1)).toBe(false);
	});
});
