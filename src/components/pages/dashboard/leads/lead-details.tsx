// Read-only lead details in a side sheet. Editing and creation are dedicated
// pages, so this stays a quick way to scan contact details without leaving the
// list.
import {
	IconBrandWhatsapp,
	IconExternalLink,
	IconMail,
	IconMapPin,
	IconNotes,
	IconPencil,
	IconPhone,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from '@/components/ui/sheet';
import { formatMediumDate } from '@/lib/date';
import {
	LEAD_STATUS_LABELS,
	type Lead,
	leadSubtitle,
	leadTitle,
} from '@/lib/lead';
import { cn } from '@/lib/utils';
import { safeHttpUrl, statusVariant } from './lead-ui';

export function LeadDetailsSheet({
	lead,
	onClose,
}: {
	lead: Lead | null;
	onClose: () => void;
}) {
	const websiteUrl = lead ? safeHttpUrl(lead.websiteUrl) : null;
	const socials = lead ? Object.entries(lead.socials) : [];

	return (
		<Sheet open={lead !== null} onOpenChange={(open) => !open && onClose()}>
			<SheetContent
				side='right'
				className='w-full gap-0 overflow-y-auto sm:max-w-lg'
			>
				{lead ? (
					<>
						<SheetHeader className='border-b border-border p-4 pr-12'>
							<div className='flex flex-wrap items-center gap-2'>
								<Badge variant={statusVariant(lead.status)}>
									{LEAD_STATUS_LABELS[lead.status]}
								</Badge>
								{lead.source ? (
									<span className='text-[11px] tracking-wide text-muted-foreground uppercase'>
										{lead.source}
									</span>
								) : null}
							</div>
							<SheetTitle className='text-xl'>{leadTitle(lead)}</SheetTitle>
							<SheetDescription>{leadSubtitle(lead)}</SheetDescription>
						</SheetHeader>

						<div className='flex-1 space-y-6 p-4'>
							<dl className='grid gap-4 text-sm sm:grid-cols-2'>
								<DetailItem label='Email'>
									{lead.email ? (
										<a
											href={`mailto:${lead.email}`}
											className='inline-flex items-center gap-1.5 break-all hover:text-primary'
										>
											<IconMail className='size-4 shrink-0' />
											{lead.email}
										</a>
									) : (
										<span className='text-muted-foreground'>—</span>
									)}
								</DetailItem>
								<DetailItem label='Phone'>
									{lead.phone ? (
										<a
											href={`tel:${lead.phone}`}
											className='inline-flex items-center gap-1.5 hover:text-primary'
										>
											<IconPhone className='size-4' />
											{lead.phone}
										</a>
									) : (
										<span className='text-muted-foreground'>—</span>
									)}
								</DetailItem>
								<DetailItem label='WhatsApp'>
									{lead.whatsapp ? (
										<span className='inline-flex items-center gap-1.5'>
											<IconBrandWhatsapp className='size-4' />
											{lead.whatsapp}
										</span>
									) : (
										<span className='text-muted-foreground'>—</span>
									)}
								</DetailItem>
								<DetailItem label='Website'>
									{websiteUrl ? (
										<a
											href={websiteUrl}
											target='_blank'
											rel='noreferrer'
											className='inline-flex items-center gap-1.5 break-all hover:text-primary'
										>
											<IconExternalLink className='size-4 shrink-0' />
											{lead.websiteUrl}
										</a>
									) : (
										<span className='text-muted-foreground'>—</span>
									)}
								</DetailItem>
								<DetailItem label='Address'>
									{lead.address ? (
										<span className='inline-flex items-start gap-1.5'>
											<IconMapPin className='mt-0.5 size-4 shrink-0' />
											{lead.address}
										</span>
									) : (
										<span className='text-muted-foreground'>—</span>
									)}
								</DetailItem>
								<DetailItem label='Added'>
									{formatMediumDate(lead.createdAt)}
								</DetailItem>
							</dl>

							{socials.length > 0 ? (
								<div>
									<h3 className='text-xs font-medium tracking-wide text-muted-foreground uppercase'>
										Socials
									</h3>
									<ul className='mt-2 flex flex-wrap gap-2'>
										{socials.map(([label, value]) => {
											const url = safeHttpUrl(value);
											return (
												<li key={label}>
													{url ? (
														<a
															href={url}
															target='_blank'
															rel='noreferrer'
															className='inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs hover:bg-muted'
														>
															{label}
															<IconExternalLink className='size-3' />
														</a>
													) : (
														<span className='rounded-md border border-border px-2 py-1 text-xs text-muted-foreground'>
															{label}: {value}
														</span>
													)}
												</li>
											);
										})}
									</ul>
								</div>
							) : null}

							{lead.notes ? (
								<div>
									<h3 className='flex items-center gap-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase'>
										<IconNotes className='size-3.5' />
										Notes
									</h3>
									<p className='mt-2 whitespace-pre-wrap rounded-lg border border-border bg-muted/30 p-3 text-sm leading-relaxed'>
										{lead.notes}
									</p>
								</div>
							) : null}

							<p className='text-xs text-muted-foreground'>
								Last updated {formatMediumDate(lead.updatedAt)}
							</p>
						</div>

						<div className='sticky bottom-0 flex items-center justify-between gap-2 border-t border-border bg-popover p-4'>
							<Button
								type='button'
								variant='outline'
								size='sm'
								onClick={onClose}
							>
								Close
							</Button>
							<Link
								to='/dashboard/leads/$id/edit'
								params={{ id: String(lead.id) }}
								className={cn(buttonVariants({ size: 'sm' }), 'gap-1.5')}
							>
								<IconPencil className='size-4' />
								Edit lead
							</Link>
						</div>
					</>
				) : null}
			</SheetContent>
		</Sheet>
	);
}

function DetailItem({
	label,
	children,
}: {
	label: string;
	children: React.ReactNode;
}) {
	return (
		<div>
			<dt className='text-xs font-medium tracking-wide text-muted-foreground uppercase'>
				{label}
			</dt>
			<dd className='mt-1'>{children}</dd>
		</div>
	);
}
