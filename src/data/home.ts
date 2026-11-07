import {
	type Icon,
	IconBrandDocker,
	IconBrandFigma,
	IconBrandGithub,
	IconBrandNextjs,
	IconBrandNodejs,
	IconBrandNotion,
	IconBrandOpenai,
	IconBrandPython,
	IconBrandReact,
	IconBrandShopee,
	IconBrandSlack,
	IconBrandStripe,
	IconBrandTailwind,
	IconBrandTypescript,
	IconBrandVercel,
	IconBrandWordpress,
	IconBulb,
	IconCode,
	IconLayout2,
	IconLifebuoy,
	IconRocket,
} from '@tabler/icons-react';

export const process: { title: string; body: string; icon: Icon }[] = [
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

export const engagement = [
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

export const tech: { name: string; icon: Icon }[] = [
	{ name: 'React', icon: IconBrandReact },
	{ name: 'Next.js', icon: IconBrandNextjs },
	{ name: 'TypeScript', icon: IconBrandTypescript },
	{ name: 'Node.js', icon: IconBrandNodejs },
	{ name: 'Tailwind', icon: IconBrandTailwind },
	{ name: 'Shopify', icon: IconBrandShopee },
	{ name: 'WordPress', icon: IconBrandWordpress },
	{ name: 'Python', icon: IconBrandPython },
	{ name: 'OpenAI', icon: IconBrandOpenai },
	{ name: 'Stripe', icon: IconBrandStripe },
	{ name: 'Figma', icon: IconBrandFigma },
	{ name: 'Docker', icon: IconBrandDocker },
	{ name: 'GitHub', icon: IconBrandGithub },
	{ name: 'Vercel', icon: IconBrandVercel },
	{ name: 'Notion', icon: IconBrandNotion },
	{ name: 'Slack', icon: IconBrandSlack },
];

export const faqs = [
	{
		q: 'How much does a project cost?',
		a: 'It depends on scope. Tell us what you need and, after a short discovery call, we send a clear quote before any work starts.',
	},
	{
		q: 'How long does a project take?',
		a: 'A focused website can take a few weeks, while larger products take longer. We agree a timeline with you up front and share progress at each stage.',
	},
	{
		q: 'Can I combine several services?',
		a: 'Yes. Many clients start with a website, then add automation, marketing or AI later. One team handles all of it, so everything fits together.',
	},
	{
		q: 'Do you support what you build after launch?',
		a: 'Yes. We offer maintenance, monitoring, backups and continuous improvements on a monthly basis.',
	},
	{
		q: 'Do you work with early-stage startups?',
		a: 'Yes. We can help you validate the idea, build an MVP and plan what comes next.',
	},
];
