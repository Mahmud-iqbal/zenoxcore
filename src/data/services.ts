import {
	type Icon,
	IconChartLine,
	IconCode,
	IconCompass,
	IconLifebuoy,
	IconRobot,
	IconSearch,
	IconSettingsAutomation,
	IconSitemap,
	IconSpeakerphone,
	IconTarget,
	IconWorld,
} from '@tabler/icons-react';

export type ServiceGroup = { title?: string; items: string[] };
export type ServiceCategory = {
	slug: string;
	name: string;
	icon: Icon;
	blurb: string;
	outcomes: string[];
	groups: ServiceGroup[];
};

export const SERVICE_ICONS = {
	world: IconWorld,
	code: IconCode,
	robot: IconRobot,
	automation: IconSettingsAutomation,
	speakerphone: IconSpeakerphone,
	search: IconSearch,
	target: IconTarget,
	sitemap: IconSitemap,
	compass: IconCompass,
	chartLine: IconChartLine,
	lifebuoy: IconLifebuoy,
} as const;

export type ServiceIconKey = keyof typeof SERVICE_ICONS;

export function serviceIconKey(icon: Icon): ServiceIconKey {
	const entry = Object.entries(SERVICE_ICONS).find(
		([, component]) => component === icon,
	);
	if (!entry) throw new Error('Unsupported service icon');
	return entry[0] as ServiceIconKey;
}

export function serviceIcon(iconKey: ServiceIconKey): Icon {
	return SERVICE_ICONS[iconKey];
}

// Services marked "High" priority in the service sheet.
export const MOST_REQUESTED = new Set([
	'Corporate Website',
	'Company Website',
	'Portfolio Website',
	'Sales Landing Page',
	'Lead Generation Page',
	'Shopify Store',
	'WooCommerce Store',
	'Support & Updates',
	'MVP Development',
	'Full Product Development',
	'Analytics Dashboard',
	'Custom CRM',
	'Customer Portal',
	'Team Management System',
	'API Integrations',
]);

export const categories: ServiceCategory[] = [
	{
		slug: 'web-development',
		name: 'Web Development',
		icon: IconWorld,
		blurb:
			'Websites that load fast, look sharp and turn visitors into customers.',
		outcomes: [
			'Fast, mobile-ready pages',
			'Built to turn visitors into leads',
			'Easy for your team to update',
		],
		groups: [
			{
				title: 'Business websites',
				items: ['Corporate Website', 'Company Website', 'Portfolio Website'],
			},
			{
				title: 'Landing pages',
				items: ['Sales Landing Page', 'Lead Generation Page'],
			},
			{ title: 'E-commerce', items: ['Shopify Store', 'WooCommerce Store'] },
			{
				title: 'Portals, redesign & upkeep',
				items: ['Member Portal', 'UI Modernization', 'Support & Updates'],
			},
		],
	},
	{
		slug: 'custom-software-saas',
		name: 'Custom Software & SaaS',
		icon: IconCode,
		blurb:
			'Products and internal systems built around the way your business works.',
		outcomes: [
			'Scoped around your workflow',
			'Launch an MVP, then grow it',
			'Clean integrations with your tools',
		],
		groups: [
			{
				title: 'SaaS development',
				items: ['MVP Development', 'Full Product Development'],
			},
			{
				title: 'Business systems',
				items: [
					'Custom CRM',
					'Custom ERP',
					'Analytics Dashboard',
					'Customer Portal',
					'Team Management System',
				],
			},
			{
				title: 'Platforms & APIs',
				items: ['Appointment System', 'API Integrations', 'Process Management'],
			},
		],
	},
	{
		slug: 'ai-services',
		name: 'AI Services',
		icon: IconRobot,
		blurb:
			'Chatbots, assistants and agents that answer, qualify and write for you.',
		outcomes: [
			'Answers customers around the clock',
			'Qualifies leads before your team steps in',
			'Trained on your own knowledge',
		],
		groups: [
			{ title: 'Chatbots', items: ['Website Chatbot', 'WhatsApp Bot'] },
			{
				title: 'Assistants',
				items: ['Business Assistant', 'Research Assistant'],
			},
			{
				title: 'Agents',
				items: ['Sales Agent', 'Support Agent', 'Voice Agent'],
			},
			{
				title: 'Automation & content',
				items: [
					'Email Automation',
					'Lead Qualification',
					'Customer Support',
					'Internal Knowledge System',
					'Content Generation',
				],
			},
		],
	},
	{
		slug: 'automation-services',
		name: 'Automation Services',
		icon: IconSettingsAutomation,
		blurb: 'Hand repetitive work to systems that never forget a step.',
		outcomes: [
			'Fewer manual handoffs',
			'Leads and tasks tracked automatically',
			'Your tools talking to each other',
		],
		groups: [
			{
				items: [
					'Workflow Automation',
					'CRM Automation',
					'Sales Automation',
					'Marketing Automation',
					'Lead Tracking Automation',
					'Email Sequence Automation',
					'Task Automation',
					'Form Automation',
					'Data Automation',
					'Business Process Automation',
				],
			},
		],
	},
	{
		slug: 'digital-marketing',
		name: 'Digital Marketing',
		icon: IconSpeakerphone,
		blurb:
			'Content, campaigns and brand work that give people a reason to care.',
		outcomes: [
			'One consistent voice across channels',
			'Content planned and published for you',
			'Reports that show what worked',
		],
		groups: [
			{
				title: 'Social media',
				items: [
					'Social Media Management',
					'Content Calendar Planning',
					'Community Management',
					'Influencer Marketing',
				],
			},
			{
				title: 'Content',
				items: [
					'Blog & Article Writing',
					'Copywriting',
					'Video Content Production',
					'Case Studies & Whitepapers',
				],
			},
			{
				title: 'Email',
				items: [
					'Newsletter Campaigns',
					'Cold Email Outreach',
					'Drip Campaigns',
				],
			},
			{
				title: 'LinkedIn',
				items: [
					'LinkedIn Profile & Page Optimization',
					'LinkedIn Lead Generation',
				],
			},
			{
				title: 'Brand & reputation',
				items: [
					'Brand Identity Design',
					'Brand Strategy & Positioning',
					'Review & Reputation Management',
				],
			},
			{
				title: 'Performance',
				items: ['Campaign Reporting & Analytics', 'A/B Testing'],
			},
		],
	},
	{
		slug: 'seo-growth',
		name: 'SEO & Growth',
		icon: IconSearch,
		blurb: 'Get found on search, then turn that traffic into revenue.',
		outcomes: [
			'Technical issues found and fixed',
			'More local and organic visibility',
			'Traffic tracked through to conversions',
		],
		groups: [
			{
				items: [
					'Technical SEO',
					'Local SEO',
					'On Page SEO',
					'Off Page SEO',
					'SEO Audit',
					'Lead Generation',
					'Conversion Optimization',
					'Funnel Optimization',
					'Analytics Setup',
					'Growth Consulting',
				],
			},
		],
	},
	{
		slug: 'advertising',
		name: 'Advertising',
		icon: IconTarget,
		blurb: 'Paid campaigns managed for leads and sales, not just clicks.',
		outcomes: [
			'Campaigns built around leads and sales',
			'Retarget visitors who did not convert',
			'Spend tracked against results',
		],
		groups: [
			{
				items: [
					'Google Ads',
					'Meta Ads',
					'Facebook Ads',
					'Instagram Ads',
					'YouTube Ads',
					'Remarketing Campaigns',
					'Lead Generation Campaigns',
					'Conversion Campaigns',
				],
			},
		],
	},
	{
		slug: 'operations-systems',
		name: 'Operations Systems',
		icon: IconSitemap,
		blurb: 'Clear processes and the tools to run them, set up properly once.',
		outcomes: [
			'Processes written down and repeatable',
			'Tools set up the way your team works',
			'Less reliance on any one person',
		],
		groups: [
			{
				items: [
					'CRM Setup',
					'ERP Setup',
					'SOP Development',
					'Process Documentation',
					'Team Workflow Design',
					'Internal Systems Design',
					'Operational Optimization',
					'Business Systems Setup',
					'Project Management Systems',
					'Client Management Systems',
				],
			},
		],
	},
	{
		slug: 'consulting',
		name: 'Consulting',
		icon: IconCompass,
		blurb: 'Straight advice on strategy, technology and where to invest next.',
		outcomes: [
			'A clear roadmap, not a slide deck',
			'Honest advice on build versus buy',
			'Priorities ranked by impact',
		],
		groups: [
			{
				items: [
					'Business Strategy',
					'Digital Transformation',
					'Automation Roadmap',
					'AI Adoption Strategy',
					'SaaS Strategy',
					'Product Strategy',
					'Technology Consulting',
					'Process Consulting',
					'Startup Consulting',
					'Growth Strategy',
				],
			},
		],
	},
	{
		slug: 'research-services',
		name: 'Research Services',
		icon: IconChartLine,
		blurb: 'Evidence to back your next decision before you spend on it.',
		outcomes: [
			'Decisions backed by evidence',
			'Competitors and customers mapped',
			'Opportunities sized before you invest',
		],
		groups: [
			{
				items: [
					'Market Research',
					'Competitor Analysis',
					'Product Validation',
					'Industry Research',
					'Business Intelligence',
					'Trend Analysis',
					'Customer Research',
					'Opportunity Analysis',
					'Strategic Research',
					'AI Research',
				],
			},
		],
	},
	{
		slug: 'support-maintenance',
		name: 'Support & Maintenance',
		icon: IconLifebuoy,
		blurb: 'We keep what we build secure, fast and running.',
		outcomes: [
			'Issues caught before customers see them',
			'Regular backups and security checks',
			'Monthly reports on health and speed',
		],
		groups: [
			{
				items: [
					'Website Maintenance',
					'Software Maintenance',
					'Server Monitoring',
					'Security Monitoring',
					'Backup Management',
					'Performance Optimization',
					'Hosting Management',
					'Monthly Reports',
					'Technical Support',
					'Continuous Improvements',
				],
			},
		],
	},
];

export const getCategory = (slug: string) =>
	categories.find((c) => c.slug === slug);

export const flatItems = (c: ServiceCategory) =>
	c.groups.flatMap((g) => g.items);

export const hasPopular = (c: ServiceCategory) =>
	flatItems(c).some((i) => MOST_REQUESTED.has(i));
