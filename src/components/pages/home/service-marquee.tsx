import MarqueeImport from 'react-fast-marquee';
import { Badge } from '@/components/ui/badge';
import {
	flatItems,
	MOST_REQUESTED,
	type ServiceCategory,
} from '@/data/services';

// react-fast-marquee ships CommonJS; under Vite SSR the default import can arrive
// wrapped as { default: Component }. Unwrap it so it works on server and client.
//
const Marquee = ((
	MarqueeImport as unknown as { default?: typeof MarqueeImport }
).default ?? MarqueeImport) as typeof MarqueeImport;

const FADE =
	'[mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]';

export default function ServiceMarquee({
	categories,
}: {
	categories: ServiceCategory[];
}) {
	const items = categories.flatMap(flatItems);
	const popular = items.filter((item) => MOST_REQUESTED.has(item));
	const more = categories
		.flatMap(flatItems)
		.filter((i) => !MOST_REQUESTED.has(i))
		.slice(0, 14);
	return (
		<section
			aria-label='Services we offer'
			className='space-y-3 border-y border-border bg-card/40 py-6'
		>
			<div className={FADE}>
				<Marquee autoFill pauseOnHover speed={40}>
					{categories.map((c) => (
						<Badge
							key={c.slug}
							variant='outline'
							className='mx-1.5 h-10 gap-2.5 bg-card px-5 text-sm font-medium'
						>
							<c.icon className='size-5 text-brand-accent' aria-hidden />
							{c.name}
						</Badge>
					))}
				</Marquee>
			</div>
			<div className={FADE}>
				<Marquee autoFill pauseOnHover direction='right' speed={30}>
					{[...popular, ...more].map((s) => (
						<Badge
							key={s}
							variant='outline'
							className='mx-1.5 h-9 gap-2 bg-background/50 px-4 text-sm text-muted-foreground'
						>
							{MOST_REQUESTED.has(s) && (
								<span
									className='size-1.5 rounded-full bg-chart-1'
									aria-hidden
								/>
							)}
							{s}
						</Badge>
					))}
				</Marquee>
			</div>
		</section>
	);
}
