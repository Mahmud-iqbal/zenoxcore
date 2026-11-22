import { describe, expect, test } from 'bun:test';
import {
	calculateSeoScore,
	type ScoreInput,
} from '@/components/pages/blog/seo-score';

const base: ScoreInput = {
	title: 'A Practical Guide to Web Performance for Growing Teams',
	slug: 'web-performance-guide',
	excerpt:
		'A short, practical overview of the performance work that actually moves the needle.',
	body: '## Introduction\n\nWeb performance matters for growing teams and their customers.',
	tags: ['performance', 'web', 'growth'],
	coverImage: 'https://www.zenoxcore.com/og.png',
	coverImageAlt: 'Performance dashboard',
	focusKeyword: 'performance',
	metaTitle: 'Web Performance: A Practical Guide for Growing Teams',
	metaDescription:
		'Learn the small set of performance changes that make the biggest difference for growing product teams.',
	canonicalUrl: '',
	ogImage: '',
	shortAnswer: 'Focus on the few changes your users actually feel.',
	keyTakeaways: ['Measure first', 'Fix the biggest win'],
	faqs: [{ q: 'Where do I start?', a: 'Measure first.' }],
	speakable: true,
	authorName: 'ZenoxCore',
	authorRole: 'Studio',
	authorCredentials: '',
	authorSameAs: [],
	reviewedBy: '',
	reviewedAt: '',
	sources: [],
};

describe('calculateSeoScore', () => {
	test('group scores add up to the total score', () => {
		const result = calculateSeoScore(base);
		const sum = result.groups.reduce((total, group) => total + group.score, 0);

		expect(result.score).toBe(Math.min(100, sum));
	});

	test('all check points are integers', () => {
		const result = calculateSeoScore(base);
		for (const group of result.groups) {
			for (const item of group.checks) {
				expect(Number.isInteger(item.points)).toBe(true);
			}
		}
	});

	test('scores excerpt and canonical fields', () => {
		const ids = calculateSeoScore(base).groups.flatMap((group) =>
			group.checks.map((item) => item.id),
		);

		expect(ids).toContain('excerpt');
		expect(ids).toContain('canonical');
	});
});
