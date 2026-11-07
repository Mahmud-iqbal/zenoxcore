import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { LeadEditorPage } from '@/components/pages/dashboard/leads/lead-editor';
import { buttonVariants } from '@/components/ui/button';
import { leadTitle } from '@/lib/lead';
import { SITE_NAME, seo } from '@/lib/seo';
import { cn } from '@/lib/utils';
import { getLeadFn } from '@/server/leads/functions';

export const Route = createFileRoute('/dashboard/leads/$id/edit')({
	loader: async ({ params }) => {
		const id = Number.parseInt(params.id, 10);
		if (!Number.isInteger(id) || id < 1) throw notFound();

		const lead = await getLeadFn({ data: { id } });
		if (!lead) throw notFound();

		return { lead };
	},
	head: ({ loaderData }) =>
		seo({
			title: `${loaderData ? leadTitle(loaderData.lead) : 'Edit lead'} | Dashboard | ${SITE_NAME}`,
			description: 'Edit a lead in the sales pipeline.',
			path: '/dashboard/leads',
			noindex: true,
		}),
	component: EditLeadRoute,
	notFoundComponent: LeadNotFound,
});

function EditLeadRoute() {
	const { lead } = Route.useLoaderData();
	return (
		<div className='flex flex-1 flex-col p-4 pt-0'>
			<LeadEditorPage lead={lead} />
		</div>
	);
}

function LeadNotFound() {
	return (
		<div className='flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center'>
			<h1 className='font-heading text-2xl font-semibold'>Lead not found</h1>
			<p className='text-sm text-muted-foreground'>
				That lead may have been deleted.
			</p>
			<Link to='/dashboard/leads' className={cn(buttonVariants(), 'mt-2')}>
				Back to leads
			</Link>
		</div>
	);
}
