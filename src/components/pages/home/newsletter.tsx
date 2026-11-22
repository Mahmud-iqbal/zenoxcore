import { zodResolver } from '@hookform/resolvers/zod';
import { IconArrowRight, IconCheck, IconMail } from '@tabler/icons-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { subscribe } from '@/server/newsletter';

const subscribeFormSchema = z.object({
	email: z.email('Enter a valid email address'),
});

type SubscribeValues = z.infer<typeof subscribeFormSchema>;

function SubscribeForm() {
	const [done, setDone] = useState<{ email: string; pending: boolean } | null>(
		null,
	);
	const form = useForm<SubscribeValues>({
		resolver: zodResolver(subscribeFormSchema),
		defaultValues: { email: '' },
	});

	const onSubmit = form.handleSubmit(async (values) => {
		form.clearErrors('root');
		try {
			const result = await subscribe({ data: values });
			if (result.pending && !result.emailed) {
				form.setError('root', {
					message: 'Could not send the confirmation email. Please try again.',
				});
				return;
			}
			setDone({ email: result.email, pending: result.pending });
		} catch {
			form.setError('root', {
				message: 'Could not subscribe right now. Please try again.',
			});
		}
	});

	if (done) {
		return (
			<output className='flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 px-4 py-4'>
				<span className='flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary'>
					<IconCheck className='size-4' stroke={2.5} aria-hidden />
				</span>
				<div>
					<p className='text-sm font-semibold text-foreground'>
						{done.pending ? 'Check your inbox.' : "You're on the list."}
					</p>
					<p className='mt-0.5 text-xs text-muted-foreground'>
						{done.pending
							? `We sent a confirmation link to ${done.email}. Click it to join the list.`
							: `We'll send occasional notes to ${done.email}.`}
					</p>
				</div>
			</output>
		);
	}

	return (
		<form onSubmit={onSubmit} noValidate>
			<FieldGroup>
				<Field
					orientation='responsive'
					data-invalid={form.formState.errors.email ? true : undefined}
				>
					<FieldLabel htmlFor='newsletter-email' className='sr-only'>
						Email address
					</FieldLabel>
					<Input
						id='newsletter-email'
						type='email'
						required
						placeholder='you@company.com'
						autoComplete='email'
						className='h-11 flex-1 bg-background text-foreground placeholder:text-muted-foreground'
						aria-invalid={form.formState.errors.email ? true : undefined}
						{...form.register('email')}
					/>
					<Button
						type='submit'
						size='lg'
						disabled={form.formState.isSubmitting}
					>
						{form.formState.isSubmitting ? 'Subscribing…' : 'Subscribe'}
						<IconArrowRight className='size-4' />
					</Button>
				</Field>
				<FieldError errors={[form.formState.errors.email]} />
				<FieldError errors={[form.formState.errors.root]} />
			</FieldGroup>
		</form>
	);
}

export function Newsletter() {
	return (
		<section className='section-light border-b border-border bg-background py-20 lg:py-24'>
			<div className='container mx-auto grid items-center gap-10 px-4 lg:grid-cols-[1fr_1.1fr]'>
				<div data-reveal>
					<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
						Newsletter
					</p>
					<h2 className='mt-3 font-heading text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl'>
						Practical notes on building for the web.
					</h2>
					<p className='mt-4 max-w-md text-sm leading-relaxed text-muted-foreground'>
						Occasional emails on design, development and growth. No fluff — and
						you can unsubscribe whenever you like.
					</p>
				</div>

				<div
					data-reveal
					data-reveal-delay='100'
					className='rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6'
				>
					<SubscribeForm />
					<p className='mt-3 flex items-center gap-1.5 text-xs text-muted-foreground'>
						<IconMail className='size-3.5' stroke={1.75} aria-hidden />
						We only send things worth reading.
					</p>
				</div>
			</div>
		</section>
	);
}
