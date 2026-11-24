import {
	createFileRoute,
	Link,
	notFound,
	useRouter,
} from '@tanstack/react-router';
import { useState } from 'react';
import { FollowUpPanel } from '@/components/pages/dashboard/leads/follow-up-panel';
import {
	LeadForm,
	toDateTimeLocal,
} from '@/components/pages/dashboard/leads/lead-form';
import type { LeadFormValues } from '@/components/pages/dashboard/leads/schemas';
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
import { deleteLead, getAdminLead, updateLead } from '@/server/admin/leads';

export const Route = createFileRoute('/dashboard/leads/$id/edit')({
	loader: async ({ params }) => {
		const result = await getAdminLead({ data: { id: params.id } });
		if (!result) throw notFound();
		return result;
	},
	component: EditLeadPage,
});

function EditLeadPage() {
	const { lead, followUps } = Route.useLoaderData();
	const router = useRouter();
	const [busy, setBusy] = useState(false);
	const [confirming, setConfirming] = useState(false);

	const defaults: LeadFormValues = {
		name: lead.name ?? '',
		company: lead.company ?? '',
		email: lead.email ?? '',
		phone: lead.phone ?? '',
		whatsapp: lead.whatsapp ?? '',
		website: lead.website ?? '',
		linkedin: lead.linkedin ?? '',
		facebook: lead.facebook ?? '',
		instagram: lead.instagram ?? '',
		x: lead.x ?? '',
		source: lead.source,
		sourceDetail: lead.sourceDetail ?? '',
		service: lead.service ?? '',
		budget: lead.budget ?? '',
		status: lead.status,
		estimatedValue: lead.estimatedValue ?? '',
		nextFollowUpAt: toDateTimeLocal(lead.nextFollowUpAt),
		lastContactedAt: toDateTimeLocal(lead.lastContactedAt),
		notes: lead.notes ?? '',
		tags: lead.tags,
	};

	const remove = async () => {
		setBusy(true);
		try {
			await deleteLead({ data: { id: lead.id } });
			await router.navigate({ to: '/dashboard/leads' });
		} finally {
			setBusy(false);
		}
	};

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-6xl space-y-6'>
				<div className='flex flex-wrap items-center justify-between gap-3'>
					<div className='flex flex-wrap items-center gap-3'>
						<h1 className='font-heading text-2xl font-semibold'>Edit lead</h1>
						<Badge variant='outline'>{lead.status}</Badge>
					</div>
					<div className='flex items-center gap-2'>
						<Link
							to='/dashboard/leads'
							className={buttonVariants({ variant: 'ghost', size: 'sm' })}
						>
							Back to leads
						</Link>
						<Button
							type='button'
							variant='destructive'
							size='sm'
							onClick={() => setConfirming(true)}
						>
							Delete
						</Button>
					</div>
				</div>

				<div className='grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]'>
					<LeadForm
						defaultValues={defaults}
						submitLabel='Save changes'
						onSubmit={async (values) => {
							await updateLead({ data: { ...values, id: lead.id } });
						}}
					/>
					<FollowUpPanel leadId={lead.id} followUps={followUps} />
				</div>
			</div>

			<AlertDialog
				open={confirming}
				onOpenChange={(open) => {
					if (!open) setConfirming(false);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete this lead?</AlertDialogTitle>
						<AlertDialogDescription>
							The lead and its follow-up history will be removed. This cannot be
							undone.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction disabled={busy} onClick={() => void remove()}>
							Delete
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</main>
	);
}
