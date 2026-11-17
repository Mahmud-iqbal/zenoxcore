import { IconArrowRight, IconCheck, IconMail } from '@tabler/icons-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function Newsletter() {
	const [submitted, setSubmitted] = useState(false);

	return (
		<section className='section-light border-b border-border bg-background py-20 lg:py-24'>
			<div className='container mx-auto grid items-center gap-10 px-4 lg:grid-cols-[1fr_1.1fr]'>
				<div>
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

				<div className='rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6'>
					{submitted ? (
						<output className='flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 px-4 py-4'>
							<span className='flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary'>
								<IconCheck className='size-4' stroke={2.5} aria-hidden />
							</span>
							<div>
								<p className='text-sm font-semibold text-foreground'>
									You're on the list.
								</p>
								<p className='mt-0.5 text-xs text-muted-foreground'>
									Thanks for subscribing — watch your inbox.
								</p>
							</div>
						</output>
					) : (
						<form
							onSubmit={(event) => {
								event.preventDefault();
								setSubmitted(true);
							}}
							className='flex flex-col gap-3 sm:flex-row'
						>
							<Input
								type='email'
								required
								placeholder='you@company.com'
								aria-label='Email address'
								className='h-11 flex-1 bg-background text-foreground placeholder:text-muted-foreground'
							/>
							<Button type='submit' size='lg' className='shrink-0'>
								Subscribe <IconArrowRight className='size-4' />
							</Button>
						</form>
					)}
					<p className='mt-3 flex items-center gap-1.5 text-xs text-muted-foreground'>
						<IconMail className='size-3.5' stroke={1.75} aria-hidden />
						We only send things worth reading.
					</p>
				</div>
			</div>
		</section>
	);
}
