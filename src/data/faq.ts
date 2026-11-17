export type FaqItem = { q: string; a: string };

export type FaqCategory = {
	id: string;
	title: string;
	description: string;
	questions: FaqItem[];
};

export const faqCategories: FaqCategory[] = [
	{
		id: 'general',
		title: 'General',
		description: 'The basics about who we are and how we work.',
		questions: [
			{
				q: 'Who is ZenoxCore?',
				a: 'We are a digital studio building websites, software and systems for small and growing teams. One team handles strategy, design, development and support, so nothing gets lost between handoffs.',
			},
			{
				q: 'Where are you based?',
				a: 'We are a remote-first team and work with clients across different time zones. Most of our collaboration happens asynchronously, with scheduled calls when a conversation is better face to face.',
			},
			{
				q: 'Do you work with small businesses?',
				a: 'Yes. Most of our clients are small and growing teams. We scope work to fit the budget rather than pushing a package that is too big.',
			},
			{
				q: 'Can you take over a project someone else started?',
				a: 'Often, yes. We review what is there first and tell you honestly whether it is worth building on or better to start fresh.',
			},
			{
				q: 'Do you sign NDAs?',
				a: 'Yes. We are used to working with sensitive product and customer information and will sign yours before we begin.',
			},
		],
	},
	{
		id: 'projects',
		title: 'Projects & process',
		description: 'What it is like to work with us day to day.',
		questions: [
			{
				q: 'How does a project start?',
				a: 'It begins with a short discovery call. From there we agree a clear scope, timeline and price before any work starts. Nothing begins until you are happy with the plan.',
			},
			{
				q: 'How long does a project take?',
				a: 'A focused website can take a few weeks, while larger products take longer. We agree the timeline with you up front and share a working demo every week.',
			},
			{
				q: 'How does feedback work?',
				a: 'You get a working demo each week. We collect feedback in one place and work through it in priority order with you, so there are no surprise changes at the end.',
			},
			{
				q: 'What do you need from us to get started?',
				a: 'A discovery call, access to the relevant accounts and materials, and one person who can make decisions. We guide the rest.',
			},
			{
				q: 'Can I combine several services?',
				a: 'Yes. Many clients start with a website, then add automation, marketing or AI later. One team handles all of it, so everything fits together.',
			},
			{
				q: 'Do you work with early-stage startups?',
				a: 'Yes. We can help you validate the idea, build an MVP and plan what comes next.',
			},
		],
	},
	{
		id: 'pricing',
		title: 'Pricing & payment',
		description: 'Costs, quotes and how billing works.',
		questions: [
			{
				q: 'How much does a project cost?',
				a: 'It depends on scope. Tell us what you need and, after a short discovery call, we send a clear quote before any work starts.',
			},
			{
				q: 'How does billing work?',
				a: 'For projects we agree milestones and invoice as the work is delivered. For ongoing work we set a predictable monthly commitment. All of this is in writing before we start.',
			},
			{
				q: 'Are there hidden costs?',
				a: 'No. Third-party costs such as hosting, domains and software licences are the only extras, and we tell you about them up front. You own and pay for your own accounts.',
			},
			{
				q: 'Do you offer ongoing support?',
				a: 'Yes. We offer maintenance, monitoring, backups and continuous improvements on a monthly basis, either as a project handover or a longer retainer.',
			},
		],
	},
	{
		id: 'ownership',
		title: 'Ownership & support',
		description: 'What you own and what happens after launch.',
		questions: [
			{
				q: 'Do I own the work?',
				a: 'Yes. Once all fees are paid, you own the final deliverables created for you, along with the code, accounts and domain. Nothing is held hostage by us.',
			},
			{
				q: 'Do you support what you build after launch?',
				a: 'Yes. We monitor, maintain and keep improving what we build. Launch is a milestone, not the end of the relationship.',
			},
			{
				q: 'Can my team update the site themselves?',
				a: 'Yes. We set up a simple editing experience and give your team a short walkthrough, so you are not dependent on us for everyday changes.',
			},
			{
				q: 'What if something breaks?',
				a: 'Critical issues are prioritised immediately. Routine requests are handled within the window agreed in your support arrangement.',
			},
		],
	},
];

const faqByQuestion = new Map(
	faqCategories.flatMap((category) => category.questions).map((q) => [q.q, q]),
);

function pickFaqs(questions: string[]): FaqItem[] {
	return questions.map((question) => {
		const item = faqByQuestion.get(question);
		if (!item) throw new Error(`Unknown FAQ: ${question}`);
		return item;
	});
}

/** Short FAQ set shown on the homepage. */
export const homeFaqs = pickFaqs([
	'How much does a project cost?',
	'How long does a project take?',
	'Can I combine several services?',
	'Do you support what you build after launch?',
	'Do you work with early-stage startups?',
]);

/** FAQ set shown at the bottom of the About page. */
export const aboutFaqs = pickFaqs([
	'Do you work with small businesses?',
	'Can you take over a project someone else started?',
	'How does feedback work?',
	'What do you need from us to get started?',
	'Do you sign NDAs?',
]);
