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
	'PerplexityBot',
	'Google-Extended',
	'Applebot-Extended',
	'CCBot',
	'Bytespider',
];

function buildRobots() {
	const privatePaths = ['/dashboard', '/api/'];
	const disallow = privatePaths.map((path) => `Disallow: ${path}`);
	const aiBlocks = AI_CRAWLERS.flatMap((bot) => [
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
		'# AI answer engines and crawlers',
		...aiBlocks,
		`Sitemap: ${absoluteUrl('/sitemap.xml')}`,
		`# Plain-text site summary for AI assistants: ${absoluteUrl('/llms.txt')}`,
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
						'cache-control': 'public, max-age=3600',
					},
				}),
		},
	},
});
