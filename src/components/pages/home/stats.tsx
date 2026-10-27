import { Card, CardContent } from '@/components/ui/card';
import { stats } from '@/data/home';

export default function Stats() {
	return (
		<section
			aria-label='ZenoxCore in numbers'
			className='container mx-auto px-4 pt-20 lg:pt-28'
		>
			<Card className='bg-linear-to-br from-primary/25 via-card to-card'>
				<CardContent className='grid grid-cols-2 gap-y-10 py-6 lg:grid-cols-4 lg:py-10'>
					{stats.map((s) => (
						<div
							key={s.label}
							className='px-4 text-center lg:border-l lg:border-border lg:first:border-0'
						>
							<p className='bg-linear-to-b from-foreground to-brand-accent bg-clip-text text-5xl font-semibold tracking-tight text-transparent lg:text-6xl'>
								{s.value}
							</p>
							<p className='mt-2 text-sm text-muted-foreground'>{s.label}</p>
						</div>
					))}
				</CardContent>
			</Card>
		</section>
	);
}
