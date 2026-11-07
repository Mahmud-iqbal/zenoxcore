import { cn } from 'cn';
import { Badge } from '@/components/ui/badge';
import type { WorkProjectContent } from '@/lib/work';
import { Thumb } from './thumb';

export function WorkHero({
	projects = [],
}: {
	projects?: WorkProjectContent[];
}) {
	const stack = (projects ?? []).slice(0, 3);
	const pos = [
		'left-0 top-0 -rotate-6',
		'right-2 top-16 rotate-3',
		'left-16 bottom-0 -rotate-1',
	];
	return (
		<section className='relative overflow-hidden border-b border-border'>
			<div
				aria-hidden
				className='pointer-events-none absolute inset-0 opacity-50 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[28px_28px] mask-[radial-gradient(ellipse_at_top,black,transparent_75%)]'
			/>
			<div
				aria-hidden
				className='pointer-events-none absolute -top-56 left-1/4 h-128 w-4xl rounded-full bg-primary/30 blur-[150px]'
			/>
			<div
				className={cn(
					'relative container mx-auto grid items-center gap-12 px-4 py-20 lg:py-28',
					stack.length > 0
						? 'lg:grid-cols-[1.1fr_0.9fr]'
						: 'max-w-3xl text-center',
				)}
			>
				<div>
					<Badge
						variant='outline'
						className='h-8 gap-2 bg-card/60 px-3.5 text-sm backdrop-blur'
					>
						<span className='size-2 rounded-full bg-chart-1' aria-hidden />
						Our work
					</Badge>
					<h1 className='mt-6 bg-linear-to-b from-foreground to-foreground/55 bg-clip-text text-5xl font-semibold tracking-tight text-balance text-transparent sm:text-6xl lg:text-7xl'>
						Projects that shipped and performed.
					</h1>
					<p
						className={cn(
							'mt-6 text-lg leading-relaxed text-muted-foreground',
							stack.length > 0 ? 'max-w-xl' : 'mx-auto max-w-2xl',
						)}
					>
						A selection of websites, software, automations and campaigns we have
						built with our clients. Open any project to see the challenge, the
						solution and the result.
					</p>
				</div>
				{stack.length > 0 && (
					<div
						aria-hidden
						className='relative mx-auto hidden h-112 w-full max-w-md lg:block'
					>
						<div className='absolute inset-[20%] rounded-full bg-primary/50 blur-3xl' />
						{stack.map((p, i) => (
							<div
								key={p.title}
								className={cn(
									'absolute w-72 rounded-2xl border border-border bg-card/80 p-2 shadow-2xl shadow-primary/25 backdrop-blur transition-transform duration-500 hover:rotate-0',
									pos[i],
								)}
							>
								<Thumb p={p} className='aspect-16/10' />
							</div>
						))}
					</div>
				)}
			</div>
		</section>
	);
}
