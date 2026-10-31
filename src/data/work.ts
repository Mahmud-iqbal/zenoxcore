/*
 * PLACEHOLDER CONTENT: every project below is an example. Replace titles,
 * text and results with your real projects. To use a real screenshot, set
 * `image` to its URL (otherwise a generated mock-up is shown).
 */

export type Project = {
	title: string;
	category: string;
	serviceSlug: string;
	summary: string;
	challenge: string;
	solution: string;
	result: string;
	tags: string[];
	hue: number;
	kind: 'site' | 'dashboard' | 'chat';
	ratio: 'wide' | 'tall' | 'square';
	image?: string;
};

const CHALLENGE = 'Replace with the problem this client came to you with.';
const SOLUTION = 'Replace with what you designed and built to solve it.';
const RESULT =
	'Replace with a measurable outcome, such as time saved or growth.';

export const projects: Project[] = [
	{
		title: 'Retail store rebuild',
		category: 'Web Development',
		serviceSlug: 'web-development',
		summary: 'A faster storefront with a checkout built to convert.',
		challenge: CHALLENGE,
		solution: SOLUTION,
		result: RESULT,
		tags: ['Shopify', 'Design', 'SEO'],
		hue: 305,
		kind: 'site',
		ratio: 'wide',
	},
	{
		title: 'Client portal for a logistics team',
		category: 'Custom Software & SaaS',
		serviceSlug: 'custom-software-saas',
		summary: 'One place for customers to track orders and raise requests.',
		challenge: CHALLENGE,
		solution: SOLUTION,
		result: RESULT,
		tags: ['React', 'API', 'Dashboards'],
		hue: 285,
		kind: 'dashboard',
		ratio: 'tall',
	},
	{
		title: 'AI support agent',
		category: 'AI Services',
		serviceSlug: 'ai-services',
		summary: 'Answers common questions and hands the rest to your team.',
		challenge: CHALLENGE,
		solution: SOLUTION,
		result: RESULT,
		tags: ['AI Agent', 'WhatsApp', 'Automation'],
		hue: 325,
		kind: 'chat',
		ratio: 'square',
	},
	{
		title: 'Lead-to-invoice automation',
		category: 'Automation Services',
		serviceSlug: 'automation-services',
		summary:
			'New enquiries flow into the CRM and billing without manual steps.',
		challenge: CHALLENGE,
		solution: SOLUTION,
		result: RESULT,
		tags: ['CRM', 'Workflows'],
		hue: 295,
		kind: 'dashboard',
		ratio: 'wide',
	},
	{
		title: 'Local search growth plan',
		category: 'SEO & Growth',
		serviceSlug: 'seo-growth',
		summary:
			'A technical clean-up and local content plan that lifted visibility.',
		challenge: CHALLENGE,
		solution: SOLUTION,
		result: RESULT,
		tags: ['Local SEO', 'Analytics'],
		hue: 275,
		kind: 'dashboard',
		ratio: 'tall',
	},
	{
		title: 'Brand identity refresh',
		category: 'Digital Marketing',
		serviceSlug: 'digital-marketing',
		summary: 'A clearer identity and launch content across every channel.',
		challenge: CHALLENGE,
		solution: SOLUTION,
		result: RESULT,
		tags: ['Branding', 'Content'],
		hue: 330,
		kind: 'site',
		ratio: 'square',
	},
	{
		title: 'Appointment booking platform',
		category: 'Custom Software & SaaS',
		serviceSlug: 'custom-software-saas',
		summary: 'Online booking with reminders that cut missed appointments.',
		challenge: CHALLENGE,
		solution: SOLUTION,
		result: RESULT,
		tags: ['Booking', 'Notifications'],
		hue: 315,
		kind: 'site',
		ratio: 'tall',
	},
	{
		title: 'Lead generation ad campaigns',
		category: 'Advertising',
		serviceSlug: 'advertising',
		summary: 'Search and social campaigns tracked through to booked calls.',
		challenge: CHALLENGE,
		solution: SOLUTION,
		result: RESULT,
		tags: ['Google Ads', 'Meta Ads'],
		hue: 290,
		kind: 'dashboard',
		ratio: 'square',
	},
];
