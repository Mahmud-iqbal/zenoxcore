import {
	IconBrandWhatsapp,
	IconExternalLink,
	IconNotes,
} from '@tabler/icons-react';
import type { ReactNode } from 'react';
import {
	LEAD_SOURCE_LABELS,
	type LEAD_SOURCE_VALUES,
	LEAD_STATUS_LABELS,
	type LEAD_STATUS_VALUES,
} from '@/components/pages/dashboard/leads/schemas';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { externalHref, formatLeadDate, whatsappHref } from '@/lib/lead-details';

export type LeadDetail = {
	id: string;
	name: string | null;
	company: string | null;
	email: string | null;
	phone: string | null;
	whatsapp: string | null;
	website: string | null;
	linkedin: string | null;
	facebook: string | null;
	instagram: string | null;
	x: string | null;
	source: (typeof LEAD_SOURCE_VALUES)[number];
	sourceDetail: string | null;
	service: string | null;
	budget: string | null;
	status: (typeof LEAD_STATUS_VALUES)[number];
	estimatedValue: string | null;
	nextFollowUpAt: string;
	lastContactedAt: string;
	notes: string | null;
	tags: string[];
	createdAt: string;
	updatedAt: string;
};

function Empty() {
	return <span className='text-muted-foreground'>—</span>;
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
	return (
		<div className='min-w-0'>
			<dt className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
				{label}
			</dt>
			<dd className='mt-1 break-words text-sm'>{children}</dd>
		</div>
	);
}

function UrlValue({ value }: { value: string | null }) {
	const href = externalHref(value);
	if (!href) return <Empty />;
	return (
		<a
			href={href}
			target='_blank'
			rel='noreferrer'
			className='inline-flex items-start gap-1 text-primary hover:underline'
		>
			<span className='break-all'>{value?.trim()}</span>
			<IconExternalLink className='mt-0.5 size-3.5 shrink-0' aria-hidden />
		</a>
	);
}

const socialLinks = [
	['Website', 'website'],
	['LinkedIn', 'linkedin'],
	['Facebook', 'facebook'],
	['Instagram', 'instagram'],
	['X / Twitter', 'x'],
] as const;

/** Read-only overview of everything stored for a lead. */
export function LeadDetails({ lead }: { lead: LeadDetail }) {
	const nextFollowUp = lead.nextFollowUpAt
		? new Date(lead.nextFollowUpAt)
		: null;
	const overdue = nextFollowUp ? nextFollowUp.getTime() < Date.now() : false;
	const whatsappNumber = lead.whatsapp?.trim() || lead.phone?.trim() || null;
	const whatsapp = whatsappHref(whatsappNumber);

	return (
		<div className='space-y-6'>
			<Card>
				<CardHeader>
					<CardTitle className='font-heading text-lg'>Contact</CardTitle>
				</CardHeader>
				<CardContent>
					<dl className='grid gap-5 sm:grid-cols-2'>
						<Detail label='Name'>
							{lead.name?.trim() ? lead.name : <Empty />}
						</Detail>
						<Detail label='Company'>
							{lead.company?.trim() ? lead.company : <Empty />}
						</Detail>
						<Detail label='Email'>
							{lead.email?.trim() ? (
								<a
									href={`mailto:${lead.email.trim()}`}
									className='break-all text-primary hover:underline'
								>
									{lead.email}
								</a>
							) : (
								<Empty />
							)}
						</Detail>
						<Detail label='Phone'>
							{lead.phone?.trim() ? (
								<a
									href={`tel:${lead.phone.trim()}`}
									className='text-primary hover:underline'
								>
									{lead.phone}
								</a>
							) : (
								<Empty />
							)}
						</Detail>
						<Detail label='WhatsApp'>
							{whatsapp && whatsappNumber ? (
								<a
									href={whatsapp}
									target='_blank'
									rel='noreferrer'
									className='inline-flex items-center gap-1.5 text-primary hover:underline'
								>
									<IconBrandWhatsapp
										className='size-3.5 shrink-0'
										aria-hidden
									/>
									{whatsappNumber}
								</a>
							) : (
								<Empty />
							)}
						</Detail>
					</dl>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className='font-heading text-lg'>Lead details</CardTitle>
				</CardHeader>
				<CardContent>
					<dl className='grid gap-5 sm:grid-cols-2'>
						<Detail label='Status'>
							<Badge variant='secondary'>
								{LEAD_STATUS_LABELS[lead.status]}
							</Badge>
						</Detail>
						<Detail label='Source'>
							{LEAD_SOURCE_LABELS[lead.source]}
							{lead.sourceDetail?.trim() ? ` · ${lead.sourceDetail}` : ''}
						</Detail>
						<Detail label='Service needed'>
							{lead.service?.trim() ? lead.service : <Empty />}
						</Detail>
						<Detail label='Budget'>
							{lead.budget?.trim() ? lead.budget : <Empty />}
						</Detail>
						<Detail label='Estimated value'>
							{lead.estimatedValue?.trim() ? lead.estimatedValue : <Empty />}
						</Detail>
						<Detail label='Tags'>
							{lead.tags.length ? (
								<span className='flex flex-wrap gap-1.5'>
									{lead.tags.map((tag) => (
										<Badge key={tag} variant='outline'>
											{tag}
										</Badge>
									))}
								</span>
							) : (
								<Empty />
							)}
						</Detail>
					</dl>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className='font-heading text-lg'>
						Links &amp; social
					</CardTitle>
				</CardHeader>
				<CardContent>
					<dl className='grid gap-5 sm:grid-cols-2'>
						{socialLinks.map(([label, field]) => (
							<Detail key={field} label={label}>
								<UrlValue value={lead[field]} />
							</Detail>
						))}
					</dl>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className='font-heading text-lg'>Activity</CardTitle>
				</CardHeader>
				<CardContent>
					<dl className='grid gap-5 sm:grid-cols-2'>
						<Detail label='Created'>
							{formatLeadDate(lead.createdAt, { withTime: true })}
						</Detail>
						<Detail label='Last updated'>
							{formatLeadDate(lead.updatedAt, { withTime: true })}
						</Detail>
						<Detail label='Last contacted'>
							{formatLeadDate(lead.lastContactedAt, { withTime: true })}
						</Detail>
						<Detail label='Next follow-up'>
							{nextFollowUp ? (
								<span className='inline-flex flex-wrap items-center gap-2'>
									{formatLeadDate(lead.nextFollowUpAt, { withTime: true })}
									{overdue ? (
										<Badge variant='destructive'>Overdue</Badge>
									) : null}
								</span>
							) : (
								<Empty />
							)}
						</Detail>
					</dl>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className='font-heading text-lg'>Notes</CardTitle>
				</CardHeader>
				<CardContent>
					{lead.notes?.trim() ? (
						<p className='whitespace-pre-wrap text-sm leading-relaxed'>
							{lead.notes}
						</p>
					) : (
						<p className='flex items-center gap-2 text-sm text-muted-foreground'>
							<IconNotes className='size-4' aria-hidden />
							No notes yet.
						</p>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
