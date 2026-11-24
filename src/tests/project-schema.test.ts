import { describe, expect, test } from 'bun:test';
import {
	emptyProjectValues,
	projectSchema,
} from '@/components/pages/dashboard/projects/schemas';

const valid = {
	...emptyProjectValues,
	client: 'Acme Studio',
	title: 'A faster site for a growing studio',
	slug: 'acme-studio',
	summary:
		'We rebuilt a slow website into a fast lead machine for a growing studio.',
	result: '+64% enquiries',
	image: 'https://res.cloudinary.com/example/image/upload/acme.webp',
	challenge: 'The old site was slow and difficult to use on a phone.',
	approach: 'We rebuilt the front end and simplified the content structure.',
	outcome: 'Enquiries grew and the team can now publish updates on their own.',
	services: ['Web development', 'SEO'],
	status: 'published' as const,
};

describe('projectSchema', () => {
	test('accepts a valid project', () => {
		expect(projectSchema.safeParse(valid).success).toBe(true);
	});

	test('accepts optional fields when left empty', () => {
		expect(
			projectSchema.safeParse({
				...valid,
				liveUrl: '',
				imageAlt: '',
				gallery: [],
				metrics: [],
				testimonial: { quote: '', name: '', role: '' },
				homeDescription: '',
			}).success,
		).toBe(true);
	});

	test('rejects malformed slugs', () => {
		for (const slug of [
			'Uppercase',
			'with spaces',
			'-starts-with-dash',
			'ends-',
			'two--dashes',
		]) {
			expect(projectSchema.safeParse({ ...valid, slug }).success).toBe(false);
		}
	});

	test('rejects unknown status values', () => {
		expect(
			projectSchema.safeParse({ ...valid, status: 'archived' }).success,
		).toBe(false);
	});

	test('requires absolute http(s) URLs', () => {
		expect(
			projectSchema.safeParse({ ...valid, image: '/images/local.webp' })
				.success,
		).toBe(false);
		expect(
			projectSchema.safeParse({ ...valid, liveUrl: 'www.example.com' }).success,
		).toBe(false);
		expect(
			projectSchema.safeParse({ ...valid, liveUrl: 'https://example.com' })
				.success,
		).toBe(true);
	});

	test('bounds every free-text field', () => {
		const cases: [keyof typeof valid, string][] = [
			['client', 'x'.repeat(121)],
			['title', 'x'.repeat(161)],
			['slug', 'a'.repeat(161)],
			['category', 'x'.repeat(61)],
			['summary', 'x'.repeat(401)],
			['result', 'x'.repeat(61)],
			['challenge', 'x'.repeat(5001)],
			['approach', 'x'.repeat(5001)],
			['outcome', 'x'.repeat(5001)],
		];
		for (const [field, value] of cases) {
			expect(
				projectSchema.safeParse({ ...valid, [field]: value }).success,
			).toBe(false);
		}
	});

	test('requires substantive story fields', () => {
		for (const field of ['challenge', 'approach', 'outcome'] as const) {
			expect(
				projectSchema.safeParse({ ...valid, [field]: 'Too short' }).success,
			).toBe(false);
		}
	});

	test('normalises one-per-line lists and drops empty lines', () => {
		const parsed = projectSchema.parse({
			...valid,
			services: [' Web development ', '', 'SEO', '  '],
			deliverables: ['Design\nBuild', '', ' Launch '],
		});
		expect(parsed.services).toEqual(['Web development', 'SEO']);
		expect(parsed.deliverables).toEqual(['Design\nBuild', 'Launch']);
	});

	test('drops empty image URLs from the gallery', () => {
		const parsed = projectSchema.parse({
			...valid,
			gallery: ['https://example.com/a.webp', '', 'https://example.com/b.webp'],
		});
		expect(parsed.gallery).toEqual([
			'https://example.com/a.webp',
			'https://example.com/b.webp',
		]);
	});
});
