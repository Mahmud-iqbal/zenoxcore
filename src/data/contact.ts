export const directLines = [
	{
		label: 'Email',
		value: 'info@zenoxcore.com',
		href: 'mailto:info@zenoxcore.com',
		icon: 'mail' as const,
	},
	{
		label: 'Support',
		value: 'support@zenoxcore.com',
		href: 'mailto:support@zenoxcore.com',
		icon: 'lifebuoy' as const,
	},
	{
		label: 'Careers',
		value: 'careers@zenoxcore.com',
		href: 'mailto:careers@zenoxcore.com',
		icon: 'users' as const,
	},
];

export const nextSteps = [
	{
		title: 'We read your message',
		description:
			'A real person picks it up and works out who on the team can help best.',
	},
	{
		title: 'We reply with questions',
		description:
			'Expect a reply within one working day, with a few things to clarify.',
	},
	{
		title: 'We set up a discovery call',
		description:
			'If it is a fit, we talk it through and agree a clear next step. No pressure.',
	},
];

export const ctaItems = [
	{
		icon: 'mail' as const,
		label: 'info@zenoxcore.com',
		href: 'mailto:info@zenoxcore.com',
	},
	{ icon: 'clock' as const, label: 'Mon – Fri · 9am – 6pm' },
	{ icon: 'world' as const, label: 'Remote-first, working across time zones' },
];

export const budgetOptions = [
	{ value: 'under-5k', label: 'Under $5,000' },
	{ value: '5k-15k', label: '$5,000 – $15,000' },
	{ value: '15k-50k', label: '$15,000 – $50,000' },
	{ value: '50k-plus', label: '$50,000+' },
	{ value: 'not-sure', label: 'Not sure yet' },
];

export const serviceOptions = [
	{ value: 'web-development', label: 'Web development' },
	{ value: 'custom-software', label: 'Custom software & SaaS' },
	{ value: 'ai', label: 'AI services' },
	{ value: 'automation', label: 'Automation' },
	{ value: 'marketing', label: 'Digital marketing' },
	{ value: 'seo', label: 'SEO & growth' },
	{ value: 'other', label: 'Something else' },
];

/** Map a service catalogue slug to the contact form's interest value. */
const serviceSlugToOption: Record<string, string> = {
	'web-development': 'web-development',
	'custom-software-saas': 'custom-software',
	'ai-services': 'ai',
	'automation-services': 'automation',
	'digital-marketing': 'marketing',
	'seo-growth': 'seo',
	advertising: 'marketing',
	'operations-systems': 'automation',
	consulting: 'other',
	'research-services': 'other',
	'support-maintenance': 'other',
};

export const contactServiceForSlug = (slug: string): string =>
	serviceSlugToOption[slug] ?? 'other';

export const isServiceOption = (value: unknown): value is string =>
	typeof value === 'string' && serviceOptions.some((o) => o.value === value);
