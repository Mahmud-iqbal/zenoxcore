import { createFileRoute } from '@tanstack/react-router';
import { getFullSeoPosts, renderLlmsFullTxt } from '@/server/seo';

export const Route = createFileRoute('/llms-full.txt')({
	server: {
		handlers: {
			GET: async () =>
				new Response(renderLlmsFullTxt(await getFullSeoPosts()), {
					headers: {
						'content-type': 'text/plain; charset=utf-8',
						'cache-control': 'public, max-age=300, stale-while-revalidate=600',
					},
				}),
		},
	},
});
