import { TanStackDevtools } from '@tanstack/react-devtools';
import { createRootRoute, HeadContent, Scripts } from '@tanstack/react-router';
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { NotFound } from '@/components/not-found';
import { Toaster } from '@/components/ui/sonner';
import { SmoothScroll } from '@/context/smooth-scroll';
import { categories } from '@/data/services';
import { site } from '@/data/site';
import { getSession } from '@/lib/auth.functions';
import {
	absoluteUrl,
	jsonLd,
	organizationSchema,
	SITE_DESCRIPTION,
	SITE_NAME,
	SITE_SLOGAN,
	websiteSchema,
} from '@/lib/seo';
import appCss from '../styles.css?url';

export const Route = createRootRoute({
	beforeLoad: async () => ({
		session: await getSession(),
	}),
	notFoundComponent: NotFound,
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
				name: 'theme-color',
				content: '#170a1f',
			},
			{
				title: `${SITE_NAME} — ${SITE_SLOGAN}`,
			},
			{
				name: 'description',
				content: SITE_DESCRIPTION,
			},
			{
				name: 'robots',
				content:
					'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
			},
			{
				property: 'og:site_name',
				content: SITE_NAME,
			},
			{
				property: 'og:locale',
				content: site.locale,
			},
			{
				property: 'og:image',
				content: absoluteUrl('/og.png'),
			},
			{
				property: 'og:image:width',
				content: '1200',
			},
			{
				property: 'og:image:height',
				content: '630',
			},
			{
				property: 'og:image:alt',
				content: `${SITE_NAME} — ${SITE_SLOGAN}`,
			},
			{
				name: 'twitter:site',
				content: site.twitter,
			},
			{
				name: 'twitter:image',
				content: absoluteUrl('/og.png'),
			},
			{
				name: 'twitter:image:alt',
				content: `${SITE_NAME} — ${SITE_SLOGAN}`,
			},
		],
		scripts: [
			jsonLd(organizationSchema(categories.map((category) => category.name))),
			jsonLd(websiteSchema()),
		],
		links: [
			{
				rel: 'stylesheet',
				href: appCss,
			},
			{
				rel: 'icon',
				href: '/favicon.ico',
				sizes: '48x48',
			},
			{
				rel: 'icon',
				href: '/favicon-96.png',
				type: 'image/png',
				sizes: '96x96',
			},
			{
				rel: 'icon',
				href: '/favicon.svg',
				type: 'image/svg+xml',
			},
			{
				rel: 'apple-touch-icon',
				href: '/apple-touch-icon.png',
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
			</head>
			<body className='min-h-screen flex flex-col'>
				<SmoothScroll>
					<Header />
					<main className='flex-1'>{children}</main>
					<Footer />
				</SmoothScroll>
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
				<Toaster richColors />
				<Scripts />
			</body>
		</html>
	);
}
