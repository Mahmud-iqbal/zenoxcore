import {
	createFileRoute,
	Link,
	Outlet,
	redirect,
	useLocation,
} from '@tanstack/react-router';
import { AppSidebar } from '@/components/layout/dashboard/app-sidebar';
import { getDashboardPageTitle } from '@/components/layout/dashboard/nav-data';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Separator } from '@/components/ui/separator';
import {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from '@/components/ui/sidebar';
import { getSession } from '@/lib/auth.functions';

export const Route = createFileRoute('/dashboard')({
	beforeLoad: async () => {
		const session = await getSession();

		// 1. Check if user is logged in at all
		if (!session || !session.user) {
			throw redirect({ to: '/login' });
		}

		// 2. Restrict to admin only
		if (session.user.role !== 'admin') {
			throw redirect({ to: '/' });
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
	const { user } = Route.useRouteContext();
	const pathname = useLocation({ select: (location) => location.pathname });
	const pageTitle = getDashboardPageTitle(pathname);

	return (
		<main>
			<SidebarProvider>
				<AppSidebar user={user} />
				<SidebarInset>
					<Header />
					<header className='flex h-16 shrink-0 items-center gap-2'>
						<div className='flex items-center gap-2 px-4'>
							<SidebarTrigger className='-ml-1' />
							<Separator
								orientation='vertical'
								className='mr-2 data-[orientation=vertical]:h-4'
							/>
							<Breadcrumb>
								<BreadcrumbList>
									<BreadcrumbItem className='hidden md:block'>
										<BreadcrumbLink render={<Link to='/dashboard' />}>
											Dashboard
										</BreadcrumbLink>
									</BreadcrumbItem>
									<BreadcrumbSeparator className='hidden md:block' />
									<BreadcrumbItem>
										<BreadcrumbPage>{pageTitle}</BreadcrumbPage>
									</BreadcrumbItem>
								</BreadcrumbList>
							</Breadcrumb>
						</div>
					</header>
					<Outlet />
					<Footer />
				</SidebarInset>
			</SidebarProvider>
		</main>
	);
}
