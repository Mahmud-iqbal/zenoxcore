import { describe, expect, test } from 'bun:test';
import { detectChatLanguage } from '@/lib/chat';
import { absoluteUrl } from '@/lib/seo';
import { site } from '@/lib/site';
import { findIntent } from '@/server/chat-intents';
import {
	buildChunks,
	buildIndex,
	type ChatChunk,
	chunkReference,
	expandTerms,
	labelFromChunk,
	localFind,
	search,
	tokenize,
	wasUnanswered,
} from '@/server/chat-search';

const siteIndex = () => buildIndex(buildChunks(''));

describe('tokenize', () => {
	test('keeps apostrophes and drops punctuation', () => {
		expect(tokenize("What's AI?")).toEqual(["what's", 'ai']);
	});
});

describe('chunkReference', () => {
	test('keeps article subheadings inside their article chunk', () => {
		const reference = [
			'# Test reference',
			'',
			'## Contact',
			'- Email: info@example.com',
			`Source: ${site.url}/contact`,
			'',
			'## Articles',
			'### AI guide',
			'First paragraph',
			'### More detail',
			'Still inside the article',
			`Source: ${site.url}/blog/ai-guide`,
			'',
		].join('\n');

		const chunks = chunkReference(reference);
		const article = chunks.find((chunk) => chunk.title === 'AI guide');

		expect(chunks.map((chunk) => chunk.title)).toContain('Contact');
		expect(article?.section).toBe('Articles');
		expect(article?.source).toBe(absoluteUrl('/blog/ai-guide'));
		expect(article?.text).toContain('More detail');
		expect(article?.text).toContain('Still inside the article');
	});
});

describe('search', () => {
	test('ranks the Services page for a services question', () => {
		const results = search(siteIndex(), 'what services do you offer');
		expect(results[0]?.source).toBe(absoluteUrl('/services'));
	});

	test('a short titled page beats a long body repeating the term', () => {
		const longArticle: ChatChunk = {
			title: 'Articles — Some long guide',
			section: 'Articles',
			source: absoluteUrl('/blog/long-guide'),
			text: [
				`Source: ${absoluteUrl('/blog/long-guide')}`,
				'services services services '.repeat(60),
			].join('\n'),
			publishedAt: new Date().toISOString(),
		};
		const results = search(
			buildIndex([longArticle, ...buildChunks('')]),
			'services',
		);
		expect(results[0]?.source).toBe(absoluteUrl('/services'));
	});

	test('returns one result per page', () => {
		const chunks: ChatChunk[] = [
			{
				title: 'Work — Alpha project',
				section: 'Work',
				source: absoluteUrl('/work'),
				text: `Source: ${absoluteUrl('/work')}\nAutomation case study`,
			},
			{
				title: 'Work — Beta project',
				section: 'Work',
				source: absoluteUrl('/work'),
				text: `Source: ${absoluteUrl('/work')}\nAutomation case study`,
			},
		];
		const results = search(buildIndex(chunks), 'automation case study');
		expect(results).toHaveLength(1);
	});

	test('ignores question words when matching', () => {
		const results = search(siteIndex(), 'how can i contact you');
		expect(results[0]?.source).toBe(absoluteUrl('/contact'));
	});
});

describe('localFind', () => {
	test('offers contact and starting pages when nothing matches', () => {
		const reply = localFind(search(siteIndex(), 'zzzqqq xyzzy'));
		expect(reply.sources).toHaveLength(4);
		expect(reply.sources.map((source) => source.url)).toContain(
			absoluteUrl('/contact'),
		);
	});
});

describe('labelFromChunk', () => {
	test('adds a short type prefix and truncates long headlines', () => {
		const label = labelFromChunk({
			title:
				'Articles — Lead Generation for Small and Mid-Size Businesses: The Complete Guide',
			section: 'Articles',
			source: absoluteUrl('/blog/lead-generation'),
			text: '',
		});
		expect(label.startsWith('Article · ')).toBe(true);
		expect(label.length).toBeLessThan(60);
	});
});

describe('findIntent', () => {
	test('answers the common services question directly', () => {
		const reply = findIntent('What services do you offer?');
		expect(reply?.sources[0]?.url).toBe(absoluteUrl('/services'));
		expect(reply?.answer).toContain('websites');
	});

	test('does not invent prices', () => {
		const reply = findIntent('How much does it cost?');
		expect(reply?.answer).toContain("don't publish prices");
		expect(reply?.sources[0]?.url).toBe(absoluteUrl('/contact'));
	});

	test('leaves specific questions to search', () => {
		expect(findIntent('Find an article about AI')).toBeNull();
	});

	test('answers a Bangla question in Bangla', () => {
		const reply = findIntent('সেবা', 'bn');
		expect(reply?.answer).toContain('আমরা');
		expect(reply?.sources[0]?.url).toBe(absoluteUrl('/services'));
	});
});

describe('Bangla support', () => {
	test('detects Bangla script and defaults to English', () => {
		expect(detectChatLanguage('সেবা দেন?')).toBe('bn');
		expect(detectChatLanguage('What services do you offer?')).toBe('en');
	});

	test('expands Bangla terms to English search terms', () => {
		expect(expandTerms(['ব্লগ'])).toContain('blog');
		expect(expandTerms(['সেবা'])).toContain('services');
	});

	test('tokenizes Bangla text', () => {
		expect(tokenize('আমাদের সেবা')).toContain('সেবা');
	});

	test('marks Bangla no-match answers as unanswered', () => {
		const reply = localFind([], 'bn');
		expect(reply.unanswered).toBe(true);
		expect(reply.answer).toContain('পাইনি');
	});
});

describe('content-gap detection', () => {
	test('curated answers are never content gaps', () => {
		const reply = findIntent('What services do you offer?') ?? {
			answer: '',
			sources: [],
		};
		expect(wasUnanswered(true, reply, [])).toBe(false);
	});

	test('a no-match reply is a content gap', () => {
		const reply = localFind([]);
		expect(wasUnanswered(false, reply, [])).toBe(true);
	});

	test('a matched search is not a content gap', () => {
		const chunk: ChatChunk = {
			title: 'Services — Web development',
			section: 'Services',
			source: absoluteUrl('/services'),
			text: 'Web development services',
		};
		expect(wasUnanswered(false, localFind([chunk]), [chunk])).toBe(false);
	});

	test('FAQ chunks keep their /faq source', () => {
		const reference = [
			'## Frequently asked questions',
			'### Working together',
			'How do we work?',
			`Source: ${absoluteUrl('/faq')}`,
		].join('\n');
		const chunk = chunkReference(reference).find(
			(item) => item.title === 'Working together',
		);
		expect(chunk?.source).toBe(absoluteUrl('/faq'));
	});
});
