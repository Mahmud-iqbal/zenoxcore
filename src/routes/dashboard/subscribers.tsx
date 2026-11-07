import {
	IconArrowLeft,
	IconArrowRight,
	IconLoader2,
} from '@tabler/icons-react';
import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { toast } from 'sonner';
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { formatMediumDate } from '@/lib/date';
import { SITE_NAME, seo } from '@/lib/seo';
import { cn } from '@/lib/utils';
import type { NewsletterSubscriber } from '@/server/newsletter/db';
import {
	deleteNewsletterSubscriberFn,
	listNewsletterSubscribersFn,
	setNewsletterSubscriberStatusFn,
} from '@/server/newsletter/functions';

type SubscriberSearch = { page?: number };

export const Route = createFileRoute('/dashboard/subscribers')({
	validateSearch: (search: Record<string, unknown>): SubscriberSearch => {
		const page = Number.parseInt(String(search.page ?? ''), 10);
		return Number.isInteger(page) && page > 1 ? { page } : {};
	},
	loader: ({ location }) => {
		const search = location.search as SubscriberSearch;
		return listNewsletterSubscribersFn({ data: { page: search.page } });
	},
	head: () =>
		seo({
			title: `Subscribers | Dashboard | ${SITE_NAME}`,
			description: 'Manage newsletter subscribers and consent withdrawals.',
			path: '/dashboard/subscribers',
			noindex: true,
		}),
	component: SubscribersRoute,
});

function SubscribersRoute() {
	const { items, total, page, totalPages } = Route.useLoaderData();
	const router = useRouter();
	const [deleteTarget, setDeleteTarget] = useState<NewsletterSubscriber | null>(
		null,
	);
	const [busyId, setBusyId] = useState<number | null>(null);
	const [deleting, setDeleting] = useState(false);

	async function updateStatus(
		subscriber: NewsletterSubscriber,
		status: 'unsubscribed',
	) {
		setBusyId(subscriber.id);
		try {
			const result = await setNewsletterSubscriberStatusFn({
				data: { id: subscriber.id, status },
			});
			if (!result.updated) throw new Error('Subscriber not found.');
			await router.invalidate();
			toast.success('Subscriber marked as unsubscribed.');
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : 'Could not update subscriber.',
			);
		} finally {
			setBusyId(null);
		}
	}

	async function deleteSubscriber() {
		if (!deleteTarget || deleting) return;
		setDeleting(true);
		try {
			const result = await deleteNewsletterSubscriberFn({
				data: { id: deleteTarget.id },
			});
			if (!result.deleted) throw new Error('Subscriber not found.');
			await router.invalidate();
			setDeleteTarget(null);
			toast.success('Subscriber data deleted.');
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : 'Could not delete subscriber.',
			);
		} finally {
			setDeleting(false);
		}
	}

	return (
		<div className='flex flex-1 flex-col gap-6 p-4 pt-0'>
			<div>
				<h1 className='text-2xl font-semibold tracking-tight'>Subscribers</h1>
				<p className='text-muted-foreground'>
					Newsletter signups are stored separately from enquiries and manual
					leads. No newsletter emails are sent yet.
				</p>
			</div>

			{total === 0 ? (
				<Card>
					<CardHeader>
						<CardTitle>No subscribers yet</CardTitle>
						<CardDescription>
							Visitors who sign up for newsletter updates will appear here.
						</CardDescription>
					</CardHeader>
				</Card>
			) : (
				<>
					<p className='text-sm text-muted-foreground'>
						{total} {total === 1 ? 'subscriber' : 'subscribers'}
					</p>
					<ul className='space-y-3'>
						{items.map((subscriber) => (
							<li key={subscriber.id}>
								<Card>
									<CardHeader className='gap-4 sm:flex-row sm:items-center sm:justify-between'>
										<div className='space-y-1'>
											<CardTitle className='text-base'>
												<a
													href={`mailto:${subscriber.email}`}
													className='underline underline-offset-4'
												>
													{subscriber.email}
												</a>
											</CardTitle>
											<CardDescription>
												Consented {formatMediumDate(subscriber.consentAt)}
											</CardDescription>
										</div>
										<div className='flex flex-wrap items-center gap-2'>
											<Badge
												variant={
													subscriber.status === 'active'
														? 'default'
														: 'secondary'
												}
											>
												{subscriber.status}
											</Badge>
											{subscriber.status === 'active' ? (
												<Button
													variant='outline'
													size='sm'
													disabled={busyId === subscriber.id}
													onClick={() =>
														void updateStatus(subscriber, 'unsubscribed')
													}
												>
													Unsubscribe
												</Button>
											) : (
												<span className='text-sm text-muted-foreground'>
													New signup required to re-consent
												</span>
											)}
											<Button
												variant='destructive'
												size='sm'
												disabled={busyId === subscriber.id}
												onClick={() => setDeleteTarget(subscriber)}
											>
												Delete data
											</Button>
										</div>
									</CardHeader>
								</Card>
							</li>
						))}
					</ul>

					<nav
						aria-label='Subscriber pages'
						className='flex items-center justify-between'
					>
						<Link
							to='/dashboard/subscribers'
							search={{ page: Math.max(1, page - 1) }}
							aria-disabled={page <= 1}
							className={cn(
								buttonVariants({ variant: 'outline' }),
								page <= 1 && 'pointer-events-none opacity-50',
							)}
						>
							<IconArrowLeft aria-hidden />
							Previous
						</Link>
						<span className='text-sm text-muted-foreground'>
							Page {page} of {totalPages}
						</span>
						<Link
							to='/dashboard/subscribers'
							search={{ page: Math.min(totalPages, page + 1) }}
							aria-disabled={page >= totalPages}
							className={cn(
								buttonVariants({ variant: 'outline' }),
								page >= totalPages && 'pointer-events-none opacity-50',
							)}
						>
							Next
							<IconArrowRight aria-hidden />
						</Link>
					</nav>
				</>
			)}

			<AlertDialog
				open={deleteTarget !== null}
				onOpenChange={(open) => {
					if (!open && !deleting) setDeleteTarget(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete subscriber data?</AlertDialogTitle>
						<AlertDialogDescription>
							{deleteTarget
								? `${deleteTarget.email} will be permanently removed from the subscriber list.`
								: null}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
						<AlertDialogAction
							className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
							disabled={deleting}
							onClick={(event) => {
								event.preventDefault();
								void deleteSubscriber();
							}}
						>
							{deleting ? (
								<IconLoader2 className='size-4 animate-spin' />
							) : null}
							{deleting ? 'Deleting…' : 'Delete subscriber'}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
