/** Site-wide identity used by the header, footer and CTAs. */
export const site = {
	name: 'ZenoxCore',
	// Canonical host. Non-www redirects here, so every absolute URL (canonical,
	// OG, JSON-LD, sitemap, feed) must use the same host.
	url: 'https://www.zenoxcore.com',
	slogan: 'Complete Digital Solutions at the Core',
	email: 'info@zenoxcore.com',
	socials: {
		linkedin: 'https://www.linkedin.com/company/zenoxcore',
		x: 'https://x.com/zenoxcore',
		github: 'https://github.com/zenoxcore',
		instagram: 'https://www.instagram.com/zenoxcore',
	},
} as const;
