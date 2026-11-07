import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react';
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
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import {
	NativeSelect,
	NativeSelectOption,
} from '@/components/ui/native-select';
import { formatMediumDate } from '@/lib/date';
import {
	ENQUIRY_STATUS_LABELS,
	ENQUIRY_STATUSES,
	type EnquiryStatus,
} from '@/lib/enquiries';
import { SITE_NAME, seo } from '@/lib/seo';
import { cn } from '@/lib/utils';
import type { ContactEnquiry } from '@/server/enquiries/db';
import {
	deleteContactEnquiryFn,
	listContactEnquiriesFn,
	updateContactEnquiryStatusFn,
} from '@/server/enquiries/functions';

type EnquirySearch = { page?: number };

export const Route = createFileRoute('/dashboard/enquiries')({
	validateSearch: (search: Record<string, unknown>): EnquirySearch => {
		const page = Number.parseInt(String(search.page ?? ''), 10);
		return Number.isInteger(page) && page > 1 ? { page } : {};
	},
	loader: ({ location }) => {
		const search = location.search as EnquirySearch;
		return listContactEnquiriesFn({ data: { page: search.page } });
	},
	head: () =>
		seo({
			title: `Enquiries | Dashboard | ${SITE_NAME}`,
			description: 'Review messages submitted through the contact form.',
			path: '/dashboard/enquiries',
			noindex: true,
		}),
	component: EnquiriesRoute,
});

function EnquiriesRoute() {
	const { items, total, page, totalPages } = Route.useLoaderData();
	const router = useRouter();
	const [updatingId, setUpdatingId] = useState<number | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<ContactEnquiry | null>(null);
	const [deleting, setDeleting] = useState(false);

	async function updateStatus(id: number, status: EnquiryStatus) {
		setUpdatingId(id);
		try {
			const result = await updateContactEnquiryStatusFn({
				data: { id, status },
			});
			if (!result.updated) throw new Error('Enquiry not found.');
			await router.invalidate();
			toast.success('Enquiry status updated.');
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : 'Could not update enquiry.',
			);
		} finally {
			setUpdatingId(null);
		}
	}

	async function deleteEnquiry() {
		if (!deleteTarget || deleting) return;
		setDeleting(true);
		try {
			const result = await deleteContactEnquiryFn({
				data: { id: deleteTarget.id },
			});
			if (!result.deleted) throw new Error('Enquiry not found.');
			await router.invalidate();
			setDeleteTarget(null);
			toast.success('Enquiry deleted.');
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : 'Could not delete enquiry.',
			);
		} finally {
			setDeleting(false);
		}
	}

	return (
		<div className='flex flex-1 flex-col gap-6 p-4 pt-0'>
			<div>
				<h1 className='text-2xl font-semibold tracking-tight'>Enquiries</h1>
				<p className='text-muted-foreground'>
					Contact form submissions are stored separately from manually managed
					leads.
				</p>
			</div>

			{total === 0 ? (
				<Card>
					<CardHeader>
						<CardTitle>No enquiries yet</CardTitle>
						<CardDescription>
							Messages submitted through the contact form will appear here.
						</CardDescription>
					</CardHeader>
				</Card>
			) : (
				<>
					<p className='text-sm text-muted-foreground'>
						{total} {total === 1 ? 'enquiry' : 'enquiries'}
					</p>
					<ul className='space-y-4'>
						{items.map((enquiry) => (
							<li key={enquiry.id}>
								<Card>
									<CardHeader>
										<div className='flex flex-wrap items-start justify-between gap-3'>
											<div>
												<CardTitle className='text-lg'>
													{enquiry.name}
												</CardTitle>
												<CardDescription>
													<a
														href={`mailto:${enquiry.email}`}
														className='underline underline-offset-4'
													>
														{enquiry.email}
													</a>
													{enquiry.company && ` · ${enquiry.company}`}
												</CardDescription>
											</div>
											<div className='flex items-center gap-2'>
												<Badge variant='secondary'>{enquiry.status}</Badge>
												<time
													dateTime={enquiry.createdAt}
													className='text-sm text-muted-foreground'
												>
													{formatMediumDate(enquiry.createdAt)}
												</time>
											</div>
										</div>
									</CardHeader>
									<CardContent className='space-y-3'>
										<div className='flex flex-wrap gap-2 text-sm text-muted-foreground'>
											{enquiry.projectType && (
												<span>Project: {enquiry.projectType}</span>
											)}
											{enquiry.serviceName && (
												<span>Service: {enquiry.serviceName}</span>
											)}
											{enquiry.budget && <span>Budget: {enquiry.budget}</span>}
										</div>
										<NativeSelect
											aria-label={`Status for enquiry from ${enquiry.name}`}
											value={enquiry.status}
											disabled={updatingId === enquiry.id}
											onChange={(event) =>
												void updateStatus(
													enquiry.id,
													event.target.value as EnquiryStatus,
												)
											}
										>
											{ENQUIRY_STATUSES.map((status) => (
												<NativeSelectOption key={status} value={status}>
													{ENQUIRY_STATUS_LABELS[status]}
												</NativeSelectOption>
											))}
										</NativeSelect>
										<Button
											variant='destructive'
											size='sm'
											disabled={updatingId === enquiry.id}
											onClick={() => setDeleteTarget(enquiry)}
										>
											Delete enquiry
										</Button>
										<p className='whitespace-pre-wrap break-words text-sm leading-relaxed'>
											{enquiry.message}
										</p>
									</CardContent>
								</Card>
							</li>
						))}
					</ul>

					<nav
						aria-label='Enquiry pages'
						className='flex items-center justify-between'
					>
						<Link
							to='/dashboard/enquiries'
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
							to='/dashboard/enquiries'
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
						<AlertDialogTitle>Delete this enquiry?</AlertDialogTitle>
						<AlertDialogDescription>
							{deleteTarget
								? `The enquiry from ${deleteTarget.name} will be permanently deleted.`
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
								void deleteEnquiry();
							}}
						>
							Delete enquiry
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
