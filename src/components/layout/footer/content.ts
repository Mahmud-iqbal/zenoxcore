import {
	type Icon,
	IconBrandGithub,
	IconBrandInstagram,
	IconBrandLinkedin,
	IconBrandX,
} from '@tabler/icons-react';
import type { FileRouteTypes } from '@/routeTree.gen';

export interface SocialLink {
	label: string;
	href: string;
	icon: Icon;
}

export const brand = {
	tagline:
		'Strategy, design and engineering for brands serious about their digital presence.',
	cta: {
		label: 'Start a project',
		href: '/contact',
	} satisfies { label: string; href: FileRouteTypes['fullPaths'] },
	/** TODO: confirm these are commitments ZenoxCore actually honours. */
	valueProps: [
		'Fixed scope and price, agreed up front',
		'A working demo every week, not a status email',
		'You own the code, the accounts and the domain',
	],
};

export const contact = {
	heading: "Let's talk",
	email: 'hello@zenoxcore.com',
	note: 'Remote-first. We work with clients in every time zone.',
};

/** TODO: replace with the real ZenoxCore profile URLs before launch. */
export const socialLinks: SocialLink[] = [
	{
		label: 'LinkedIn',
		href: 'https://www.linkedin.com/company/zenoxcore',
		icon: IconBrandLinkedin,
	},
	{
		label: 'X',
		href: 'https://x.com/zenoxcore',
		icon: IconBrandX,
	},
	{
		label: 'GitHub',
		href: 'https://github.com/zenoxcore',
		icon: IconBrandGithub,
	},
	{
		label: 'Instagram',
		href: 'https://www.instagram.com/zenoxcore',
		icon: IconBrandInstagram,
	},
];
