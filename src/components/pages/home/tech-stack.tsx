import { animate } from 'motion/mini';
import { useEffect, useRef, useState } from 'react';
import { tech } from '@/data/home';

// Seconds for one full pass of the list. Higher = slower.
const LOOP_SECONDS = 60;

function TechList({ hidden = false }: { hidden?: boolean }) {
	return (
		<ul
			aria-hidden={hidden || undefined}
			className='flex shrink-0 items-center motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-4'
		>
			{tech.map((t) => (
				<li
					key={t.name}
					className='mx-6 flex items-center gap-2.5 text-muted-foreground transition-colors hover:text-foreground'
				>
					<t.icon className='size-8' aria-hidden />
					<span className='text-lg font-medium'>{t.name}</span>
				</li>
			))}
		</ul>
	);
}

export function TechStack() {
	const track = useRef<HTMLDivElement>(null);
	const playback = useRef<ReturnType<typeof animate> | null>(null);
	const [loop, setLoop] = useState(false);

	// The server renders one clean list. A second copy is added on the client,
	// and only for people who haven't asked for reduced motion.
	useEffect(() => {
		setLoop(
			window.matchMedia('(prefers-reduced-motion: no-preference)').matches,
		);
	}, []);

	useEffect(() => {
		if (!loop || !track.current) return;
		// Two identical halves: sliding by -50% lands exactly where it started.
		const controls = animate(
			track.current,
			{ transform: ['translateX(0%)', 'translateX(-50%)'] },
			{
				duration: LOOP_SECONDS,
				ease: 'linear',
				repeat: Number.POSITIVE_INFINITY,
			},
		);
		playback.current = controls;
		return () => controls.stop();
	}, [loop]);

	return (
		<section aria-labelledby='home-tech' className='py-16 lg:py-20'>
			<h2
				id='home-tech'
				className='mb-8 px-4 text-center text-base font-normal text-muted-foreground'
			>
				Built with tools your team already knows
			</h2>
			<div
				onPointerEnter={() => playback.current?.pause()}
				onPointerLeave={() => playback.current?.play()}
				className='overflow-hidden mask-[linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] motion-reduce:mask-none'
			>
				<div ref={track} className='flex w-max motion-reduce:w-full'>
					<TechList />
					{loop && <TechList hidden />}
				</div>
			</div>
		</section>
	);
}
