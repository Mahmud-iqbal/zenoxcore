import type { ChatLanguage } from '@/lib/chat';
import { absoluteUrl } from '@/lib/seo';
import { site } from '@/lib/site';
import type { ChatReply } from '@/server/chat-search';
import { normalize } from '@/server/chat-search';

type Intent = {
	triggers: string[];
	answer: string;
	answerBn: string;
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
			'সেবা',
			'সেবাসমূহ',
			'আপনাদের সেবা',
			'কী সেবা দেন',
		],
		answer:
			'We design and build websites, custom software and SaaS, AI assistants and agents, automation, and digital marketing, SEO and growth work — from strategy through launch and support.',
		answerBn:
			'আমরা ওয়েবসাইট, কাস্টম সফটওয়্যার ও SaaS, AI অ্যাসিসটেন্ট ও এজেন্ট, অটোমেশন, এবং ডিজিটাল মার্কেটিং, SEO ও গ্রোথের কাজ করি — পরিকল্পনা থেকে লঞ্চ ও সাপোর্ট পর্যন্ত।',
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
			'কাজ',
			'আমাদের কাজ',
			'প্রকল্প',
			'কেস স্টাডি',
		],
		answer:
			'Our work page has case studies and recent projects. Each one explains the challenge, what we built and the result.',
		answerBn:
			'আমাদের কাজের পেজে কেস স্টাডি এবং সাম্প্রতিক প্রকল্প আছে। প্রতিটিতে চ্যালেঞ্জ, আমরা যা তৈরি করেছি এবং ফলাফল ব্যাখ্যা করা আছে।',
		sources: [{ path: '/work', label: 'Case study · Our work' }],
	},
	{
		triggers: [
			'blog',
			'articles',
			'insights',
			'recent articles',
			'read your blog',
			'ব্লগ',
			'প্রবন্ধ',
			'আর্টিকেল',
		],
		answer:
			'We publish articles on web development, design, AI, automation and marketing. You can browse them all on the blog.',
		answerBn:
			'আমরা ওয়েব ডেভেলপমেন্ট, ডিজাইন, AI, অটোমেশন এবং মার্কেটিং নিয়ে প্রবন্ধ লিখি। ব্লগে সবগুলো পড়তে পারেন।',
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
			'যোগাযোগ',
			'কীভাবে যোগাযোগ করব',
			'ইমেইল',
			'ফোন',
		],
		answer: `The quickest way to reach us is the contact page, or email ${site.email}. Tell us what you need and a real person will reply.`,
		answerBn: `আমাদের সাথে যোগাযোগের সবচেয়ে দ্রুত উপায় হলো কন্টাক্ট পেজ, অথবা ${site.email} ইমেইল করুন। আপনার প্রয়োজন জানালে একজন মানুষ উত্তর দেবেন।`,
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
			'সম্পর্কে',
			'আপনারা কে',
			'আমাদের সম্পর্কে',
		],
		answer: `${site.name} is a digital agency for web development, custom software, AI, automation and digital marketing. We're a remote-first team working with clients worldwide.`,
		answerBn: `${site.name} একটি ডিজিটাল এজেন্সি — ওয়েব ডেভেলপমেন্ট, কাস্টম সফটওয়্যার, AI, অটোমেশন এবং ডিজিটাল মার্কেটিং। আমরা রিমোট-ফার্স্ট টিম এবং বিশ্বজুড়ে ক্লায়েন্টদের সাথে কাজ করি।`,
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
			'প্রশ্নোত্তর',
			'সাধারণ প্রশ্ন',
		],
		answer:
			'Our FAQ covers how we work together, the process, remote collaboration and other common questions.',
		answerBn:
			'আমাদের FAQ-এ কীভাবে একসাথে কাজ করি, প্রক্রিয়া, রিমোট কাজ এবং অন্যান্য সাধারণ প্রশ্নের উত্তর আছে।',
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
			'দাম',
			'মূল্য',
			'কত টাকা',
			'খরচ',
		],
		answer:
			"We don't publish prices on the site because it depends on the scope of the work. The contact page is the fastest way to get a quote.",
		answerBn:
			'আমরা সাইটে দাম প্রকাশ করি না, কারণ এটি কাজের পরিধির উপর নির্ভর করে। দ্রুত উদ্ধৃতির জন্য কন্টাক্ট পেজ ব্যবহার করুন।',
		sources: [{ path: '/contact', label: 'Contact · Ask for a quote' }],
	},
	{
		triggers: [
			'careers',
			'jobs',
			'are you hiring',
			'do you hire',
			'ক্যারিয়ার',
			'চাকরি',
			'নিয়োগ',
		],
		answer:
			"We don't post open roles on the site at the moment. If you'd like to introduce yourself, you can reach us through the contact page.",
		answerBn:
			'বর্তমানে সাইটে কোনো খোলা পদ প্রকাশিত নেই। নিজের পরিচয় দিতে চাইলে কন্টাক্ট পেজ থেকে আমাদের সাথে যোগাযোগ করুন।',
		sources: [{ path: '/contact', label: 'Contact · Get in touch' }],
	},
	{
		triggers: [
			'privacy',
			'privacy policy',
			'terms',
			'terms and conditions',
			'গোপনীয়তা',
			'শর্তাবলী',
		],
		answer: 'Our privacy policy and terms are published on the site.',
		answerBn: 'আমাদের গোপনীয়তা নীতি এবং শর্তাবলী সাইটে প্রকাশিত আছে।',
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
	answerBn: string;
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
	language: ChatLanguage = 'en',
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
		answer: language === 'bn' ? intent.answerBn : intent.answer,
		sources: intent.sources.map((source) =>
			typeof source === 'string'
				? { url: absoluteUrl(source), label: labelForPath(source) }
				: { url: absoluteUrl(source.path), label: source.label },
		),
		source: 'intent',
	};
}
