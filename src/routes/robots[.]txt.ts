import { createFileRoute } from '@tanstack/react-router';
import { absoluteUrl } from '@/lib/seo';

/**
 * AI crawlers are explicitly welcome — the goal is to be found and cited.
 * Each bot gets its own block because several do not inherit the `*` group.
 */
const AI_CRAWLERS = [
	'GPTBot',
	'OAI-SearchBot',
	'ChatGPT-User',
	'ClaudeBot',
	'Claude-Web',
	'anthropic-ai',
	'PerplexityBot',
	'Google-Extended',
	'Applebot',
	'Applebot-Extended',
	'CCBot',
	'Bytespider',
	'Amazonbot',
	'meta-externalagent',
	'YouBot',
	'MistralAI-User',
	'CohereAI',
	'Diffbot',
	'Omgilibot',
];

/** Preview bots fetch OG tags themselves — let them through explicitly. */
const PREVIEW_BOTS = [
	'Twitterbot',
	'facebookexternalhit',
	'LinkedInBot',
	'Slackbot-LinkExpanding',
	'Discordbot',
];

function buildRobots() {
	const privatePaths = ['/dashboard', '/api/'];
	const disallow = privatePaths.map((path) => `Disallow: ${path}`);
	const aiBlocks = [...AI_CRAWLERS, ...PREVIEW_BOTS].flatMap((bot) => [
		`User-agent: ${bot}`,
		'Allow: /',
		...disallow,
		'',
	]);

	return [
		'# Search engines',
		'User-agent: *',
		'Allow: /',
		...disallow,
		'',
		'# AI answer engines, crawlers and link preview bots',
		...aiBlocks,
		`Sitemap: ${absoluteUrl('/sitemap.xml')}`,
		`# Plain-text site summary for AI assistants: ${absoluteUrl('/llms.txt')}`,
		`# Full-text version for grounding: ${absoluteUrl('/llms-full.txt')}`,
		'',
	].join('\n');
}

export const Route = createFileRoute('/robots.txt')({
	server: {
		handlers: {
			GET: () =>
				new Response(buildRobots(), {
					headers: {
						'content-type': 'text/plain; charset=utf-8',
						'cache-control':
							'public, max-age=3600, stale-while-revalidate=86400',
					},
				}),
		},
	},
});
