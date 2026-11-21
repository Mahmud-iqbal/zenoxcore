import {
	type Icon,
	IconArticle,
	IconInbox,
	IconMail,
	IconMessageCircle,
	IconPointer2,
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
import { getChatAdminData } from '@/server/chat-admin';

export const Route = createFileRoute('/dashboard/')({
	loader: () => getChatAdminData(),
	component: DashboardHome,
});

const activityConfig = {
	questions: { label: 'Questions', color: 'var(--primary)' },
	clicks: { label: 'Page clicks', color: 'var(--chart-1)' },
} satisfies ChartConfig;

const gradients = [
	{ id: 'questionsGradient', color: 'var(--primary)' },
	{ id: 'clicksGradient', color: 'var(--chart-1)' },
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

function DashboardHome() {
	const { user } = Route.useRouteContext();
	const data = Route.useLoaderData();

	const today = new Date().toDateString();
	const stats: { label: string; value: number; icon: Icon }[] = [
		{
			label: 'Questions today',
			value: data.questions.filter(
				(item) => new Date(item.createdAt).toDateString() === today,
			).length,
			icon: IconMessageCircle,
		},
		{
			label: 'Page clicks today',
			value: data.clicks.filter(
				(item) => new Date(item.createdAt).toDateString() === today,
			).length,
			icon: IconPointer2,
		},
		{
			label: 'Lead questions',
			value: data.questions.filter((item) => item.leadKind).length,
			icon: IconUserSearch,
		},
		{
			label: 'Content gaps',
			value: data.questions.filter((item) => item.unanswered).length,
			icon: IconUserQuestion,
		},
	];

	const days = Array.from({ length: 7 }, (_, index) => {
		const day = new Date();
		day.setHours(0, 0, 0, 0);
		day.setDate(day.getDate() - (6 - index));
		const key = day.toDateString();
		return {
			label: day.toLocaleDateString('en-GB', { weekday: 'short' }),
			questions: data.questions.filter(
				(item) => new Date(item.createdAt).toDateString() === key,
			).length,
			clicks: data.clicks.filter(
				(item) => new Date(item.createdAt).toDateString() === key,
			).length,
		};
	});

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-6xl'>
				<div>
					<h1 className='font-heading text-2xl font-semibold'>
						Welcome back, {user.name}.
					</h1>
					<p className='mt-1 text-sm text-muted-foreground'>
						Here's what the finder and your content have been up to.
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

				<Card className='mt-4'>
					<CardHeader>
						<CardTitle className='font-heading text-lg'>
							Finder activity
						</CardTitle>
						<CardDescription>
							Questions asked and pages opened over the last 7 days.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<ChartContainer config={activityConfig} className='h-60 w-full'>
							<AreaChart data={days} accessibilityLayer>
								<defs>
									{gradients.map((gradient) => (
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
