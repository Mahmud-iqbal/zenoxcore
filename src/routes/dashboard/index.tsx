import {
	type Icon,
	IconArticle,
	IconFileText,
	IconInbox,
	IconMail,
	IconMessageCircle,
	IconPointer2,
	IconUserPlus,
	IconUserQuestion,
	IconUserSearch,
} from '@tabler/icons-react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import {
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from '@/components/ui/chart';
import { getAdminPostsPage } from '@/server/admin/posts';
import { getChatAdminData } from '@/server/chat-admin';
import { getEnquiries } from '@/server/contact';
import { getSubscribers } from '@/server/newsletter';

export const Route = createFileRoute('/dashboard/')({
	loader: async () => {
		const [finder, enquiries, subscribers, published, drafts] =
			await Promise.all([
				getChatAdminData(),
				getEnquiries(),
				getSubscribers(),
				getAdminPostsPage({ data: { status: 'published', page: 1 } }),
				getAdminPostsPage({ data: { status: 'draft', page: 1 } }),
			]);
		return { finder, enquiries, subscribers, published, drafts };
	},
	component: DashboardHome,
});

const finderConfig = {
	questions: { label: 'Questions', color: 'var(--primary)' },
	clicks: { label: 'Page clicks', color: 'var(--chart-1)' },
} satisfies ChartConfig;

const contactConfig = {
	enquiries: { label: 'Enquiries', color: 'var(--chart-2)' },
	signups: { label: 'New subscribers', color: 'var(--chart-3)' },
} satisfies ChartConfig;

const gradients = [
	{ id: 'questionsGradient', color: 'var(--primary)' },
	{ id: 'clicksGradient', color: 'var(--chart-1)' },
	{ id: 'enquiriesGradient', color: 'var(--chart-2)' },
	{ id: 'signupsGradient', color: 'var(--chart-3)' },
];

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

const last7Days = () =>
	Array.from({ length: 7 }, (_, index) => {
		const day = new Date();
		day.setHours(0, 0, 0, 0);
		day.setDate(day.getDate() - (6 - index));
		return {
			key: day.toDateString(),
			label: day.toLocaleDateString('en-GB', { weekday: 'short' }),
		};
	});

function DashboardHome() {
	const { user } = Route.useRouteContext();
	const { finder, enquiries, subscribers, published, drafts } =
		Route.useLoaderData();

	const today = new Date().toDateString();
	const stats: { label: string; value: number; icon: Icon }[] = [
		{
			label: 'Questions today',
			value: finder.questions.filter(
				(item) => new Date(item.createdAt).toDateString() === today,
			).length,
			icon: IconMessageCircle,
		},
		{
			label: 'Page clicks today',
			value: finder.clicks.filter(
				(item) => new Date(item.createdAt).toDateString() === today,
			).length,
			icon: IconPointer2,
		},
		{
			label: 'Lead questions',
			value: finder.questions.filter((item) => item.leadKind).length,
			icon: IconUserSearch,
		},
		{
			label: 'Content gaps',
			value: finder.questions.filter((item) => item.unanswered).length,
			icon: IconUserQuestion,
		},
		{
			label: 'New enquiries',
			value: enquiries.filter((item) => item.status === 'new').length,
			icon: IconInbox,
		},
		{
			label: 'Active subscribers',
			value: subscribers.filter((item) => !item.unsubscribedAt).length,
			icon: IconUserPlus,
		},
		{
			label: 'Published posts',
			value: published.total,
			icon: IconFileText,
		},
		{
			label: 'Draft posts',
			value: drafts.total,
			icon: IconFileText,
		},
	];

	const finderDays = last7Days().map(({ key, label }) => ({
		label,
		questions: finder.questions.filter(
			(item) => new Date(item.createdAt).toDateString() === key,
		).length,
		clicks: finder.clicks.filter(
			(item) => new Date(item.createdAt).toDateString() === key,
		).length,
	}));

	const contactDays = last7Days().map(({ key, label }) => ({
		label,
		enquiries: enquiries.filter(
			(item) => new Date(item.createdAt).toDateString() === key,
		).length,
		signups: subscribers.filter(
			(item) => new Date(item.createdAt).toDateString() === key,
		).length,
	}));

	const topPages = Object.entries(
		finder.clicks.reduce<Record<string, number>>((counts, click) => {
			counts[click.url] = (counts[click.url] ?? 0) + 1;
			return counts;
		}, {}),
	)
		.sort((a, b) => b[1] - a[1])
		.slice(0, 5);

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-6xl'>
				<div>
					<h1 className='font-heading text-2xl font-semibold'>
						Welcome back, {user.name}.
					</h1>
					<p className='mt-1 text-sm text-muted-foreground'>
						A snapshot of your content, enquiries and site finder.
					</p>
				</div>

				<div className='mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
					{stats.map(({ label, value, icon: StatIcon }) => (
						<Card key={label} className='gap-3 py-4'>
							<CardHeader className='flex flex-row items-center justify-between gap-2 px-4'>
								<CardDescription className='text-xs'>{label}</CardDescription>
								<StatIcon
									className='size-4 text-muted-foreground'
									aria-hidden
								/>
							</CardHeader>
							<CardContent className='px-4'>
								<p className='text-2xl font-semibold tabular-nums'>{value}</p>
							</CardContent>
						</Card>
					))}
				</div>

				<div className='mt-4 grid gap-4 lg:grid-cols-2'>
					<Card>
						<CardHeader>
							<CardTitle className='font-heading text-lg'>
								Finder activity
							</CardTitle>
							<CardDescription>
								Questions asked and pages opened over the last 7 days.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<ChartContainer config={finderConfig} className='h-56 w-full'>
								<AreaChart data={finderDays} accessibilityLayer>
									<defs>
										{gradients.slice(0, 2).map((gradient) => (
											<linearGradient
												key={gradient.id}
												id={gradient.id}
												x1='0'
												y1='0'
												x2='0'
												y2='1'
											>
												<stop
													offset='5%'
													stopColor={gradient.color}
													stopOpacity={0.3}
												/>
												<stop
													offset='95%'
													stopColor={gradient.color}
													stopOpacity={0}
												/>
											</linearGradient>
										))}
									</defs>
									<CartesianGrid vertical={false} strokeDasharray='3 3' />
									<XAxis
										dataKey='label'
										tickLine={false}
										axisLine={false}
										tickMargin={8}
										fontSize={11}
									/>
									<ChartTooltip content={<ChartTooltipContent />} />
									<Area
										type='monotone'
										dataKey='questions'
										stroke='var(--primary)'
										fill='url(#questionsGradient)'
										strokeWidth={2}
									/>
									<Area
										type='monotone'
										dataKey='clicks'
										stroke='var(--chart-1)'
										fill='url(#clicksGradient)'
										strokeWidth={2}
									/>
								</AreaChart>
							</ChartContainer>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle className='font-heading text-lg'>
								Incoming & sign-ups
							</CardTitle>
							<CardDescription>
								Enquiries and newsletter subscribers over the last 7 days.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<ChartContainer config={contactConfig} className='h-56 w-full'>
								<AreaChart data={contactDays} accessibilityLayer>
									<defs>
										{gradients.slice(2).map((gradient) => (
											<linearGradient
												key={gradient.id}
												id={gradient.id}
												x1='0'
												y1='0'
												x2='0'
												y2='1'
											>
												<stop
													offset='5%'
													stopColor={gradient.color}
													stopOpacity={0.3}
												/>
												<stop
													offset='95%'
													stopColor={gradient.color}
													stopOpacity={0}
												/>
											</linearGradient>
										))}
									</defs>
									<CartesianGrid vertical={false} strokeDasharray='3 3' />
									<XAxis
										dataKey='label'
										tickLine={false}
										axisLine={false}
										tickMargin={8}
										fontSize={11}
									/>
									<ChartTooltip content={<ChartTooltipContent />} />
									<Area
										type='monotone'
										dataKey='enquiries'
										stroke='var(--chart-2)'
										fill='url(#enquiriesGradient)'
										strokeWidth={2}
									/>
									<Area
										type='monotone'
										dataKey='signups'
										stroke='var(--chart-3)'
										fill='url(#signupsGradient)'
										strokeWidth={2}
									/>
								</AreaChart>
							</ChartContainer>
						</CardContent>
					</Card>
				</div>

				<div className='mt-4 grid gap-4 lg:grid-cols-2'>
					<Card>
						<CardHeader>
							<CardTitle className='font-heading text-base'>
								Recent enquiries
							</CardTitle>
							<CardDescription>
								Latest messages from the contact form.
							</CardDescription>
						</CardHeader>
						<CardContent>
							{enquiries.length === 0 ? (
								<p className='text-sm text-muted-foreground'>
									No enquiries yet.
								</p>
							) : (
								<ul className='space-y-2'>
									{enquiries.slice(0, 5).map((item) => (
										<li
											key={item.id}
											className='flex items-center justify-between gap-3 text-sm'
										>
											<span className='truncate'>
												<span className='font-medium'>{item.name}</span>
												<span className='ml-2 text-muted-foreground'>
													{item.email}
												</span>
											</span>
											<span className='shrink-0 text-xs text-muted-foreground'>
												{item.status}
											</span>
										</li>
									))}
								</ul>
							)}
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle className='font-heading text-base'>
								Top finder pages
							</CardTitle>
							<CardDescription>
								Pages visitors opened from finder answers.
							</CardDescription>
						</CardHeader>
						<CardContent>
							{topPages.length === 0 ? (
								<p className='text-sm text-muted-foreground'>
									No clicks recorded yet.
								</p>
							) : (
								<ul className='space-y-2'>
									{topPages.map(([url, count]) => (
										<li
											key={url}
											className='flex items-center justify-between gap-3 text-sm'
										>
											<span className='truncate text-primary'>
												{url.replace(/^https?:\/\/[^/]+/, '') || '/'}
											</span>
											<span className='shrink-0 text-xs text-muted-foreground'>
												{count} clicks
											</span>
										</li>
									))}
								</ul>
							)}
						</CardContent>
					</Card>
				</div>

				<h2 className='mt-8 font-heading text-lg font-semibold'>
					Manage content
				</h2>
				<div className='mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
					{sections.map(({ title, description, to, icon: SectionIcon }) => (
						<Link
							key={title}
							to={to}
							className='group rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50'
						>
							<span className='flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary'>
								<SectionIcon className='size-4' aria-hidden />
							</span>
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
