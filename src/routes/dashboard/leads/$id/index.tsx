import { IconBrandWhatsapp } from '@tabler/icons-react';
import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { FollowUpPanel } from '@/components/pages/dashboard/leads/follow-up-panel';
import { LeadDetails } from '@/components/pages/dashboard/leads/lead-details';
import { LEAD_STATUS_LABELS } from '@/components/pages/dashboard/leads/schemas';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { leadSubtitle, leadTitle, whatsappHref } from '@/lib/lead-details';
import { getAdminLead } from '@/server/admin/leads';

export const Route = createFileRoute('/dashboard/leads/$id/')({
	loader: async ({ params }) => {
		const result = await getAdminLead({ data: { id: params.id } });
		if (!result) throw notFound();
		return result;
	},
	component: LeadDetailPage,
});

function LeadDetailPage() {
	const { lead, followUps } = Route.useLoaderData();
	const title = leadTitle(lead);
	const subtitle = leadSubtitle(lead);
	const whatsapp = whatsappHref(lead.whatsapp ?? lead.phone);

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-6xl space-y-6'>
				<div className='flex flex-wrap items-start justify-between gap-4'>
					<div className='min-w-0'>
						<div className='flex flex-wrap items-center gap-2'>
							<h1 className='font-heading text-2xl font-semibold'>{title}</h1>
							<Badge variant='outline'>{LEAD_STATUS_LABELS[lead.status]}</Badge>
						</div>
						{subtitle ? (
							<p className='mt-1 break-all text-sm text-muted-foreground'>
								{subtitle}
							</p>
						) : null}
					</div>
					<div className='flex flex-wrap items-center gap-2'>
						{whatsapp ? (
							<a
								href={whatsapp}
								target='_blank'
								rel='noreferrer'
								className={buttonVariants({ variant: 'outline', size: 'sm' })}
							>
								<IconBrandWhatsapp className='size-4' aria-hidden />
								WhatsApp
							</a>
						) : null}
						<Link
							to='/dashboard/leads'
							className={buttonVariants({ variant: 'ghost', size: 'sm' })}
						>
							Back to leads
						</Link>
						<Link
							to='/dashboard/leads/$id/edit'
							params={{ id: lead.id }}
							className={buttonVariants({ size: 'sm' })}
						>
							Edit lead
						</Link>
					</div>
				</div>

				<div className='grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]'>
					<LeadDetails lead={lead} />
					<FollowUpPanel leadId={lead.id} followUps={followUps} />
				</div>
			</div>
		</main>
	);
}
