import { createFileRoute, Outlet } from '@tanstack/react-router';
import { AiChatWidget } from '@/components/layout/ai-chat-widget';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { ScrollReveal } from '@/components/motion/scroll-reveal';

export const Route = createFileRoute('/_public')({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div>
			<ScrollReveal />
			<Header />
			<Outlet />
			<Footer />
			<AiChatWidget />
		</div>
	);
}
