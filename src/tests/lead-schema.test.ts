import { describe, expect, test } from 'bun:test';
import {
	emptyFollowUpValues,
	emptyLeadValues,
	followUpSchema,
	leadSchema,
} from '@/components/pages/dashboard/leads/schemas';

const valid = {
	...emptyLeadValues,
	name: 'Jane Doe',
	company: 'Acme Studio',
	email: 'jane@example.com',
	phone: '+1 555 0100',
	status: 'qualified' as const,
	source: 'referral' as const,
};

describe('leadSchema', () => {
	test('accepts a completely empty lead', () => {
		expect(leadSchema.safeParse(emptyLeadValues).success).toBe(true);
	});

	test('accepts a populated lead', () => {
		expect(leadSchema.safeParse(valid).success).toBe(true);
	});

	test('rejects unknown status and source values', () => {
		expect(leadSchema.safeParse({ ...valid, status: 'archived' }).success).toBe(
			false,
		);
		expect(
			leadSchema.safeParse({ ...valid, source: 'billboard' }).success,
		).toBe(false);
	});

	test('accepts every known status and source value', () => {
		for (const status of [
			'new',
			'contacted',
			'qualified',
			'proposal',
			'won',
			'lost',
		]) {
			expect(leadSchema.safeParse({ ...valid, status }).success).toBe(true);
		}
		for (const source of [
			'referral',
			'linkedin',
			'facebook',
			'instagram',
			'google',
			'event',
			'cold_outreach',
			'website',
			'other',
		]) {
			expect(leadSchema.safeParse({ ...valid, source }).success).toBe(true);
		}
	});

	test('validates email and URL fields when present', () => {
		expect(leadSchema.safeParse({ ...valid, email: 'nope' }).success).toBe(
			false,
		);
		expect(
			leadSchema.safeParse({ ...valid, website: 'example.com' }).success,
		).toBe(false);
		expect(
			leadSchema.safeParse({
				...valid,
				linkedin: 'https://linkedin.com/in/jane',
			}).success,
		).toBe(true);
	});

	test('validates optional dates when present', () => {
		expect(
			leadSchema.safeParse({ ...valid, nextFollowUpAt: 'nope' }).success,
		).toBe(false);
		expect(
			leadSchema.safeParse({ ...valid, nextFollowUpAt: '2026-12-01T10:00' })
				.success,
		).toBe(true);
	});

	test('bounds every free-text field', () => {
		const cases: [string, string][] = [
			['name', 'x'.repeat(121)],
			['company', 'x'.repeat(121)],
			['phone', '1'.repeat(41)],
			['whatsapp', '1'.repeat(41)],
			['sourceDetail', 'x'.repeat(121)],
			['service', 'x'.repeat(121)],
			['budget', 'x'.repeat(81)],
			['estimatedValue', 'x'.repeat(81)],
			['notes', 'x'.repeat(5001)],
		];
		for (const [field, value] of cases) {
			expect(leadSchema.safeParse({ ...valid, [field]: value }).success).toBe(
				false,
			);
		}
	});

	test('normalises tags and drops empty entries', () => {
		const parsed = leadSchema.parse({
			...valid,
			tags: [' hot ', '', 'referral', '  '],
		});
		expect(parsed.tags).toEqual(['hot', 'referral']);
	});
});

describe('followUpSchema', () => {
	test('accepts an empty note and a populated follow-up', () => {
		expect(followUpSchema.safeParse(emptyFollowUpValues).success).toBe(true);
		expect(
			followUpSchema.safeParse({
				...emptyFollowUpValues,
				kind: 'whatsapp',
				note: 'Sent the proposal',
				nextFollowUpAt: '2026-12-05T09:00',
			}).success,
		).toBe(true);
	});

	test('rejects unknown kinds and invalid dates', () => {
		expect(
			followUpSchema.safeParse({ ...emptyFollowUpValues, kind: 'sms' }).success,
		).toBe(false);
		expect(
			followUpSchema.safeParse({ ...emptyFollowUpValues, occurredAt: 'nope' })
				.success,
		).toBe(false);
	});

	test('bounds the note', () => {
		expect(
			followUpSchema.safeParse({
				...emptyFollowUpValues,
				note: 'x'.repeat(2001),
			}).success,
		).toBe(false);
	});
});
