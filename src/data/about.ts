import {
	type Icon,
	IconMessages,
	IconRocket,
	IconShieldCheck,
	IconUsersGroup,
} from '@tabler/icons-react';

/*
 * PLACEHOLDER CONTENT: the timeline and team below are examples only.
 * Replace them with your real milestones and people before launch.
 */

export const values: { title: string; body: string; icon: Icon }[] = [
	{
		title: 'We ship, not just show',
		body: 'A good-looking mockup is not the goal. Working, live and measurable is. Every decision is judged by whether it helps the work go out and perform.',
		icon: IconRocket,
	},
	{
		title: 'One team, end to end',
		body: 'Design, development, automation, marketing and support under one roof, so nothing gets lost between handoffs.',
		icon: IconUsersGroup,
	},
	{
		title: 'Plain, honest communication',
		body: 'You get straight answers, clear scopes and regular updates. We reply to every enquiry, usually within a working day.',
		icon: IconMessages,
	},
	{
		title: 'We look after what we build',
		body: 'Launch is a milestone, not the end. We offer maintenance, monitoring and continuous improvement so things keep working.',
		icon: IconShieldCheck,
	},
];

export const timeline = [
	{
		year: '20XX',
		title: 'The beginning',
		body: 'Replace with how and why ZenoxCore started.',
	},
	{
		year: '20XX',
		title: 'First big project',
		body: 'Replace with an early milestone or client win.',
	},
	{
		year: '20XX',
		title: 'Growing the team',
		body: 'Replace with when you expanded your services or team.',
	},
	{
		year: 'Today',
		title: 'Where we are now',
		body: 'Replace with what you are focused on today.',
	},
];

export const team = [
	{ name: 'Team Member', role: 'Founder', bio: 'Replace with a one-line bio.' },
	{
		name: 'Team Member',
		role: 'Design lead',
		bio: 'Replace with a one-line bio.',
	},
	{
		name: 'Team Member',
		role: 'Engineering lead',
		bio: 'Replace with a one-line bio.',
	},
	{
		name: 'Team Member',
		role: 'Growth lead',
		bio: 'Replace with a one-line bio.',
	},
];
