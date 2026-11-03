import { createFileRoute, Outlet } from '@tanstack/react-router';

export const Route = createFileRoute('/__public/services')({
	component: RouteComponent,
});

function RouteComponent() {
	return <Outlet />;
}
