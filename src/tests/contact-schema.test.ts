import { describe, expect, test } from 'bun:test';
import { enquirySchema } from '@/lib/contact-schema';

const valid = {
	name: 'Jane Doe',
	email: 'jane@example.com',
	message: 'We need a new website for our company.',
};

describe('enquirySchema', () => {
	test('accepts a valid enquiry', () => {
		expect(enquirySchema.safeParse(valid).success).toBe(true);
	});

	test('accepts known service and budget options', () => {
		expect(
			enquirySchema.safeParse({
				...valid,
				service: 'ai',
				budget: '5k-15k',
			}).success,
		).toBe(true);
	});

	test('rejects unknown option values', () => {
		expect(
			enquirySchema.safeParse({ ...valid, service: 'anything' }).success,
		).toBe(false);
		expect(
			enquirySchema.safeParse({ ...valid, budget: 'anything' }).success,
		).toBe(false);
	});

	test('bounds every free-text field', () => {
		expect(
			enquirySchema.safeParse({ ...valid, name: 'x'.repeat(121) }).success,
		).toBe(false);
		expect(
			enquirySchema.safeParse({ ...valid, phone: '1'.repeat(41) }).success,
		).toBe(false);
		expect(
			enquirySchema.safeParse({ ...valid, message: 'x'.repeat(5001) }).success,
		).toBe(false);
	});
});
