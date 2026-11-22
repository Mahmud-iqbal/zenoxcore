import { IconMail } from '@tabler/icons-react';
import { createFileRoute } from '@tanstack/react-router';
import { Badge } from '@/components/ui/badge';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
import { getSubscribers } from '@/server/newsletter';

export const Route = createFileRoute('/dashboard/subscribers')({
	loader: () => getSubscribers(),
	component: SubscribersPage,
});

function formatDate(value: Date | string) {
	return new Intl.DateTimeFormat('en-GB', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	}).format(new Date(value));
}

function SubscribersPage() {
	const subscribers = Route.useLoaderData();

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-5xl'>
				<div className='flex items-end justify-between gap-4'>
					<div>
						<h1 className='font-heading text-2xl font-semibold'>Subscribers</h1>
						<p className='mt-1 text-sm text-muted-foreground'>
							People who joined from the newsletter form — not leads or contact
							enquiries.
						</p>
					</div>
					<Badge variant='outline' className='shrink-0'>
						{
							subscribers.filter((s) => s.verifiedAt && !s.unsubscribedAt)
								.length
						}{' '}
						active /{' '}
						{
							subscribers.filter((s) => !s.verifiedAt && !s.unsubscribedAt)
								.length
						}{' '}
						pending / {subscribers.length} total
					</Badge>
				</div>

				<div className='mt-8 overflow-hidden rounded-xl border border-border bg-card'>
					{subscribers.length === 0 ? (
						<div className='flex flex-col items-center justify-center px-6 py-16 text-center'>
							<span className='flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground'>
								<IconMail className='size-5' aria-hidden />
							</span>
							<p className='mt-4 font-medium'>No subscribers yet</p>
							<p className='mt-1 text-sm text-muted-foreground'>
								Sign-ups from the homepage newsletter will appear here.
							</p>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Email</TableHead>
									<TableHead>Subscribed</TableHead>
									<TableHead>Status</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{subscribers.map((subscriber) => (
									<TableRow key={subscriber.id}>
										<TableCell className='font-medium'>
											{subscriber.email}
										</TableCell>
										<TableCell className='text-muted-foreground'>
											{formatDate(subscriber.createdAt)}
										</TableCell>
										<TableCell>
											<Badge
												variant={
													subscriber.unsubscribedAt
														? 'secondary'
														: subscriber.verifiedAt
															? 'default'
															: 'outline'
												}
											>
												{subscriber.unsubscribedAt
													? 'Unsubscribed'
													: subscriber.verifiedAt
														? 'Active'
														: 'Pending'}
											</Badge>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</div>
			</div>
		</main>
	);
}
