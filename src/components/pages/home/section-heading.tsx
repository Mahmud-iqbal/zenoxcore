import { cn } from 'cn';
import type { ReactNode } from 'react';

type SectionHeadingProps = {
	as?: 'h1' | 'h2';
	eyebrow?: string;
	title: ReactNode;
	description?: ReactNode;
	align?: 'left' | 'center';
	className?: string;
};

export function SectionHeading({
	as: Heading = 'h2',
	eyebrow,
	title,
	description,
	align = 'left',
	className,
}: SectionHeadingProps) {
	return (
		<div
			data-reveal
			className={cn(
				align === 'center' && 'mx-auto max-w-2xl text-center',
				className,
			)}
		>
			{eyebrow ? (
				<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
					{eyebrow}
				</p>
			) : null}
			<Heading className='mt-3 font-heading text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl lg:text-5xl'>
				{title}
			</Heading>
			{description ? (
				<p className='mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg'>
					{description}
				</p>
			) : null}
		</div>
	);
}
