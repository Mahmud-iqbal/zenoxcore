import { cn } from 'cn';
import type { WorkProjectContent } from '@/lib/work';

/* -------- Thumbnail: real image if provided, else a generated mock-up -------- */

export function Thumb({
	p,
	className,
}: {
	p: WorkProjectContent;
	className?: string;
}) {
	if (p.image) {
		return (
			<img
				src={p.image}
				alt={`${p.title} screenshot`}
				className={cn('w-full rounded-xl object-cover', className)}
			/>
		);
	}
	const hue = p.hue ?? 285;
	const kind = p.kind ?? 'site';
	return (
		<div
			aria-hidden
			className={cn('relative overflow-hidden rounded-xl p-5', className)}
			style={{
				background: `linear-gradient(150deg, oklch(0.4 0.16 ${hue}), oklch(0.19 0.05 ${hue}))`,
			}}
		>
			<div
				className='pointer-events-none absolute -top-10 -right-10 size-40 rounded-full blur-3xl'
				style={{ background: `oklch(0.7 0.15 ${hue} / 0.35)` }}
			/>
			{kind === 'site' && (
				<div className='relative space-y-3'>
					<div className='flex gap-1.5'>
						<span className='size-2 rounded-full bg-white/40' />
						<span className='size-2 rounded-full bg-white/25' />
						<span className='size-2 rounded-full bg-white/25' />
					</div>
					<div className='h-4 w-2/5 rounded-full bg-white/35' />
					<div className='h-2 w-3/5 rounded-full bg-white/15' />
					<div className='h-7 w-24 rounded-full bg-chart-1/70' />
					<div className='grid grid-cols-3 gap-2 pt-2'>
						<div className='h-16 rounded-lg bg-white/15' />
						<div className='h-16 rounded-lg bg-white/10' />
						<div className='h-16 rounded-lg bg-white/15' />
					</div>
				</div>
			)}
			{kind === 'dashboard' && (
				<div className='relative space-y-3'>
					<div className='grid grid-cols-3 gap-2'>
						<div className='h-10 rounded-lg bg-white/15' />
						<div className='h-10 rounded-lg bg-white/15' />
						<div className='h-10 rounded-lg bg-chart-1/50' />
					</div>
					<div className='flex h-24 items-end gap-2 rounded-lg bg-black/20 p-3'>
						{[35, 55, 40, 70, 50, 85, 65].map((h, i) => (
							<div
								// biome-ignore lint/suspicious/noArrayIndexKey: this is fine
								key={i}
								className={cn(
									'flex-1 rounded-sm',
									i === 5 ? 'bg-chart-1/80' : 'bg-white/30',
								)}
								style={{ height: `${h}%` }}
							/>
						))}
					</div>
					<div className='h-2 w-1/2 rounded-full bg-white/20' />
				</div>
			)}
			{kind === 'chat' && (
				<div className='relative space-y-2.5'>
					<div className='h-8 w-3/5 rounded-2xl rounded-bl-sm bg-white/20' />
					<div className='ml-auto h-8 w-1/2 rounded-2xl rounded-br-sm bg-chart-1/60' />
					<div className='h-8 w-2/3 rounded-2xl rounded-bl-sm bg-white/20' />
					<div className='ml-auto h-8 w-2/5 rounded-2xl rounded-br-sm bg-chart-1/60' />
					<div className='mt-3 h-9 rounded-full bg-black/25' />
				</div>
			)}
		</div>
	);
}
