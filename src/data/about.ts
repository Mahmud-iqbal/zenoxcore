import {
	type Icon,
	IconMessages,
	IconRocket,
	IconShieldCheck,
	IconUsersGroup,
} from '@tabler/icons-react';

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

export const timeline: { year: string; title: string; body: string }[] = [];

export const team: { name: string; role: string; bio: string }[] = [];
