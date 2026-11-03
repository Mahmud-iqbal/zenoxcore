import {
	createFileRoute,
	Link,
	Outlet,
	redirect,
} from '@tanstack/react-router';
import { getSession } from '@/lib/auth.functions';

export const Route = createFileRoute('/dashboard')({
	beforeLoad: async () => {
		const session = await getSession();

		if (!session) {
			throw redirect({ to: '/login' });
		}

		return { user: session.user };
	},
	errorComponent: DashboardError,
	component: DashboardLayoutComponent,
});

function DashboardError() {
	return (
		<main className='min-h-[calc(100svh-4rem)] bg-muted/25'>
			<div className='mx-auto max-w-7xl px-4 py-10 text-center sm:px-6 lg:px-8'>
				<h1 className='font-heading text-2xl font-semibold'>
					Something went wrong
				</h1>
				<p className='mt-2 text-sm text-muted-foreground'>
					An error occurred in the dashboard. Please try refreshing the page.
				</p>
				<Link
					to='/dashboard'
					className='mt-6 inline-flex h-10 items-center rounded-md border border-border bg-background px-4 text-sm font-medium hover:bg-muted'
				>
					Back to overview
				</Link>
			</div>
		</main>
	);
}

function DashboardLayoutComponent() {
	return (
		<div className='dashboard-layout-container'>
			{/* You can put persistent dashboard sidebar/nav here */}
			<header className='border-b px-6 py-4 flex justify-between items-center'>
				<h2 className='font-bold text-lg'>Zenox Core Dashboard</h2>
				<nav className='flex gap-4'>
					<Link to='/dashboard' className='text-sm hover:underline'>
						Overview
					</Link>
					<Link to='/dashboard' className='text-sm hover:underline'>
						Settings
					</Link>
				</nav>
			</header>

			<main className='p-6'>
				<Outlet />
			</main>
		</div>
	);
}
