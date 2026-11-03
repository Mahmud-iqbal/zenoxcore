import { TanStackDevtools } from '@tanstack/react-devtools';
import { createRootRoute, HeadContent, Scripts } from '@tanstack/react-router';
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { NotFound } from '@/components/not-found';
import { Toaster } from '@/components/ui/sonner';
import { SmoothScroll } from '@/context/smooth-scroll';
import { getSession } from '@/server/session';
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
				title: 'TanStack Start Starter',
			},
		],
		links: [
			{
				rel: 'stylesheet',
				href: appCss,
			},
		],
	}),
	shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
	const { session } = Route.useRouteContext();

	return (
		<html lang='en'>
			<head>
				<HeadContent />
			</head>
			<body className='min-h-screen flex flex-col'>
				<SmoothScroll>
					<Header session={session} />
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
