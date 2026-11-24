import {
	type Icon,
	IconBulb,
	IconChartBar,
	IconCode,
	IconLayout2,
	IconLifebuoy,
	IconRobot,
	IconRocket,
	IconSettingsAutomation,
	IconWorld,
} from '@tabler/icons-react';
import { getCategory } from '@/data/services';

/* -------------------------------------------------------------------------- */
/* Hero                                                                       */
/* -------------------------------------------------------------------------- */

export const heroServices: { label: string; icon: Icon }[] = [
	{ label: 'Websites', icon: IconWorld },
	{ label: 'Analytics', icon: IconChartBar },
	{ label: 'AI agents', icon: IconRobot },
	{ label: 'Automation', icon: IconSettingsAutomation },
];

/* -------------------------------------------------------------------------- */
/* Services — identity comes from the canonical service catalogue             */
/* -------------------------------------------------------------------------- */

const SERVICE_CARDS = [
	{
		slug: 'web-development',
		blurb: 'Fast, sharp websites that turn visitors into customers.',
		points: ['Business websites', 'Landing pages', 'E-commerce'],
	},
	{
		slug: 'custom-software-saas',
		blurb: 'Products and internal systems built around your workflow.',
		points: ['MVP development', 'CRMs & portals', 'API integrations'],
	},
	{
		slug: 'ai-services',
		blurb: 'Chatbots and agents that answer, qualify and write for you.',
		points: ['Website chatbots', 'Sales agents', 'Content generation'],
	},
	{
		slug: 'automation-services',
		blurb: 'Hand repetitive work to systems that never forget a step.',
		points: ['Workflow automation', 'Lead tracking', 'Email sequences'],
	},
	{
		slug: 'digital-marketing',
		blurb: 'Content and campaigns that give people a reason to care.',
		points: ['Social media', 'Copywriting', 'Brand identity'],
	},
	{
		slug: 'seo-growth',
		blurb: 'Get found on search, then turn traffic into revenue.',
		points: ['Technical SEO', 'Conversion optimisation', 'Analytics'],
	},
] as const;

export const homeServiceCards = SERVICE_CARDS.map(({ slug, blurb, points }) => {
	const category = getCategory(slug);
	if (!category) throw new Error(`Unknown service card slug: ${slug}`);
	return {
		slug: category.slug,
		title: category.name,
		icon: category.icon,
		blurb,
		points: [...points],
	};
});

/* -------------------------------------------------------------------------- */
/* Values, process, engagement                                                 */
/* -------------------------------------------------------------------------- */

export const homePromises = [
	'Fixed scope and price, agreed up front',
	'A working demo every week, not a status email',
	'You own the code, the accounts and the domain',
];

export const homeProcessSteps: { title: string; body: string; icon: Icon }[] = [
	{
		title: 'Discover',
		body: 'We learn your goals, customers and constraints.',
		icon: IconBulb,
	},
	{
		title: 'Design',
		body: 'We shape the structure, look and flow with you.',
		icon: IconLayout2,
	},
	{
		title: 'Build',
		body: 'We deliver in stages you can review as we go.',
		icon: IconCode,
	},
	{
		title: 'Launch',
		body: 'We test, ship and make sure everything works.',
		icon: IconRocket,
	},
	{
		title: 'Support',
		body: 'We stay on to maintain, fix and improve.',
		icon: IconLifebuoy,
	},
];

export const engagementOptions = [
	{
		value: 'project',
		label: 'Project',
		title: 'A defined piece of work with a clear finish line',
		description:
			'Best when you know what you need built. You get a scope, a timeline and a quote before we start.',
		points: [
			'Fixed scope agreed up front',
			'Reviews at each stage',
			'Handover and launch support included',
		],
		bestFor: 'New websites, product builds, rebuilds and one-off automations.',
	},
	{
		value: 'retainer',
		label: 'Monthly retainer',
		title: 'A team on call for ongoing work',
		description:
			'Best when the work never really stops. Agree a monthly scope and we keep improving things.',
		points: [
			'Predictable monthly commitment',
			'Maintenance, fixes and new features',
			'Reporting on what we shipped',
		],
		bestFor: 'Growth work, marketing, support and continuous improvements.',
	},
];
