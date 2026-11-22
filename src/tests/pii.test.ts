import { describe, expect, test } from 'bun:test';
import { redactPii } from '@/lib/pii';

describe('redactPii', () => {
	test('redacts email addresses', () => {
		expect(redactPii('Reach me at jane.doe+work@example.co.uk please')).toBe(
			'Reach me at [email] please',
		);
	});

	test('redacts phone numbers', () => {
		expect(redactPii('Call +1 (555) 123-4567 about the project')).toBe(
			'Call [phone] about the project',
		);
	});

	test('keeps ordinary text and short numbers intact', () => {
		expect(redactPii('Founded in 2019, we shipped 120+ projects')).toBe(
			'Founded in 2019, we shipped 120+ projects',
		);
	});
});
