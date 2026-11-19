import { TanStackDevtools } from '@tanstack/react-devtools';
import { createRootRoute, HeadContent, Scripts } from '@tanstack/react-router';
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools';

import appCss from '../styles.css?url';

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{
				charSet: 'utf-8',
			},
			{
				name: 'viewport',
				content: 'width=device-width, initial-scale=1',
			},
			{
				title: 'ZenoxCore — Complete Digital Solutions at the Core',
			},
			{
				name: 'description',
				content:
					'ZenoxCore is a digital agency for web development, custom software, AI, automation and digital marketing.',
			},
			{ name: 'theme-color', content: '#14101f' },
			{ name: 'twitter:site', content: '@zenoxcore' },
		],
		links: [
			{
				rel: 'icon',
				type: 'image/svg+xml',
				href: '/favicon.svg',
			},
			{
				rel: 'icon',
				type: 'image/png',
				sizes: '48x48',
				href: '/favicon-48.png',
			},
			{
				rel: 'apple-touch-icon',
				href: '/apple-touch-icon.png',
			},
			{
				rel: 'manifest',
				href: '/manifest.webmanifest',
			},
			{
				rel: 'alternate',
				type: 'text/plain',
				title: 'LLMs.txt — site summary for AI assistants',
				href: '/llms.txt',
			},
			{
				rel: 'alternate',
				type: 'text/plain',
				title: 'LLMs-full.txt — full text for AI assistants',
				href: '/llms-full.txt',
			},
			{
				rel: 'stylesheet',
				href: appCss,
			},
		],
	}),
	shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
	return (
		<html lang='en'>
			<head>
				<HeadContent />
				{/* Without JS the reveal controller never runs — show everything. */}
				<noscript>
					<style>{'[data-reveal]{opacity:1 !important}'}</style>
				</noscript>
			</head>
			<body>
				{children}
				{import.meta.env.DEV && (
					<TanStackDevtools
						config={{
							position: 'bottom-right',
						}}
						plugins={[
							{
								name: 'Tanstack Router',
								render: <TanStackRouterDevtoolsPanel />,
							},
						]}
					/>
				)}
				<Scripts />
			</body>
		</html>
	);
}
