import { IconClock, IconMail, IconMapPin } from '@tabler/icons-react';
import { contact } from '@/components/layout/footer/content';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ContactForm } from './form';

const NEXT_STEPS = [
	{
		title: 'Your message is saved',
		body: 'Your enquiry is stored in the admin inbox so the team can review it.',
	},
	{
		title: 'We follow up',
		body: 'The team will reply with a clear next step after reviewing your message.',
	},
	{
		title: 'We scope the work',
		body: 'If it is a fit, we agree the scope, price and timeline before starting.',
	},
];

export function ContactPage({
	service,
}: {
	service?: { slug: string; name: string };
}) {
	return (
		<div>
			<section className='relative overflow-hidden border-b border-border'>
				<div
					aria-hidden
					className='pointer-events-none absolute inset-0 opacity-50 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[28px_28px] mask-[radial-gradient(ellipse_at_top,black,transparent_75%)]'
				/>
				<div
					aria-hidden
					className='pointer-events-none absolute -top-56 left-1/4 h-128 w-4xl rounded-full bg-primary/30 blur-[140px]'
				/>
				<div className='relative container mx-auto px-4 py-16 lg:py-24'>
					<Badge
						variant='outline'
						className='h-8 gap-2 bg-card/60 px-3.5 text-sm backdrop-blur'
					>
						<span className='size-2 rounded-full bg-chart-1' aria-hidden />
						Contact
					</Badge>
					<h1 className='mt-6 max-w-3xl bg-linear-to-b from-foreground to-foreground/55 bg-clip-text text-5xl font-semibold tracking-tight text-balance text-transparent sm:text-6xl lg:text-7xl'>
						Tell us what you are building.
					</h1>
					<p className='mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground'>
						Share the goal, the timeline and what is in the way. We will reply
						with a clear next step, not a sales pitch.
					</p>
				</div>
			</section>

			<section className='container mx-auto grid gap-10 px-4 py-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 lg:py-24'>
				<div className='space-y-6'>
					<Card>
						<CardHeader>
							<CardTitle>Prefer email?</CardTitle>
						</CardHeader>
						<CardContent className='space-y-5'>
							<a
								href={`mailto:${contact.email}`}
								className='flex items-start gap-3 rounded-xl transition-colors hover:text-brand-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
							>
								<IconMail
									className='mt-0.5 size-5 shrink-0 text-brand-accent'
									aria-hidden
								/>
								<span>
									<span className='block font-medium'>Email</span>
									<span className='text-muted-foreground'>{contact.email}</span>
								</span>
							</a>
							<div className='flex items-start gap-3'>
								<IconClock
									className='mt-0.5 size-5 shrink-0 text-brand-accent'
									aria-hidden
								/>
								<span>
									<span className='block font-medium'>Response time</span>
									<span className='text-muted-foreground'>
										Email notifications are not configured yet, so replies may
										take longer.
									</span>
								</span>
							</div>
							<div className='flex items-start gap-3'>
								<IconMapPin
									className='mt-0.5 size-5 shrink-0 text-brand-accent'
									aria-hidden
								/>
								<span>
									<span className='block font-medium'>Where we work</span>
									<span className='text-muted-foreground'>{contact.note}</span>
								</span>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>What happens next</CardTitle>
						</CardHeader>
						<CardContent>
							<ol className='space-y-5'>
								{NEXT_STEPS.map((step, index) => (
									<li key={step.title} className='flex gap-4'>
										<span className='flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground'>
											{index + 1}
										</span>
										<div>
											<p className='font-medium'>{step.title}</p>
											<p className='mt-1 text-sm leading-relaxed text-muted-foreground'>
												{step.body}
											</p>
										</div>
									</li>
								))}
							</ol>
						</CardContent>
					</Card>
				</div>

				<ContactForm service={service} />
			</section>
		</div>
	);
}
