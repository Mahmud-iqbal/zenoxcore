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

const photo = (id: string, w = 1200) =>
	`https://images.unsplash.com/${id}?w=${w}&q=80&fit=crop`;

/** Photography for each service, reused by the index and detail pages. */
const SERVICE_IMAGES: Record<string, string> = {
	'web-development': photo('photo-1498050108023-c5249f4df085'),
	'custom-software-saas': photo('photo-1555066931-4365d14bab8c'),
	'ai-services': photo('photo-1677442136019-21780ecad995'),
	'automation-services': photo('photo-1518770660439-4636190af475'),
	'digital-marketing': photo('photo-1557838923-2985c318be48'),
	'seo-growth': photo('photo-1551288049-bebda4e38f71'),
	advertising: photo('photo-1533750349088-cd871a92f312'),
	'operations-systems': photo('photo-1497366811353-6870744d04b2'),
	consulting: photo('photo-1454165804606-c3d57bc86b40'),
	'research-services': photo('photo-1506784983877-45594efa4cbe'),
	'support-maintenance': photo('photo-1516321318423-f06f85e504b3'),
};

export const serviceImage = (slug: string): string =>
	SERVICE_IMAGES[slug] ?? photo('photo-1498050108023-c5249f4df085');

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

/* ------------------------------------------------------------------ */
/* Detail-page content                                                 */
/* ------------------------------------------------------------------ */

export type ServiceBenefit = { title: string; description: string };
export type ServiceFaq = { q: string; a: string };
export type ServiceDetailContent = {
	overview: string;
	benefits: ServiceBenefit[];
	deliverables: string[];
	faqs: ServiceFaq[];
};

const DETAILS: Record<string, ServiceDetailContent> = {
	'web-development': {
		overview:
			'A website should do more than look good — it should answer questions, build trust and move people toward a decision. We design and build fast, accessible sites that your team can actually update.',
		benefits: [
			{
				title: 'Speed that converts',
				description:
					'Lean builds and sensible assets keep pages quick on every device.',
			},
			{
				title: 'Built around your customer',
				description:
					'Structure and copy guided by what visitors need in order to decide.',
			},
			{
				title: 'Yours to own',
				description: 'Clean code, documented handover and no platform lock-in.',
			},
		],
		deliverables: [
			'Responsive page design',
			'CMS setup and training',
			'Analytics and conversion tracking',
			'On-page SEO foundations',
			'Launch and QA support',
		],
		faqs: [
			{
				q: 'How long does a website take?',
				a: 'A focused site usually takes a few weeks. Larger builds are scoped with a timeline before we start.',
			},
			{
				q: 'Can you redesign an existing site?',
				a: 'Yes. We audit what is working, keep the good parts and rebuild what is holding you back.',
			},
			{
				q: 'Will I be able to update it myself?',
				a: 'Every site comes with a simple editing setup and a short walkthrough for your team.',
			},
		],
	},
	'custom-software-saas': {
		overview:
			'Off-the-shelf tools rarely fit the way a real business works. We build web applications around your workflow — starting with the smallest version that solves the problem, then growing it with you.',
		benefits: [
			{
				title: 'Fits your process',
				description:
					'The software follows how your team works, not the other way around.',
			},
			{
				title: 'Start small, grow safely',
				description:
					'Launch an MVP, learn from real use, then add what matters.',
			},
			{
				title: 'Integrates cleanly',
				description:
					'We connect the tools you already rely on instead of replacing them.',
			},
		],
		deliverables: [
			'Discovery and scope',
			'Product design and prototype',
			'Frontend and backend build',
			'API and third-party integrations',
			'Deployment and handover',
		],
		faqs: [
			{
				q: 'Do I need a detailed spec first?',
				a: 'No. We help you work out the scope together during discovery.',
			},
			{
				q: 'Can you work with our existing systems?',
				a: 'Yes. Integrations with CRMs, payment providers and internal tools are a core part of the work.',
			},
			{
				q: 'What happens after launch?',
				a: 'We can stay on for maintenance, monitoring and new features on a monthly basis.',
			},
		],
	},
	'ai-services': {
		overview:
			'AI is useful when it removes real work, not when it adds a novelty widget. We build chatbots, assistants and agents trained on your own knowledge that answer customers, qualify leads and support your team.',
		benefits: [
			{
				title: 'Always available',
				description:
					'Answer common questions and capture leads around the clock.',
			},
			{
				title: 'Trained on your business',
				description:
					'Responses come from your own content, policies and product knowledge.',
			},
			{
				title: 'Human handoff built in',
				description:
					'The agent knows when to pass a conversation to your team.',
			},
		],
		deliverables: [
			'Use-case and knowledge audit',
			'Conversation design',
			'Agent build and training',
			'Channel integration',
			'Testing and monitoring',
		],
		faqs: [
			{
				q: 'Where do the answers come from?',
				a: 'We build the knowledge base from your own documents, site content and support history.',
			},
			{
				q: 'Will it replace my support team?',
				a: 'It handles repetitive questions so your team can focus on the conversations that need people.',
			},
			{
				q: 'Can it speak other languages?',
				a: 'Yes. We can configure multilingual agents where your audience needs them.',
			},
		],
	},
	'automation-services': {
		overview:
			'Repetitive work is expensive and easy to get wrong. We connect your tools and build workflows that move data, chase tasks and keep records up to date — without anyone copying and pasting.',
		benefits: [
			{
				title: 'Fewer manual handoffs',
				description: 'Work moves between tools on its own, with a clear trail.',
			},
			{
				title: 'Nothing gets forgotten',
				description: 'Follow-ups and tasks are tracked automatically.',
			},
			{
				title: 'Your tools, connected',
				description:
					'We automate the stack you already use rather than adding another.',
			},
		],
		deliverables: [
			'Workflow mapping',
			'Automation build',
			'Tool integrations',
			'Error handling and alerts',
			'Documentation and training',
		],
		faqs: [
			{
				q: 'Which tools do you connect?',
				a: 'Most modern CRMs, forms, email platforms and spreadsheets — we will confirm what is possible during discovery.',
			},
			{
				q: 'What if an automation fails?',
				a: 'We build in alerts and fallbacks so failures are visible and easy to fix.',
			},
			{
				q: 'Can we start with one workflow?',
				a: 'Yes. Most clients start with a single high-friction process and expand from there.',
			},
		],
	},
	'digital-marketing': {
		overview:
			'Good marketing gives people a reason to care. We plan and produce content, campaigns and brand work that sound like you, reach the right people and report back on what actually worked.',
		benefits: [
			{
				title: 'One consistent voice',
				description: 'A clear message across every channel you show up on.',
			},
			{
				title: 'Content that gets published',
				description: 'A plan and support so your calendar does not stall.',
			},
			{
				title: 'Reports that mean something',
				description: 'We measure outcomes, not just impressions.',
			},
		],
		deliverables: [
			'Channel and content strategy',
			'Content calendar',
			'Copy and creative production',
			'Campaign management',
			'Monthly performance reports',
		],
		faqs: [
			{
				q: 'Do you handle everything or just strategy?',
				a: 'Both. We can plan, produce and run campaigns, or support your in-house team.',
			},
			{
				q: 'How do you measure success?',
				a: 'We agree on the metrics that matter to your business before any campaign starts.',
			},
			{
				q: 'Can you work with our brand guidelines?',
				a: 'Yes — or help you create them if they do not exist yet.',
			},
		],
	},
	'seo-growth': {
		overview:
			'Being found is only the start. We fix the technical issues holding you back, build content that matches real search intent and turn the traffic you get into enquiries and sales.',
		benefits: [
			{
				title: 'A healthier site',
				description:
					'Technical fixes that make crawling and indexing straightforward.',
			},
			{
				title: 'The right traffic',
				description:
					'Content aimed at the searches your customers actually make.',
			},
			{
				title: 'Tracked to revenue',
				description: 'We follow visits through to the conversions that matter.',
			},
		],
		deliverables: [
			'Technical SEO audit',
			'Keyword and intent research',
			'On-page optimisation',
			'Content plan',
			'Analytics and conversion tracking',
		],
		faqs: [
			{
				q: 'How quickly will we see results?',
				a: 'Technical fixes can show impact quickly; content and authority work typically takes a few months.',
			},
			{
				q: 'Do you write the content?',
				a: 'Yes, we can produce optimised content or work with your existing writers.',
			},
			{
				q: 'Is SEO a one-off project?',
				a: 'The foundations are project work, but ongoing improvement delivers the best results.',
			},
		],
	},
	advertising: {
		overview:
			'Paid campaigns should be judged on leads and sales, not clicks. We build and manage campaigns across search and social, with tracking in place so every pound of spend is accounted for.',
		benefits: [
			{
				title: 'Built for outcomes',
				description: 'Campaigns structured around enquiries and sales.',
			},
			{
				title: 'Smart retargeting',
				description:
					'Bring back visitors who were interested but did not convert.',
			},
			{
				title: 'Clear reporting',
				description: 'Spend and results side by side, without the jargon.',
			},
		],
		deliverables: [
			'Account and tracking setup',
			'Campaign structure and creative',
			'Audience and keyword research',
			'Ongoing optimisation',
			'Monthly performance reports',
		],
		faqs: [
			{
				q: 'What is the minimum budget?',
				a: 'It depends on your market. We will give you an honest recommendation before you commit.',
			},
			{
				q: 'Which platforms do you use?',
				a: 'Google, Meta, LinkedIn and YouTube are the most common, depending on where your audience is.',
			},
			{
				q: 'Who owns the ad accounts?',
				a: 'You do. We work inside accounts in your name so nothing is held hostage.',
			},
		],
	},
	'operations-systems': {
		overview:
			"When processes live in people's heads, the business depends on a few individuals. We document the way work should happen and set up the tools that make it repeatable.",
		benefits: [
			{
				title: 'Repeatable processes',
				description: 'Work is written down and easy for anyone to follow.',
			},
			{
				title: 'Tools that fit',
				description:
					'Systems configured around your team, not a generic template.',
			},
			{
				title: 'Less key-person risk',
				description: "Knowledge stops living in one person's inbox.",
			},
		],
		deliverables: [
			'Process discovery',
			'SOP documentation',
			'Tool configuration',
			'Team workflow design',
			'Training and rollout',
		],
		faqs: [
			{
				q: 'Do we need new software?',
				a: 'Often not. We start by making better use of the tools you already pay for.',
			},
			{
				q: 'How do you document processes?',
				a: 'We work with the people doing the job, then write clear, practical guides your team will use.',
			},
			{
				q: 'Can you help with adoption?',
				a: 'Yes — training and rollout are part of the work, not an afterthought.',
			},
		],
	},
	consulting: {
		overview:
			'Sometimes the hard part is deciding what to do next. We give you a straight answer on strategy, technology and where to invest — with priorities ranked by impact, not by trends.',
		benefits: [
			{
				title: 'A clear roadmap',
				description: 'Practical next steps instead of a slide deck.',
			},
			{
				title: 'Honest trade-offs',
				description:
					'Build versus buy, now versus later, with the reasons spelled out.',
			},
			{
				title: 'Priorities that make sense',
				description: 'Work ranked by what will actually move your business.',
			},
		],
		deliverables: [
			'Discovery and stakeholder interviews',
			'Current-state assessment',
			'Opportunity map',
			'Prioritised roadmap',
			'Follow-up support',
		],
		faqs: [
			{
				q: 'Is consulting a fixed project?',
				a: 'Yes. We agree the scope, deliverables and timeline up front.',
			},
			{
				q: 'Do you implement what you recommend?',
				a: 'We can, but the advice stands on its own if you prefer to use your own team.',
			},
			{
				q: 'Can you work with early-stage startups?',
				a: 'Yes. We are comfortable with limited budgets and unfinished ideas.',
			},
		],
	},
	'research-services': {
		overview:
			'Big decisions deserve evidence. We map your market, competitors and customers, then size the opportunity so you can invest with more confidence and fewer assumptions.',
		benefits: [
			{
				title: 'Decisions backed by evidence',
				description: 'Findings grounded in real customers and competitors.',
			},
			{
				title: 'Opportunities sized',
				description: 'Understand the potential before you commit budget.',
			},
			{
				title: 'Clear, usable output',
				description: 'Reports your team can act on, not just read.',
			},
		],
		deliverables: [
			'Research plan',
			'Competitor and market analysis',
			'Customer interviews',
			'Opportunity assessment',
			'Findings workshop',
		],
		faqs: [
			{
				q: 'How long does research take?',
				a: 'A focused study typically takes two to four weeks depending on the number of interviews.',
			},
			{
				q: 'Can you research a new market for us?',
				a: 'Yes. We can cover market sizing, competitors and customer behaviour in a new geography.',
			},
			{
				q: 'What do we get at the end?',
				a: 'A written report and a workshop to turn the findings into decisions.',
			},
		],
	},
	'support-maintenance': {
		overview:
			'Launch is a milestone, not the finish line. We keep what we build secure, fast and healthy — catching problems early and making continuous improvements so things keep working.',
		benefits: [
			{
				title: 'Problems caught early',
				description:
					'Monitoring and alerts surface issues before customers do.',
			},
			{
				title: 'Secure and backed up',
				description: 'Regular checks, updates and backups you can rely on.',
			},
			{
				title: 'Continuous improvement',
				description: 'Small, steady improvements based on real usage.',
			},
		],
		deliverables: [
			'Monitoring and alerts',
			'Security and software updates',
			'Backup management',
			'Performance checks',
			'Monthly health reports',
		],
		faqs: [
			{
				q: 'Do you support sites you did not build?',
				a: 'In many cases yes. We will assess the codebase first and be honest about what we can take on.',
			},
			{
				q: 'What is included in a retainer?',
				a: 'We agree a monthly scope covering monitoring, fixes and a defined amount of improvement work.',
			},
			{
				q: 'How quickly do you respond?',
				a: 'Critical issues are prioritised immediately; routine requests are handled within the agreed window.',
			},
		],
	},
};

export const getServiceDetail = (slug: string) => DETAILS[slug];
