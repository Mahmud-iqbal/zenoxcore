import { describe, expect, test } from 'bun:test';
import { parseModelReply } from '@/server/chat-model';
import type { ChatChunk } from '@/server/chat-search';

const chunks: ChatChunk[] = [
	{
		title: 'Services',
		section: 'Services',
		text: 'We build websites.',
		source: 'https://www.zenoxcore.com/services',
	} as ChatChunk,
	{
		title: 'Contact',
		section: 'Contact',
		text: 'Get in touch.',
		source: 'https://www.zenoxcore.com/contact',
	} as ChatChunk,
];

describe('parseModelReply', () => {
	test('keeps a grounded answer unchanged', () => {
		const reply = parseModelReply(
			JSON.stringify({
				answer: 'We build websites [1].',
				sources: ['https://www.zenoxcore.com/services'],
			}),
			chunks,
		);

		expect(reply.answer).toBe('We build websites [1].');
		expect(reply.sources.map((source) => source.url)).toEqual([
			'https://www.zenoxcore.com/services',
		]);
		expect(reply.unverified).toBeUndefined();
	});

	test('marks fabricated URLs as unverified and drops them', () => {
		const reply = parseModelReply(
			JSON.stringify({
				answer: 'See https://evil.example [1].',
				sources: ['https://evil.example'],
			}),
			chunks,
		);

		expect(reply.unverified).toBe(true);
		expect(
			reply.sources.every((source) =>
				source.url.startsWith('https://www.zenoxcore.com'),
			),
		).toBe(true);
	});

	test('removes citations with no matching source', () => {
		const reply = parseModelReply(
			JSON.stringify({ answer: 'Claim [7] here.', sources: [] }),
			chunks,
		);

		expect(reply.answer).not.toContain('[7]');
	});

	test('caps length and strips control characters', () => {
		const reply = parseModelReply(
			JSON.stringify({ answer: `ok\u0000${'x'.repeat(2000)}`, sources: [] }),
			chunks,
		);

		expect(reply.answer.length).toBeLessThanOrEqual(1200);
		expect(reply.answer).not.toContain('\u0000');
	});
});
