import { useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

const newsletterSchema = z.object({
	email: z
		.string()
		.trim()
		.min(1, 'Please enter your email address.')
		.pipe(z.email('Please enter a valid email address.')),
});

export default function Newsletter() {
	const [email, setEmail] = useState('');
	const [submitting, setSubmitting] = useState(false);

	const onSubmit: React.ComponentProps<'form'>['onSubmit'] = async (event) => {
		event.preventDefault();

		const result = newsletterSchema.safeParse({ email });

		if (!result.success) {
			toast.error(result.error.issues[0]?.message ?? 'Invalid email address.');
			return;
		}

		setSubmitting(true);

		try {
			// TODO: Call your TanStack Start server function here.
			// Example:
			// await subscribeToNewsletter({ data: result.data });

			// Move this success toast after the real API call.
			toast.success('Thanks! Check your inbox to confirm.');
			setEmail('');
		} catch {
			toast.error('Something went wrong. Please try again.');
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<section
			aria-labelledby='home-newsletter'
			className='container mx-auto px-4 pb-20 lg:pb-28'
		>
			<Card>
				<CardContent className='grid items-center gap-6 py-4 md:grid-cols-2 lg:py-8'>
					<div>
						<h2
							id='home-newsletter'
							className='text-2xl font-semibold tracking-tight md:text-3xl'
						>
							Get practical ideas in your inbox
						</h2>

						<p className='mt-2 text-muted-foreground'>
							Short notes on building, automating and growing online. No spam,
							and you can unsubscribe any time.
						</p>
					</div>

					<form
						onSubmit={onSubmit}
						noValidate
						className='flex flex-col gap-3 sm:flex-row sm:items-start'
					>
						<Field className='min-w-0 flex-1 gap-2'>
							<FieldLabel htmlFor='newsletter-email'>Email address</FieldLabel>

							<Input
								id='newsletter-email'
								name='email'
								type='email'
								autoComplete='email'
								placeholder='you@company.com'
								value={email}
								onChange={(event) => setEmail(event.target.value)}
								className='h-11'
								disabled={submitting}
							/>

							<FieldDescription>Unsubscribe any time.</FieldDescription>
						</Field>

						<Button
							type='submit'
							size='lg'
							className='h-11 sm:mt-7'
							disabled={submitting}
						>
							{submitting ? 'Subscribing...' : 'Subscribe'}
						</Button>
					</form>
				</CardContent>
			</Card>
		</section>
	);
}
