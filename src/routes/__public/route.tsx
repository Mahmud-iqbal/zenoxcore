import { createFileRoute, Outlet } from '@tanstack/react-router';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';

export const Route = createFileRoute('/__public')({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div>
			<Header />
			<Outlet />
			<Footer />
		</div>
	);
}
