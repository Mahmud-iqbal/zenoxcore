import {
	type Icon,
	IconArticle,
	IconBriefcase,
	IconInbox,
	IconMail,
	IconUserSearch,
	IconWorld,
} from '@tabler/icons-react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { CardTitle } from '@/components/ui/card';
import { faqCategories } from '@/data/faq';
import { categories } from '@/data/services';
import { projects } from '@/data/work';

export const Route = createFileRoute('/dashboard/')({
	component: DashboardHome,
});

const sections: {
	title: string;
	description: string;
	to:
		| '/dashboard/blog'
		| '/dashboard/work'
		| '/dashboard/services'
		| '/dashboard/leads'
		| '/dashboard/enquiries'
		| '/dashboard/subscribers';
	icon: Icon;
	count?: number;
}[] = [
	{
		title: 'Blog',
		description: 'Posts and categories',
		to: '/dashboard/blog',
		icon: IconArticle,
	},
	{
		title: 'Work',
		description: 'Case studies',
		to: '/dashboard/work',
		icon: IconBriefcase,
		count: projects.length,
	},
	{
		title: 'Services',
		description: 'Service catalogue',
		to: '/dashboard/services',
		icon: IconWorld,
		count: categories.length,
	},
	{
		title: 'Leads',
		description: 'Sales pipeline',
		to: '/dashboard/leads',
		icon: IconUserSearch,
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
				<p className='mt-1 text-sm text-muted-foreground'>
					{faqCategories.length} FAQ topics · {categories.length} services ·{' '}
					{projects.length} case studies on the live site.
				</p>

				<div className='mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
					{sections.map(
						({ title, description, to, icon: SectionIcon, count }) => (
							<Link
								key={title}
								to={to}
								className='group rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50'
							>
								<div className='flex items-start justify-between'>
									<span className='flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary'>
										<SectionIcon className='size-4' aria-hidden />
									</span>
									{count !== undefined ? (
										<span className='text-sm font-semibold text-muted-foreground'>
											{count}
										</span>
									) : null}
								</div>
								<CardTitle className='mt-5 text-base'>{title}</CardTitle>
								<p className='mt-1 text-sm text-muted-foreground'>
									{description}
								</p>
							</Link>
						),
					)}
				</div>
			</div>
		</main>
	);
}
