import { absoluteUrl } from '@/lib/seo';
import { site } from '@/lib/site';
import type { ChatReply } from '@/server/chat-search';
import { normalize } from '@/server/chat-search';

type Intent = {
	triggers: string[];
	answer: string;
	sources: { path: string; label: string }[];
};

/**
 * Hand-written answers for the questions visitors ask most. These are matched
 * on the whole normalised question, so an unrelated question containing the
 * word "services" still falls through to the search index.
 */
const INTENTS: Intent[] = [
	{
		triggers: [
			'services',
			'service',
			'your services',
			'what services do you offer',
			'what services do you provide',
			'what do you offer',
			'what do you do',
			'what can you do',
			'capabilities',
			'what do you specialize in',
		],
		answer:
			'We design and build websites, custom software and SaaS, AI assistants and agents, automation, and digital marketing, SEO and growth work — from strategy through launch and support.',
		sources: [{ path: '/services', label: 'Service · All services' }],
	},
	{
		triggers: [
			'work',
			'your work',
			'portfolio',
			'projects',
			'case studies',
			'show me your work',
			'show me your recent work',
			'what have you built',
		],
		answer:
			'Our work page has case studies and recent projects. Each one explains the challenge, what we built and the result.',
		sources: [{ path: '/work', label: 'Case study · Our work' }],
	},
	{
		triggers: [
			'blog',
			'articles',
			'insights',
			'recent articles',
			'read your blog',
		],
		answer:
			'We publish articles on web development, design, AI, automation and marketing. You can browse them all on the blog.',
		sources: [{ path: '/blog', label: 'Article · Blog' }],
	},
	{
		triggers: [
			'contact',
			'contact you',
			'how can i contact you',
			'how do i reach you',
			'get in touch',
			'email',
			'phone',
			'reach out',
		],
		answer: `The quickest way to reach us is the contact page, or email ${site.email}. Tell us what you need and a real person will reply.`,
		sources: [{ path: '/contact', label: 'Contact · Contact us' }],
	},
	{
		triggers: [
			'about',
			'about you',
			'who are you',
			'about your company',
			'your team',
			'who are your team',
			'where are you based',
			'are you remote',
		],
		answer: `${site.name} is a digital agency for web development, custom software, AI, automation and digital marketing. We're a remote-first team working with clients worldwide.`,
		sources: [
			{ path: '/about', label: 'About · Our story' },
			{ path: '/faq', label: 'FAQ · Working together' },
		],
	},
	{
		triggers: [
			'faq',
			'faqs',
			'your faqs',
			'common questions',
			'frequently asked questions',
		],
		answer:
			'Our FAQ covers how we work together, the process, remote collaboration and other common questions.',
		sources: [{ path: '/faq', label: 'FAQ · Common questions' }],
	},
	{
		triggers: [
			'pricing',
			'price',
			'prices',
			'cost',
			'how much does it cost',
			'how much do you charge',
			'what are your rates',
			'budget',
			'do you have fixed prices',
		],
		answer:
			"We don't publish prices on the site because it depends on the scope of the work. The contact page is the fastest way to get a quote.",
		sources: [{ path: '/contact', label: 'Contact · Ask for a quote' }],
	},
	{
		triggers: ['careers', 'jobs', 'are you hiring', 'do you hire'],
		answer:
			"We don't post open roles on the site at the moment. If you'd like to introduce yourself, you can reach us through the contact page.",
		sources: [{ path: '/contact', label: 'Contact · Get in touch' }],
	},
	{
		triggers: ['privacy', 'privacy policy', 'terms', 'terms and conditions'],
		answer: 'Our privacy policy and terms are published on the site.',
		sources: [
			{ path: '/privacy', label: 'Legal · Privacy' },
			{ path: '/terms', label: 'Legal · Terms' },
		],
	},
];

/** A dashboard-editable override for one of the curated answers. */
export type ChatIntentOverride = {
	name: string;
	triggers: string[];
	answer: string;
	sources: string[];
	enabled: boolean;
};

/** Built-in answers, used until an admin overrides them in the dashboard. */
export const DEFAULT_INTENTS = INTENTS.map((intent, index) => ({
	name: `default-${index + 1}`,
	enabled: true,
	...intent,
}));

function labelForPath(path: string): string {
	const slug = path.split('/').filter(Boolean).pop() ?? 'home';
	return slug
		.replace(/[-_]/g, ' ')
		.replace(/\b\w/g, (character) => character.toUpperCase());
}

/**
 * Return a curated reply for an exact, common question — otherwise null.
 * Dashboard overrides win over built-ins; disabled overrides hide them.
 */
export function findIntent(
	question: string,
	overrides: ChatIntentOverride[] = [],
): ChatReply | null {
	const query = normalize(question);
	const byName = new Map(overrides.map((item) => [item.name, item]));
	const active = [
		...overrides.filter((item) => item.enabled),
		...DEFAULT_INTENTS.filter(
			(item) => byName.get(item.name)?.enabled !== false,
		),
	];
	const intent = active.find((item) =>
		item.triggers.some((trigger) => normalize(trigger) === query),
	);
	if (!intent) return null;
	return {
		answer: intent.answer,
		sources: intent.sources.map((source) =>
			typeof source === 'string'
				? { url: absoluteUrl(source), label: labelForPath(source) }
				: { url: absoluteUrl(source.path), label: source.label },
		),
		source: 'intent',
	};
}
