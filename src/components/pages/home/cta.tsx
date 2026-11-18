import { IconArrowRight } from '@tabler/icons-react';
import { buttonVariants } from '@/components/ui/button';
import { site } from '@/lib/site';

export function CTA() {
	return (
		<section className='bg-background py-14'>
			<div className='container mx-auto px-4'>
				<div
					data-reveal
					className='flex flex-col gap-6 rounded-2xl border border-border bg-card px-6 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:py-7'
				>
					<div>
						<h2 className='font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl'>
							Have a project in mind? Let's talk.
						</h2>
						<p className='mt-1.5 text-sm text-muted-foreground'>
							Tell us what you're building — we'll come back with a clear next
							step.
						</p>
					</div>
					<a
						href={`mailto:${site.email}`}
						className={buttonVariants({ size: 'lg', className: 'shrink-0' })}
					>
						Start a project <IconArrowRight className='size-4' />
					</a>
				</div>
			</div>
		</section>
	);
}
