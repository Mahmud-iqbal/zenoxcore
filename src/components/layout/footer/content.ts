import {
	type Icon,
	IconBrandGithub,
	IconBrandInstagram,
	IconBrandLinkedin,
	IconBrandX,
} from '@tabler/icons-react';
import { site } from '@/data/site';

export interface SocialLink {
	label: string;
	href: string;
	icon: Icon;
}

export const contact = {
	heading: "Let's talk",
	email: site.email,
	note: 'Remote-first. We work with clients in every time zone.',
};

export const socialLinks: SocialLink[] = [
	{
		label: 'LinkedIn',
		href: site.socials.linkedin,
		icon: IconBrandLinkedin,
	},
	{
		label: 'X',
		href: site.socials.x,
		icon: IconBrandX,
	},
	{
		label: 'GitHub',
		href: site.socials.github,
		icon: IconBrandGithub,
	},
	{
		label: 'Instagram',
		href: site.socials.instagram,
		icon: IconBrandInstagram,
	},
];
