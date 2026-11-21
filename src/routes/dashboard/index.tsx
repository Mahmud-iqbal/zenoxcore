import {
	type Icon,
	IconArticle,
	IconInbox,
	IconMail,
} from '@tabler/icons-react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { CardTitle } from '@/components/ui/card';

export const Route = createFileRoute('/dashboard/')({
	component: DashboardHome,
});

const sections: {
	title: string;
	description: string;
	to: '/dashboard/blog' | '/dashboard/enquiries' | '/dashboard/subscribers';
	icon: Icon;
}[] = [
	{
		title: 'Blog',
		description: 'Posts and categories',
		to: '/dashboard/blog',
		icon: IconArticle,
	},
	{
		title: 'Enquiries',
		description: 'Contact messages',
		to: '/dashboard/enquiries',
		icon: IconInbox,
	},
	{
		title: 'Subscribers',
		description: 'Newsletter sign-ups',
		to: '/dashboard/subscribers',
		icon: IconMail,
	},
];

function DashboardHome() {
	const { user } = Route.useRouteContext();

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-6xl'>
				<h1 className='font-heading text-2xl font-semibold'>
					Welcome back, {user.name}.
				</h1>
				<div className='mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
					{sections.map(({ title, description, to, icon: SectionIcon }) => (
						<Link
							key={title}
							to={to}
							className='group rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50'
						>
							<div className='flex items-start justify-between'>
								<span className='flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary'>
									<SectionIcon className='size-4' aria-hidden />
								</span>
							</div>
							<CardTitle className='mt-5 text-base'>{title}</CardTitle>
							<p className='mt-1 text-sm text-muted-foreground'>
								{description}
							</p>
						</Link>
					))}
				</div>
			</div>
		</main>
	);
}
