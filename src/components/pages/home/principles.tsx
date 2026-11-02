import { IconCheck } from '@tabler/icons-react';
import { brand } from '@/data/brand';

export function Principles() {
	return (
		<section
			aria-labelledby='home-value-props'
			className='container mx-auto px-4 py-20 lg:py-28'
		>
			<h2
				id='home-value-props'
				className='text-xl font-medium text-muted-foreground'
			>
				How we work
			</h2>
			<ul className='mt-8 divide-y divide-border border-y border-border'>
				{brand.valueProps.map((prop) => (
					<li
						key={prop}
						className='group flex items-center gap-6 py-8 md:gap-10 md:py-12'
					>
						<span className='flex size-12 shrink-0 items-center justify-center rounded-full border border-border text-brand-accent transition-colors duration-300 group-hover:border-transparent group-hover:bg-linear-to-br group-hover:from-primary group-hover:to-brand-accent group-hover:text-primary-foreground md:size-16'>
							<IconCheck className='size-6 md:size-8' aria-hidden />
						</span>
						<p className='max-w-4xl text-2xl leading-tight font-semibold tracking-tight text-balance text-foreground/65 transition-colors duration-300 group-hover:text-foreground md:text-4xl lg:text-5xl'>
							{prop}
						</p>
					</li>
				))}
			</ul>
		</section>
	);
}
