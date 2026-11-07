// Admin overview: real lead and blog metrics rendered from the route loader.
// Enquiries and users are still placeholders, so they are not counted here.
import {
	IconArticle,
	IconEye,
	IconPlus,
	IconUserSearch,
	IconUsers,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { BLOG_STATUS_LABELS, type BlogStatus } from '@/lib/blog';
import type { DashboardLeadRow, DashboardOverview } from '@/lib/dashboard';
import { formatMediumDate } from '@/lib/date';
import { LEAD_STATUS_LABELS, LEAD_STATUSES, type LeadStatus } from '@/lib/lead';
import { cn } from '@/lib/utils';
import { statusVariant } from '../leads/lead-ui';

const LEAD_BAR_COLORS: Record<LeadStatus, string> = {
	new: 'bg-sky-500',
	contacted: 'bg-blue-500',
	qualified: 'bg-violet-500',
	proposal: 'bg-amber-500',
	won: 'bg-emerald-500',
	lost: 'bg-destructive',
};

function blogStatusVariant(
	status: BlogStatus,
): 'default' | 'secondary' | 'outline' {
	switch (status) {
		case 'published':
			return 'default';
		case 'archived':
			return 'outline';
		default:
			return 'secondary';
	}
}

function leadLabel(lead: DashboardLeadRow): string {
	return lead.name ?? lead.companyName ?? `Lead #${lead.id}`;
}

function leadMeta(lead: DashboardLeadRow): string {
	return [lead.companyName, formatMediumDate(lead.createdAt)]
		.filter(Boolean)
		.join(' · ');
}

function EmptyHint({ children }: { children: ReactNode }) {
	return (
		<p className='py-6 text-center text-sm text-muted-foreground'>{children}</p>
	);
}

export function DashboardOverviewPage({
	overview,
	userName,
}: {
	overview: DashboardOverview;
	userName?: string | null;
}) {
	const { leads, blog } = overview;
	const openLeads =
		leads.byStatus.contacted +
		leads.byStatus.qualified +
		leads.byStatus.proposal;

	const statCards = [
		{
			label: 'Total leads',
			value: leads.total,
			hint:
				leads.last7Days === 0
					? 'No new leads this week'
					: `${leads.last7Days.toLocaleString('en-US')} added in the last 7 days`,
			icon: IconUserSearch,
			to: '/dashboard/leads' as const,
		},
		{
			label: 'Open pipeline',
			value: openLeads,
			hint: `${leads.byStatus.won.toLocaleString('en-US')} won · ${leads.byStatus.lost.toLocaleString('en-US')} lost`,
			icon: IconUsers,
			to: '/dashboard/leads' as const,
		},
		{
			label: 'Published posts',
			value: blog.byStatus.published,
			hint: `${blog.byStatus.draft.toLocaleString('en-US')} drafts in progress`,
			icon: IconArticle,
			to: '/dashboard/blog' as const,
		},
		{
			label: 'Article views',
			value: blog.totalViews,
			hint: `Across ${blog.total.toLocaleString('en-US')} posts`,
			icon: IconEye,
			to: '/dashboard/blog' as const,
		},
	];

	return (
		<div className='space-y-6'>
			<header className='flex flex-wrap items-end justify-between gap-4'>
				<div>
					<p className='font-mono text-xs tracking-[0.24em] text-primary uppercase'>
						Dashboard
					</p>
					<h1 className='mt-1 font-heading text-2xl font-semibold tracking-tight'>
						Overview
					</h1>
					<p className='mt-1 text-sm text-muted-foreground'>
						{userName ? `Welcome back, ${userName}. ` : ''}
						Here is what is happening across the site.
					</p>
				</div>
				<div className='flex flex-wrap items-center gap-2'>
					<Link
						to='/dashboard/blog/new'
						className={cn(
							buttonVariants({ variant: 'outline', size: 'sm' }),
							'gap-1.5',
						)}
					>
						<IconArticle className='size-4' />
						New post
					</Link>
					<Link
						to='/dashboard/leads/new'
						className={cn(buttonVariants({ size: 'sm' }), 'gap-1.5')}
					>
						<IconPlus className='size-4' />
						New lead
					</Link>
				</div>
			</header>

			<div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
				{statCards.map((card) => {
					const Icon = card.icon;
					return (
						<Link key={card.label} to={card.to} className='group block'>
							<Card
								size='sm'
								className='h-full transition-colors group-hover:bg-muted/40'
							>
								<CardHeader>
									<CardDescription>{card.label}</CardDescription>
									<CardTitle className='text-2xl font-semibold tabular-nums'>
										{card.value.toLocaleString('en-US')}
									</CardTitle>
									<CardAction>
										<span className='flex size-8 items-center justify-center rounded-md bg-muted text-muted-foreground transition-colors group-hover:text-primary'>
											<Icon className='size-4' />
										</span>
									</CardAction>
								</CardHeader>
								<CardContent>
									<p className='text-xs text-muted-foreground'>{card.hint}</p>
								</CardContent>
							</Card>
						</Link>
					);
				})}
			</div>

			<div className='grid gap-4 xl:grid-cols-5'>
				<Card size='sm' className='xl:col-span-2'>
					<CardHeader>
						<CardTitle>Lead pipeline</CardTitle>
						<CardDescription>
							{leads.total === 0
								? 'No leads yet.'
								: `${openLeads.toLocaleString('en-US')} open across the pipeline.`}
						</CardDescription>
						<CardAction>
							<Link
								to='/dashboard/leads'
								className={buttonVariants({ variant: 'ghost', size: 'sm' })}
							>
								View all
							</Link>
						</CardAction>
					</CardHeader>
					<CardContent>
						{leads.total === 0 ? (
							<EmptyHint>
								Add your first lead to start tracking the sales pipeline.
							</EmptyHint>
						) : (
							<div className='space-y-3'>
								{LEAD_STATUSES.map((status) => {
									const count = leads.byStatus[status];
									const percent = Math.round((count / leads.total) * 100);
									return (
										<div key={status}>
											<div className='flex items-center justify-between gap-2 text-sm'>
												<span>{LEAD_STATUS_LABELS[status]}</span>
												<span className='text-xs tabular-nums text-muted-foreground'>
													{count.toLocaleString('en-US')} · {percent}%
												</span>
											</div>
											<div className='mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted'>
												<div
													className={cn(
														'h-full rounded-full',
														LEAD_BAR_COLORS[status],
													)}
													style={{ width: `${percent}%` }}
												/>
											</div>
										</div>
									);
								})}
							</div>
						)}
					</CardContent>
				</Card>

				<Card size='sm' className='xl:col-span-3'>
					<CardHeader>
						<CardTitle>Recent leads</CardTitle>
						<CardDescription>
							The five most recently added contacts.
						</CardDescription>
						<CardAction>
							<Link
								to='/dashboard/leads'
								className={buttonVariants({ variant: 'ghost', size: 'sm' })}
							>
								View all
							</Link>
						</CardAction>
					</CardHeader>
					<CardContent>
						{leads.recent.length === 0 ? (
							<EmptyHint>No leads have been added yet.</EmptyHint>
						) : (
							<ul className='divide-y divide-border'>
								{leads.recent.map((lead) => (
									<li key={lead.id}>
										<Link
											to='/dashboard/leads/$id/edit'
											params={{ id: String(lead.id) }}
											className='-mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-2.5 transition-colors hover:bg-muted/60'
										>
											<div className='min-w-0'>
												<p className='truncate text-sm font-medium'>
													{leadLabel(lead)}
												</p>
												<p className='truncate text-xs text-muted-foreground'>
													{leadMeta(lead)}
												</p>
											</div>
											<Badge
												variant={statusVariant(lead.status)}
												className='h-5 shrink-0 px-1.5 text-[10px]'
											>
												{LEAD_STATUS_LABELS[lead.status]}
											</Badge>
										</Link>
									</li>
								))}
							</ul>
						)}
					</CardContent>
				</Card>
			</div>

			<Card size='sm'>
				<CardHeader>
					<CardTitle>Recent posts</CardTitle>
					<CardDescription>
						Recently published or updated articles.
					</CardDescription>
					<CardAction>
						<Link
							to='/dashboard/blog'
							className={buttonVariants({ variant: 'ghost', size: 'sm' })}
						>
							Manage posts
						</Link>
					</CardAction>
				</CardHeader>
				<CardContent>
					{blog.recent.length === 0 ? (
						<EmptyHint>No posts yet. Write your first article.</EmptyHint>
					) : (
						<ul className='divide-y divide-border'>
							{blog.recent.map((post) => (
								<li key={post.id}>
									<Link
										to='/dashboard/blog/$id/edit'
										params={{ id: String(post.id) }}
										className='-mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-2.5 transition-colors hover:bg-muted/60'
									>
										<div className='min-w-0'>
											<p className='truncate text-sm font-medium'>
												{post.title}
											</p>
											<p className='truncate text-xs text-muted-foreground'>
												{BLOG_STATUS_LABELS[post.status]} · Updated{' '}
												{formatMediumDate(post.updatedAt)}
											</p>
										</div>
										<div className='flex shrink-0 items-center gap-2'>
											<Badge
												variant={blogStatusVariant(post.status)}
												className='h-5 px-1.5 text-[10px]'
											>
												{BLOG_STATUS_LABELS[post.status]}
											</Badge>
											<span className='hidden items-center gap-1 text-xs tabular-nums text-muted-foreground sm:flex'>
												<IconEye className='size-3.5' />
												{post.viewCount.toLocaleString('en-US')}
											</span>
										</div>
									</Link>
								</li>
							))}
						</ul>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
