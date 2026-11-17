import {
	type Icon,
	IconApps,
	IconBriefcase,
	IconBuildingStore,
	IconBulb,
	IconCode,
	IconHeartbeat,
	IconMessages,
	IconRocket,
	IconSchool,
	IconShieldCheck,
	IconShoppingCart,
	IconUsersGroup,
} from '@tabler/icons-react';

export type Value = {
	title: string;
	body: string;
	shortBody?: string;
	icon: Icon;
};

export const values: Value[] = [
	{
		title: 'We ship, not just show',
		body: 'A good-looking mockup is not the goal. Working, live and measurable is. Every decision is judged by whether it helps the work go out and perform.',
		shortBody:
			'A good-looking mockup is not the goal. Working, live and measurable is.',
		icon: IconRocket,
	},
	{
		title: 'One team, end to end',
		body: 'Design, development, automation, marketing and support under one roof, so nothing gets lost between handoffs.',
		shortBody:
			'Design, development, automation and support under one roof. Nothing gets lost between handoffs.',
		icon: IconUsersGroup,
	},
	{
		title: 'Plain, honest communication',
		body: 'You get straight answers, clear scopes and regular updates. We reply to every enquiry, usually within a working day.',
		shortBody:
			'Straight answers, clear scopes and regular updates. We reply to every enquiry.',
		icon: IconMessages,
	},
	{
		title: 'We look after what we build',
		body: 'Launch is a milestone, not the end. We offer maintenance, monitoring and continuous improvement so things keep working.',
		shortBody:
			'Launch is a milestone, not the end. We keep things secure, fast and improving.',
		icon: IconShieldCheck,
	},
	{
		title: 'Curious by default',
		body: 'We ask awkward questions early. Understanding the real problem is faster and cheaper than building the wrong thing beautifully.',
		icon: IconBulb,
	},
	{
		title: 'You own the outcome',
		body: 'Clean code, documented decisions and full access to every account. Nothing we build is held hostage by us.',
		icon: IconCode,
	},
];

/** Condensed value cards for the homepage, derived from the full values list. */
export const homeValues = values
	.filter((value): value is Value & { shortBody: string } =>
		Boolean(value.shortBody),
	)
	.map(({ title, shortBody, icon }) => ({ title, body: shortBody, icon }));

export type Milestone = { year: string; title: string; body: string };

export const milestones: Milestone[] = [
	{
		year: '2017',
		title: 'The first project',
		body: 'Two people, one website and a belief that the work should keep working after launch.',
	},
	{
		year: '2019',
		title: 'ZenoxCore begins',
		body: 'We made it official: a small studio focused on building things that actually perform.',
	},
	{
		year: '2021',
		title: 'First full product build',
		body: 'We moved beyond websites into custom software, taking on our first end-to-end product.',
	},
	{
		year: '2023',
		title: 'AI and automation',
		body: 'We added AI agents and workflow automation to help clients remove the repetitive work.',
	},
	{
		year: '2024',
		title: 'Growth and support',
		body: 'SEO, paid media and ongoing care became part of the offering, so clients could grow and maintain in one place.',
	},
	{
		year: '2025',
		title: 'A fuller team',
		body: 'Design, engineering and growth came together under one roof, so nothing gets lost in handoffs.',
	},
	{
		year: '2026',
		title: 'Where we are now',
		body: 'A focused team of specialists, still guided by the same principle: ship work that makes a difference.',
	},
];

export type WorkStep = { title: string; body: string };

export const workSteps: WorkStep[] = [
	{
		title: 'Understand',
		body: 'We learn the business, the audience and what is actually getting in the way.',
	},
	{
		title: 'Shape',
		body: 'We agree a clear scope, timeline and price before any work begins.',
	},
	{
		title: 'Build',
		body: 'We work in visible stages, with a working demo you can review every week.',
	},
	{
		title: 'Stay',
		body: 'After launch we monitor, maintain and keep improving what we built together.',
	},
];

export const industries: { title: string; body: string; icon: Icon }[] = [
	{
		title: 'Professional services',
		body: 'Consultancies, agencies and firms that sell expertise and need the website to prove it.',
		icon: IconBriefcase,
	},
	{
		title: 'Health & wellness',
		body: 'Clinics and practices where trust, clarity and a smooth booking path matter most.',
		icon: IconHeartbeat,
	},
	{
		title: 'Retail & e-commerce',
		body: 'Brands that need a storefront which loads fast and turns visitors into customers.',
		icon: IconShoppingCart,
	},
	{
		title: 'Education',
		body: 'Academies and training providers with complex programmes and lots of questions to answer.',
		icon: IconSchool,
	},
	{
		title: 'Property & interiors',
		body: 'Studios and property businesses where strong visuals have to work alongside clear enquiries.',
		icon: IconBuildingStore,
	},
	{
		title: 'Startups & tech',
		body: 'Early teams that need to validate, launch an MVP and work out what comes next.',
		icon: IconApps,
	},
];

export const boundaries: { title: string; body: string }[] = [
	{
		title: 'No black-box retainers',
		body: 'You get regular updates, visible work and a clear record of what we shipped each month.',
	},
	{
		title: 'No code lock-in',
		body: 'You own the code, the accounts and the domain. Leaving us should never cost you your website.',
	},
	{
		title: 'No vanity metrics',
		body: 'We report on enquiries, sales and time saved — not impressions that mean nothing to your business.',
	},
	{
		title: 'No surprise invoices',
		body: 'Scope, timeline and price are agreed before we start. Anything new gets discussed first.',
	},
];
