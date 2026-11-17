const photo = (id: string, w = 1200) =>
	`https://images.unsplash.com/${id}?w=${w}&q=80&fit=crop`;

export type Project = {
	slug: string;
	title: string;
	client: string;
	category: string;
	year: string;
	summary: string;
	image: string;
	result: string;
	services: string[];
	challenge: string;
	approach: string;
	outcome: string;
	metrics: { value: string; label: string }[];
	testimonial: { quote: string; name: string; role: string };
};

export const projects: Project[] = [
	{
		slug: 'northline-interiors',
		title: 'A faster site that fills the calendar',
		client: 'Northline Interiors',
		category: 'Web development',
		year: '2026',
		summary:
			'A slow, dated website turned into a fast lead machine for a growing interiors studio.',
		image: photo('photo-1600585154340-be6161a56a0c'),
		result: '+64% enquiries',
		services: ['Web development', 'SEO & growth', 'Analytics'],
		challenge:
			'Northline had a beautiful portfolio trapped behind an aging site. Pages took seconds to load, the contact form was buried, and almost none of their traffic turned into enquiries.',
		approach:
			'We rebuilt the site around the work, with fast galleries, a clear story and a short enquiry path. On-page SEO foundations and conversion tracking went in from day one.',
		outcome:
			'Within three months the site was loading twice as fast, ranking for the terms that matter locally, and delivering a steady flow of qualified enquiries.',
		metrics: [
			{ value: '+64%', label: 'Enquiries' },
			{ value: '2.1s', label: 'Load time' },
			{ value: '+140%', label: 'Organic traffic' },
		],
		testimonial: {
			quote:
				'They understood the business problem before touching a pixel. The new site brought in more qualified enquiries in the first month than the old one did in a quarter.',
			name: 'Ayesha Rahman',
			role: 'Founder, Northline Interiors',
		},
	},
	{
		slug: 'cadence-health',
		title: 'Giving a clinic its time back',
		client: 'Cadence Health',
		category: 'AI & automation',
		year: '2026',
		summary:
			'An AI assistant and a set of automations that handle the repetitive front-desk work.',
		image: photo('photo-1551434678-e076c223a692'),
		result: '−18h / week',
		services: ['AI services', 'Automation', 'Operations systems'],
		challenge:
			'The front desk spent hours each week answering the same questions, chasing appointments and moving information between three tools. Mistakes were common when staff were busy.',
		approach:
			'We built a website assistant trained on the clinic’s own knowledge and connected the booking, CRM and email tools so routine tasks complete themselves, with human handoff where it counts.',
		outcome:
			'Common questions are answered around the clock, leads are captured automatically, and the team gets back whole days every week.',
		metrics: [
			{ value: '−18h', label: 'Saved weekly' },
			{ value: '24/7', label: 'Coverage' },
			{ value: '1.4k', label: 'Chats / month' },
		],
		testimonial: {
			quote:
				'The automation they set up gave our team back whole days every week. It just runs, and when something needs attention they tell us before we notice.',
			name: 'Daniel Costa',
			role: 'Operations Lead, Cadence Health',
		},
	},
	{
		slug: 'morrow-studio',
		title: 'From invisible to first page',
		client: 'Morrow Studio',
		category: 'SEO & growth',
		year: '2025',
		summary:
			'A technical and content programme that turned search traffic into a real growth channel.',
		image: photo('photo-1497366754035-f200968a6e72'),
		result: '2.8x traffic',
		services: ['SEO & growth', 'Digital marketing', 'Analytics'],
		challenge:
			'Morrow had strong work but no visibility. Technical issues held back indexing, content was thin, and nobody could tell which visits turned into customers.',
		approach:
			'We fixed the technical foundations, mapped content to real search intent, built a publishing plan and put conversion tracking in place to see the full picture.',
		outcome:
			'Six months in, organic traffic had nearly tripled and, more importantly, search became a reliable source of new business.',
		metrics: [
			{ value: '2.8x', label: 'Organic traffic' },
			{ value: '+92%', label: 'Conversions' },
			{ value: '38', label: 'Keywords on page 1' },
		],
		testimonial: {
			quote:
				'Straight answers, weekly demos and no jargon. We always knew where things stood and what we were getting.',
			name: 'Mira Hossain',
			role: 'Marketing Director, Morrow Studio',
		},
	},
	{
		slug: 'halcyon-labs',
		title: 'Spreadsheets, replaced',
		client: 'Halcyon Labs',
		category: 'Custom software',
		year: '2025',
		summary:
			'An internal system that replaced a fragile stack of spreadsheets with one source of truth.',
		image: photo('photo-1522071820081-009f0129c71c'),
		result: '3x faster ops',
		services: ['Custom software & SaaS', 'Operations systems'],
		challenge:
			'Six teams tracked the same work in different spreadsheets. Data was duplicated, versions conflicted and reporting took days of manual collation.',
		approach:
			'We mapped the real workflow, then built a focused internal app around it — with permissions, audit trails and reporting that used to take days.',
		outcome:
			'Everyone now works from the same data. Reporting is instant, handoffs are clear, and the business no longer depends on one person’s spreadsheet.',
		metrics: [
			{ value: '3x', label: 'Faster reporting' },
			{ value: '6', label: 'Teams connected' },
			{ value: '1', label: 'Source of truth' },
		],
		testimonial: {
			quote:
				'We finally have one place everyone trusts. It has quietly become the backbone of how we run the company.',
			name: 'Rafiul Islam',
			role: 'Co-founder, Halcyon Labs',
		},
	},
	{
		slug: 'bellota-commerce',
		title: 'A store built to convert',
		client: 'Bellota',
		category: 'E-commerce',
		year: '2025',
		summary:
			'A reimagined storefront with a smoother path from product page to checkout.',
		image: photo('photo-1519389950473-47ba0277781c'),
		result: '+41% sales',
		services: ['Web development', 'Digital marketing'],
		challenge:
			'Bellota had strong products but a checkout that lost customers. Pages were heavy, the mobile experience was awkward and abandoned carts went nowhere.',
		approach:
			'We rebuilt the storefront for speed and clarity, simplified the checkout and introduced a considered post-purchase email sequence.',
		outcome:
			'Mobile conversions climbed, abandoned carts were recovered, and the store now turns more of the traffic it already had into sales.',
		metrics: [
			{ value: '+41%', label: 'Sales' },
			{ value: '−32%', label: 'Abandoned carts' },
			{ value: '1.8s', label: 'Load time' },
		],
		testimonial: {
			quote:
				'The difference was immediate. More people finished checkout, and the whole store feels like it was built for the way our customers actually shop.',
			name: 'Sofia Martinez',
			role: 'Owner, Bellota',
		},
	},
	{
		slug: 'atlas-consulting',
		title: 'A brand that matches the ambition',
		client: 'Atlas Consulting',
		category: 'Brand & web',
		year: '2024',
		summary:
			'A new identity and website that helped a consultancy speak with one confident voice.',
		image: photo('photo-1497215728101-856f4ea42174'),
		result: '+3x inbound',
		services: ['Digital marketing', 'Web development'],
		challenge:
			'Atlas had outgrown its identity. Different materials looked and sounded different, and the website did little to explain why clients should choose them.',
		approach:
			'We shaped a clear brand system, wrote the core messaging and built a site that leads with the firm’s thinking and proof, not just a list of services.',
		outcome:
			'The new brand and site gave the team a consistent voice and tripled the number of inbound enquiries from the right kind of client.',
		metrics: [
			{ value: '+3x', label: 'Inbound' },
			{ value: '1', label: 'Consistent voice' },
			{ value: '+58%', label: 'Time on site' },
		],
		testimonial: {
			quote:
				'They took what we believed about our work and made it visible. The site finally sounds like us — only clearer.',
			name: 'James Okafor',
			role: 'Partner, Atlas Consulting',
		},
	},
];

export const getProject = (slug: string) =>
	projects.find((project) => project.slug === slug);

/* ------------------------------------------------------------------ */
/* Extended detail content                                             */
/* ------------------------------------------------------------------ */

export type ProjectTimelineStep = {
	phase: string;
	duration: string;
	detail: string;
};

export type ProjectExtra = {
	gallery: string[];
	deliverables: string[];
	technologies: string[];
	timeline: ProjectTimelineStep[];
};

const EXTRAS: Record<string, ProjectExtra> = {
	'northline-interiors': {
		gallery: [
			photo('photo-1600585154340-be6161a56a0c', 1400),
			photo('photo-1497366811353-6870744d04b2', 1400),
		],
		deliverables: [
			'Discovery and content workshop',
			'Responsive portfolio design',
			'CMS setup and team training',
			'On-page SEO foundations',
			'Analytics and goal tracking',
		],
		technologies: ['Next.js', 'TypeScript', 'Tailwind', 'Sanity', 'Vercel'],
		timeline: [
			{
				phase: 'Discover',
				duration: 'Week 1',
				detail: 'Goals, audience and content audit.',
			},
			{
				phase: 'Design',
				duration: 'Weeks 2–3',
				detail: 'Page structure, visual system and key screens.',
			},
			{
				phase: 'Build',
				duration: 'Weeks 4–6',
				detail: 'Development, CMS setup and QA.',
			},
			{
				phase: 'Launch',
				duration: 'Week 7',
				detail: 'Go live, tracking checks and handover.',
			},
		],
	},
	'cadence-health': {
		gallery: [
			photo('photo-1552664730-d307ca884978', 1400),
			photo('photo-1524758631624-e2822e304c36', 1400),
		],
		deliverables: [
			'Support and knowledge audit',
			'Conversational assistant',
			'Booking and CRM integration',
			'Lead capture and routing',
			'Monitoring dashboard',
		],
		technologies: ['OpenAI', 'Node.js', 'React', 'Zapier', 'HubSpot'],
		timeline: [
			{
				phase: 'Discover',
				duration: 'Week 1',
				detail: 'Mapped front-desk workload and repeat questions.',
			},
			{
				phase: 'Design',
				duration: 'Week 2',
				detail: 'Conversation flows and handoff rules.',
			},
			{
				phase: 'Build',
				duration: 'Weeks 3–5',
				detail: 'Agent build, integrations and testing.',
			},
			{
				phase: 'Launch',
				duration: 'Week 6',
				detail: 'Team training and go-live monitoring.',
			},
		],
	},
	'morrow-studio': {
		gallery: [
			photo('photo-1497366754035-f200968a6e72', 1400),
			photo('photo-1542744173-8e7e53415bb0', 1400),
		],
		deliverables: [
			'Technical SEO audit',
			'Keyword and intent map',
			'On-page optimisation',
			'Content plan and production',
			'Conversion tracking',
		],
		technologies: ['Google Analytics', 'Search Console', 'Ahrefs', 'Next.js'],
		timeline: [
			{
				phase: 'Audit',
				duration: 'Week 1',
				detail: 'Technical and content baseline.',
			},
			{
				phase: 'Strategy',
				duration: 'Week 2',
				detail: 'Priorities, intent map and content plan.',
			},
			{
				phase: 'Execute',
				duration: 'Months 2–4',
				detail: 'Fixes, content publishing and tracking.',
			},
			{
				phase: 'Review',
				duration: 'Month 5',
				detail: 'Results review and next-phase plan.',
			},
		],
	},
	'halcyon-labs': {
		gallery: [
			photo('photo-1522071820081-009f0129c71c', 1400),
			photo('photo-1521737711867-e3b97375f902', 1400),
		],
		deliverables: [
			'Workflow mapping sessions',
			'Internal web application',
			'Roles and permissions',
			'Reporting dashboard',
			'Migration and training',
		],
		technologies: ['React', 'Node.js', 'PostgreSQL', 'Docker', 'AWS'],
		timeline: [
			{
				phase: 'Discover',
				duration: 'Weeks 1–2',
				detail: 'Mapped six team workflows and pain points.',
			},
			{
				phase: 'Design',
				duration: 'Weeks 3–4',
				detail: 'Data model, screens and permission rules.',
			},
			{
				phase: 'Build',
				duration: 'Weeks 5–10',
				detail: 'App build, migration and internal testing.',
			},
			{
				phase: 'Rollout',
				duration: 'Week 11',
				detail: 'Team training and spreadsheet switch-off.',
			},
		],
	},
	'bellota-commerce': {
		gallery: [
			photo('photo-1519389950473-47ba0277781c', 1400),
			photo('photo-1501339847302-ac426a4a7cbb', 1400),
		],
		deliverables: [
			'Storefront redesign',
			'Simplified checkout flow',
			'Product page templates',
			'Abandoned cart emails',
			'Performance optimisation',
		],
		technologies: ['Shopify', 'Liquid', 'Klaviyo', 'Tailwind', 'Vercel'],
		timeline: [
			{
				phase: 'Audit',
				duration: 'Week 1',
				detail: 'Analysed funnel drop-off and site speed.',
			},
			{
				phase: 'Design',
				duration: 'Weeks 2–3',
				detail: 'New product and checkout patterns.',
			},
			{
				phase: 'Build',
				duration: 'Weeks 4–6',
				detail: 'Theme build, emails and QA.',
			},
			{
				phase: 'Launch',
				duration: 'Week 7',
				detail: 'Go live and conversion monitoring.',
			},
		],
	},
	'atlas-consulting': {
		gallery: [
			photo('photo-1497215728101-856f4ea42174', 1400),
			photo('photo-1524758631624-e2822e304c36', 1400),
		],
		deliverables: [
			'Brand discovery workshop',
			'Visual identity system',
			'Core messaging and copy',
			'Website design and build',
			'Brand guidelines',
		],
		technologies: ['Figma', 'Next.js', 'Tailwind', 'Contentful'],
		timeline: [
			{
				phase: 'Discover',
				duration: 'Weeks 1–2',
				detail: 'Stakeholder interviews and brand audit.',
			},
			{
				phase: 'Identity',
				duration: 'Weeks 3–5',
				detail: 'Identity directions and messaging.',
			},
			{
				phase: 'Website',
				duration: 'Weeks 6–9',
				detail: 'Design, build and content migration.',
			},
			{
				phase: 'Launch',
				duration: 'Week 10',
				detail: 'Rollout and guidelines handover.',
			},
		],
	},
};

export const getProjectExtra = (slug: string) => EXTRAS[slug];
