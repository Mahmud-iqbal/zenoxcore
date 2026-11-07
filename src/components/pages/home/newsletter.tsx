import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { toast } from 'sonner';
import { contact } from '@/components/layout/footer/content';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { newsletterSchema } from '@/lib/newsletter';
import { subscribeToNewsletterFn } from '@/server/newsletter/functions';

export default function Newsletter() {
	const [email, setEmail] = useState('');
	const [consent, setConsent] = useState(false);
	const [submitting, setSubmitting] = useState(false);

	const onSubmit: React.ComponentProps<'form'>['onSubmit'] = async (event) => {
		event.preventDefault();

		const result = newsletterSchema.safeParse({ email, consent });

		if (!result.success) {
			toast.error(result.error.issues[0]?.message ?? 'Invalid email address.');
			return;
		}

		setSubmitting(true);

		try {
			await subscribeToNewsletterFn({ data: result.data });
			toast.success('Your email has been added to the subscriber list.');
			setEmail('');
			setConsent(false);
		} catch {
			toast.error('Unable to save your subscription. Please try again.');
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<section
			aria-labelledby='home-newsletter'
			className='container mx-auto px-4 py-20 lg:py-28'
		>
			<Card>
				<CardContent className='grid items-center gap-6 py-4 md:grid-cols-2 lg:py-8'>
					<div>
						<h2
							id='home-newsletter'
							className='text-2xl font-semibold tracking-tight md:text-3xl'
						>
							Join our subscriber list
						</h2>

						<p className='mt-2 text-muted-foreground'>
							Your email will be saved for future newsletter updates. Newsletter
							delivery and confirmation emails are not configured yet. To
							withdraw consent or request removal, email{' '}
							<a className='underline' href={`mailto:${contact.email}`}>
								{contact.email}
							</a>
							.
						</p>
					</div>

					<form onSubmit={onSubmit} noValidate className='flex flex-col gap-3'>
						<Field className='min-w-0 gap-2'>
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
						</Field>

						<label
							htmlFor='newsletter-consent'
							className='flex cursor-pointer items-start gap-2 text-sm text-muted-foreground'
						>
							<Checkbox
								id='newsletter-consent'
								checked={consent}
								onCheckedChange={(checked) => setConsent(checked === true)}
								disabled={submitting}
							/>
							<span>
								I agree to have my email saved as a ZenoxCore newsletter
								subscriber and to receive newsletter emails. See our{' '}
								<Link to='/privacy' className='underline'>
									Privacy Policy
								</Link>
								.
							</span>
						</label>

						<Button
							type='submit'
							size='lg'
							className='h-11 self-start'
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
