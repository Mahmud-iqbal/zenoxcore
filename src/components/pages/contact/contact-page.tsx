import { zodResolver } from '@hookform/resolvers/zod';
import {
	IconArrowRight,
	IconArrowUpRight,
	IconCheck,
	IconClock,
	IconLifebuoy,
	IconMail,
	IconSend,
	IconUsers,
	IconWorld,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { SectionHeading } from '@/components/pages/home/section-heading';
import { Button, buttonVariants } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
	budgetOptions,
	ctaItems,
	directLines,
	nextSteps,
	serviceOptions,
} from '@/data/contact';
import { submitEnquiry } from '@/server/contact';

const enquirySchema = z.object({
	name: z.string().trim().min(2, 'Enter your name'),
	email: z.email('Enter a valid email address'),
	phone: z.string().trim().optional(),
	service: z.string().optional(),
	budget: z.string().optional(),
	message: z.string().trim().min(10, 'Tell us a little more'),
});

type EnquiryValues = z.infer<typeof enquirySchema>;

const directIcons = {
	mail: IconMail,
	lifebuoy: IconLifebuoy,
	users: IconUsers,
};

const ctaIcons = {
	mail: IconMail,
	clock: IconClock,
	world: IconWorld,
};

function DirectLines() {
	return (
		<Card className='border border-border bg-card shadow-sm'>
			<CardContent className='gap-4 pt-6'>
				<div>
					<p className='text-[10px] font-semibold uppercase tracking-[0.24em] text-primary'>
						Direct lines
					</p>
					<h3 className='mt-2 font-heading text-xl font-semibold tracking-tight text-foreground'>
						Talk to a human.
					</h3>
				</div>
				<ul className='divide-y divide-border'>
					{directLines.map((line) => {
						const Icon = directIcons[line.icon];
						return (
							<li key={line.label}>
								<a
									href={line.href}
									className='group flex items-center gap-3 py-3.5 transition-colors first:pt-1 last:pb-1'
								>
									<span className='flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary transition-colors group-hover:bg-primary/15'>
										<Icon className='size-4' stroke={1.75} aria-hidden />
									</span>
									<span className='min-w-0 flex-1'>
										<span className='block text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground'>
											{line.label}
										</span>
										<span className='mt-0.5 block truncate text-sm font-medium text-foreground transition-colors group-hover:text-primary'>
											{line.value}
										</span>
									</span>
									<IconArrowUpRight
										className='size-4 shrink-0 text-muted-foreground/60 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary'
										stroke={1.75}
										aria-hidden
									/>
								</a>
							</li>
						);
					})}
				</ul>
			</CardContent>
		</Card>
	);
}

function NextSteps() {
	return (
		<Card className='border border-primary/25 bg-card shadow-sm'>
			<CardContent className='gap-4 pt-6'>
				<div>
					<p className='text-[10px] font-semibold uppercase tracking-[0.24em] text-primary'>
						What happens next
					</p>
					<h3 className='mt-2 font-heading text-xl font-semibold tracking-tight text-foreground'>
						From message to plan.
					</h3>
				</div>
				<ol className='space-y-4'>
					{nextSteps.map((step, index) => (
						<li key={step.title} className='flex gap-3'>
							<span className='flex size-6 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-[11px] font-semibold text-primary'>
								{index + 1}
							</span>
							<span>
								<span className='block text-sm font-medium text-foreground'>
									{step.title}
								</span>
								<span className='mt-0.5 block text-xs leading-relaxed text-muted-foreground'>
									{step.description}
								</span>
							</span>
						</li>
					))}
				</ol>
				<p className='border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground'>
					We usually reply within one working day.
				</p>
			</CardContent>
		</Card>
	);
}

function ContactForm({ initialService }: { initialService?: string }) {
	const [done, setDone] = useState<string | null>(null);
	const form = useForm<EnquiryValues>({
		resolver: zodResolver(enquirySchema),
		defaultValues: {
			name: '',
			email: '',
			phone: '',
			service: initialService ?? '',
			budget: '',
			message: '',
		},
	});

	// Keep the selection in sync when navigating between service CTAs.
	useEffect(() => {
		if (initialService) form.setValue('service', initialService);
	}, [initialService, form]);

	const onSubmit = form.handleSubmit(async (values) => {
		form.clearErrors('root');
		try {
			await submitEnquiry({ data: values });
			setDone(values.name);
		} catch {
			form.setError('root', {
				message: 'Could not send your message. Please try again.',
			});
		}
	});

	if (done) {
		return (
			<Card className='border border-primary/25 bg-card shadow-sm'>
				<CardContent className='flex flex-col items-center px-6 py-14 text-center sm:px-10'>
					<span className='flex size-14 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary'>
						<IconCheck className='size-7' stroke={2} aria-hidden />
					</span>
					<h3 className='mt-5 font-heading text-2xl font-semibold tracking-tight text-foreground'>
						Thanks, {done.split(' ')[0]}.
					</h3>
					<p className='mt-2 max-w-md text-sm leading-relaxed text-muted-foreground'>
						We've received your message and will get back to you within one
						working day. A confirmation is on its way to your inbox.
					</p>
					<Button
						type='button'
						variant='outline'
						size='lg'
						className='mt-6 h-11 gap-2 border-primary/30 px-5 font-semibold tracking-[0.12em] text-primary hover:bg-primary/10 hover:text-primary'
						onClick={() => {
							form.reset();
							setDone(null);
						}}
					>
						SEND ANOTHER MESSAGE
						<IconArrowRight className='size-4' stroke={1.75} />
					</Button>
				</CardContent>
			</Card>
		);
	}

	const errors = form.formState.errors;

	return (
		<Card className='border border-border bg-card shadow-sm'>
			<CardHeader className='border-b border-border pb-5'>
				<CardTitle className='font-heading text-xl font-semibold tracking-tight'>
					Start a project
				</CardTitle>
				<CardDescription>
					Tell us a little about what you need. All fields are required unless
					marked optional.
				</CardDescription>
			</CardHeader>
			<CardContent className='pt-6'>
				<form onSubmit={onSubmit} noValidate>
					<FieldGroup>
						<div className='grid gap-5 sm:grid-cols-2'>
							<Field data-invalid={errors.name ? true : undefined}>
								<FieldLabel htmlFor='name'>Full name</FieldLabel>
								<Input
									id='name'
									autoComplete='name'
									placeholder='Jane Doe'
									className='h-10'
									aria-invalid={errors.name ? true : undefined}
									{...form.register('name')}
								/>
								<FieldError errors={[errors.name]} />
							</Field>

							<Field data-invalid={errors.email ? true : undefined}>
								<FieldLabel htmlFor='email'>Email address</FieldLabel>
								<Input
									id='email'
									type='email'
									autoComplete='email'
									placeholder='you@company.com'
									className='h-10'
									aria-invalid={errors.email ? true : undefined}
									{...form.register('email')}
								/>
								<FieldError errors={[errors.email]} />
							</Field>

							<Field>
								<FieldLabel htmlFor='phone'>
									Phone{' '}
									<span className='font-normal text-muted-foreground'>
										(optional)
									</span>
								</FieldLabel>
								<Input
									id='phone'
									type='tel'
									autoComplete='tel'
									placeholder='+1 555 000 0000'
									className='h-10'
									{...form.register('phone')}
								/>
							</Field>

							<Field>
								<FieldLabel htmlFor='service'>
									Interested in (optional)
								</FieldLabel>
								<Controller
									control={form.control}
									name='service'
									render={({ field }) => (
										<Select value={field.value} onValueChange={field.onChange}>
											<SelectTrigger id='service' className='h-10 w-full'>
												<SelectValue placeholder='Choose a service' />
											</SelectTrigger>
											<SelectContent>
												{serviceOptions.map((option) => (
													<SelectItem key={option.value} value={option.value}>
														{option.label}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									)}
								/>
							</Field>
						</div>

						<Field>
							<FieldLabel htmlFor='budget'>
								Rough budget{' '}
								<span className='font-normal text-muted-foreground'>
									(optional)
								</span>
							</FieldLabel>
							<Controller
								control={form.control}
								name='budget'
								render={({ field }) => (
									<Select value={field.value} onValueChange={field.onChange}>
										<SelectTrigger id='budget' className='h-10 w-full'>
											<SelectValue placeholder='Select a range' />
										</SelectTrigger>
										<SelectContent>
											{budgetOptions.map((option) => (
												<SelectItem key={option.value} value={option.value}>
													{option.label}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								)}
							/>
						</Field>

						<Field data-invalid={errors.message ? true : undefined}>
							<FieldLabel htmlFor='message'>Message</FieldLabel>
							<Textarea
								id='message'
								rows={5}
								required
								placeholder="Tell us a little about what you're building and when you'd like to start."
								className='min-h-32 resize-y text-base md:text-sm'
								aria-invalid={errors.message ? true : undefined}
								{...form.register('message')}
							/>
							<FieldDescription>
								A few lines is plenty — we'll ask for anything else we need.
							</FieldDescription>
							<FieldError errors={[errors.message]} />
						</Field>

						<FieldError errors={[errors.root]} />

						<div className='flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between'>
							<p className='max-w-sm text-xs leading-relaxed text-muted-foreground'>
								We only use these details to answer your enquiry. Read our{' '}
								<Link
									to='/privacy'
									className='font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80'
								>
									privacy policy
								</Link>
								.
							</p>
							<Button
								type='submit'
								size='lg'
								disabled={form.formState.isSubmitting}
							>
								{form.formState.isSubmitting ? 'SENDING…' : 'SEND MESSAGE'}
								<IconSend className='size-4' stroke={1.75} />
							</Button>
						</div>
					</FieldGroup>
				</form>
			</CardContent>
		</Card>
	);
}

function ContactCta() {
	return (
		<section className='bg-background px-4 py-16 lg:px-10 lg:py-20'>
			<div
				data-reveal
				className='container relative mx-auto overflow-hidden rounded-2xl border border-primary/25 bg-card px-6 py-9 shadow-sm sm:px-10 lg:px-12 lg:py-12'
			>
				<div
					aria-hidden
					className='pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] opacity-[0.05] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]'
				/>
				<div
					aria-hidden
					className='pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary/60 to-transparent'
				/>
				<div className='relative grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-16'>
					<div>
						<p className='text-[11px] font-semibold uppercase tracking-[0.2em] text-primary'>
							Get in touch
						</p>
						<h2 className='mt-3 font-heading text-3xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-4xl'>
							Prefer a conversation?{' '}
							<span className='text-primary'>Let's talk.</span>
						</h2>
						<p className='mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base'>
							Tell us a couple of times that work for you and we'll set up a
							short discovery call. It's always informal — no sales script, just
							a look at what you're trying to build.
						</p>
						<div className='mt-7 flex flex-wrap gap-3'>
							<a
								href='mailto:info@zenoxcore.com'
								className={buttonVariants({ size: 'lg' })}
							>
								EMAIL US
								<IconMail className='size-4' stroke={1.75} />
							</a>
							<Link
								to='/services'
								className={buttonVariants({ variant: 'outline', size: 'lg' })}
							>
								BROWSE SERVICES
								<IconArrowUpRight className='size-4' stroke={1.75} />
							</Link>
						</div>
					</div>

					<div className='relative rounded-xl border border-border/70 bg-background/60 p-5'>
						<p className='text-[10px] font-semibold uppercase tracking-[0.24em] text-primary'>
							Studio details
						</p>
						<ul className='mt-4 space-y-3.5'>
							{ctaItems.map((item) => {
								const Icon = ctaIcons[item.icon];
								const text = (
									<>
										<Icon
											className='mt-0.5 size-4 shrink-0 text-primary/80'
											stroke={1.75}
											aria-hidden
										/>
										{item.label}
									</>
								);
								return (
									<li
										key={item.label}
										className='flex items-start gap-3 text-sm leading-relaxed text-foreground/80'
									>
										{item.href ? (
											<a
												href={item.href}
												className='flex items-start gap-3 transition-colors hover:text-primary'
											>
												{text}
											</a>
										) : (
											text
										)}
									</li>
								);
							})}
						</ul>
						<p className='mt-4 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground'>
							We reply to every enquiry, usually within one working day.
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}

export function ContactPage({ service }: { service?: string }) {
	return (
		<main>
			<section className='section-light relative bg-background px-4 py-16 lg:px-10 lg:py-20'>
				<div className='mx-auto max-w-7xl'>
					<SectionHeading
						as='h1'
						eyebrow='Contact'
						title={
							<>
								Tell us what you want to{' '}
								<span className='text-primary'>build</span>.
							</>
						}
						description="Share a few details and we'll come back with a clear next step — scope, timeline and how we can help."
					/>
					<div
						data-reveal
						className='mt-10 grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8'
					>
						<ContactForm initialService={service} />
						<div className='flex flex-col gap-6'>
							<DirectLines />
							<NextSteps />
						</div>
					</div>
				</div>
			</section>
			<ContactCta />
		</main>
	);
}
