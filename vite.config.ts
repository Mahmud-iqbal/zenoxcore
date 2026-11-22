import tailwindcss from '@tailwindcss/vite';
import { devtools } from '@tanstack/devtools-vite';

import { tanstackStart } from '@tanstack/react-start/plugin/vite';

import viteReact from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';
import { defineConfig } from 'vite';

const config = defineConfig({
	resolve: { tsconfigPaths: true },
	plugins: [
		devtools(),
		nitro({
			routeRules: {
				'/**': {
					headers: {
						'X-Robots-Tag': 'index, follow, max-image-preview:large',
					},
				},
				'/login': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
				'/unsubscribe': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
				'/confirm': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
				'/dashboard/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
				'/api/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
			},
		}),
		tailwindcss(),
		tanstackStart(),
		viteReact(),
	],
});

export default config;
