import { describe, expect, test } from 'bun:test';
import { commentSchema } from '@/lib/comment-schema';

const valid = {
	postId: 'e0b7f1a2-1234-4c56-8def-0123456789ab',
	authorName: 'Jane Doe',
	authorEmail: 'jane@example.com',
	body: 'This article helped me choose the right approach.',
	website: '',
};

describe('commentSchema', () => {
	test('accepts a valid guest comment', () => {
		expect(commentSchema.safeParse(valid).success).toBe(true);
	});

	test('rejects a short comment', () => {
		expect(commentSchema.safeParse({ ...valid, body: 'Nice' }).success).toBe(
			false,
		);
	});

	test('rejects an invalid email', () => {
		expect(
			commentSchema.safeParse({ ...valid, authorEmail: 'not-an-email' })
				.success,
		).toBe(false);
	});

	test('rejects a filled honeypot', () => {
		expect(
			commentSchema.safeParse({ ...valid, website: 'https://spam.example' })
				.success,
		).toBe(false);
	});

	test('rejects an overly long body', () => {
		expect(
			commentSchema.safeParse({ ...valid, body: 'a'.repeat(2001) }).success,
		).toBe(false);
	});

	test('rejects a name with a newline', () => {
		expect(
			commentSchema.safeParse({ ...valid, authorName: 'Jane\nDoe' }).success,
		).toBe(false);
	});
});
