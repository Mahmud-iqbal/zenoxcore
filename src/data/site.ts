/**
 * Site-wide identity. Single source of truth for the name, URL, slogan and
 * contact details used in metadata, structured data, robots.txt and llms.txt.
 */
export const site = {
	name: 'ZenoxCore',
	alternateName: 'Zenox Core',
	url: 'https://zenoxcore.com',
	slogan: 'Complete Digital Solutions at the Core',
	description:
		'ZenoxCore is a digital agency for web development, custom software, AI services, automation and digital marketing. Complete digital solutions at the core.',
	email: 'hello@zenoxcore.com',
	locale: 'en_US',
	twitter: '@zenoxcore',
	/** TODO: replace with the real ZenoxCore profile URLs before launch. */
	socials: {
		linkedin: 'https://www.linkedin.com/company/zenoxcore',
		x: 'https://x.com/zenoxcore',
		github: 'https://github.com/zenoxcore',
		instagram: 'https://www.instagram.com/zenoxcore',
	},
} as const;
