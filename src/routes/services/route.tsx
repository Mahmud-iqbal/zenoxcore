import { createFileRoute, Outlet } from '@tanstack/react-router';

export const Route = createFileRoute('/services')({
	component: RouteComponent,
});

function RouteComponent() {
	return <Outlet />;
}
