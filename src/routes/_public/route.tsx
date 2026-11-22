import { createFileRoute, Outlet, useMatchRoute } from '@tanstack/react-router';
import { AiChatWidget } from '@/components/layout/ai-chat-widget';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { ScrollReveal } from '@/components/motion/scroll-reveal';

export const Route = createFileRoute('/_public')({
	component: RouteComponent,
});

function RouteComponent() {
	const matchRoute = useMatchRoute();
	// No finder on the blog index or individual articles.
	const isBlogPage =
		Boolean(matchRoute({ to: '/blog' })) ||
		Boolean(matchRoute({ to: '/blog/$slug' }));

	return (
		<div>
			<ScrollReveal />
			<Header />
			<Outlet />
			<Footer />
			{!isBlogPage && <AiChatWidget />}
		</div>
	);
}
