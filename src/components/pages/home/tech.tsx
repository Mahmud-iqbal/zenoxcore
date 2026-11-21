import {
	type Icon,
	IconBrandDocker,
	IconBrandFigma,
	IconBrandGithub,
	IconBrandNextjs,
	IconBrandNodejs,
	IconBrandNotion,
	IconBrandOpenai,
	IconBrandPython,
	IconBrandReact,
	IconBrandShopee,
	IconBrandSlack,
	IconBrandStripe,
	IconBrandTailwind,
	IconBrandTypescript,
	IconBrandVercel,
	IconBrandWordpress,
} from '@tabler/icons-react';
import { type ComponentType, useEffect, useState } from 'react';
import type { MarqueeProps } from 'react-fast-marquee';
import Marquee from 'react-fast-marquee';

/*
 * react-fast-marquee is published as CommonJS. Depending on the bundler, the
 * default import can resolve to the CJS namespace object rather than the
 * component itself — unwrap it once so JSX always receives a component.
 */
const marqueeModule = Marquee as unknown as {
	default?: ComponentType<MarqueeProps>;
};
const MarqueeTrack =
	marqueeModule.default ?? (Marquee as ComponentType<MarqueeProps>);

const TOOLS: { name: string; icon: Icon }[] = [
	{ name: 'React', icon: IconBrandReact },
	{ name: 'Next.js', icon: IconBrandNextjs },
	{ name: 'TypeScript', icon: IconBrandTypescript },
	{ name: 'Node.js', icon: IconBrandNodejs },
	{ name: 'Tailwind', icon: IconBrandTailwind },
	{ name: 'Shopify', icon: IconBrandShopee },
	{ name: 'WordPress', icon: IconBrandWordpress },
	{ name: 'Python', icon: IconBrandPython },
	{ name: 'OpenAI', icon: IconBrandOpenai },
	{ name: 'Stripe', icon: IconBrandStripe },
	{ name: 'Figma', icon: IconBrandFigma },
	{ name: 'Docker', icon: IconBrandDocker },
	{ name: 'GitHub', icon: IconBrandGithub },
	{ name: 'Vercel', icon: IconBrandVercel },
	{ name: 'Notion', icon: IconBrandNotion },
	{ name: 'Slack', icon: IconBrandSlack },
];

function Tool({ name, icon: IconComponent }: { name: string; icon: Icon }) {
	return (
		<div className='mx-6 flex shrink-0 items-center gap-2.5 py-1 text-muted-foreground sm:mx-9'>
			<IconComponent className='size-7' stroke={1.5} aria-hidden />
			<span className='text-base font-semibold whitespace-nowrap'>{name}</span>
		</div>
	);
}

export function Tech() {
	const [staticTools, setStaticTools] = useState(false);

	useEffect(() => {
		if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
			setStaticTools(true);
		}
	}, []);

	return (
		<section className='section-light overflow-hidden border-b border-border bg-background py-20 lg:py-24'>
			<div data-reveal className='container mx-auto px-4 text-center'>
				<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
					Tools we work with
				</p>
				<p className='mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl'>
					Fluent in the stack your business already runs on.
				</p>
			</div>

			{staticTools ? (
				<div className='container mx-auto mt-12 flex flex-wrap justify-center gap-x-4 gap-y-2 px-4 sm:gap-x-8'>
					{TOOLS.map((tool) => (
						<Tool key={tool.name} {...tool} />
					))}
				</div>
			) : (
				<div className='mt-12 space-y-3'>
					<MarqueeTrack speed={45} pauseOnHover autoFill>
						{TOOLS.map((tool) => (
							<Tool key={`a-${tool.name}`} {...tool} />
						))}
					</MarqueeTrack>
					<MarqueeTrack direction='right' speed={36} pauseOnHover autoFill>
						{[...TOOLS].reverse().map((tool) => (
							<Tool key={`b-${tool.name}`} {...tool} />
						))}
					</MarqueeTrack>
				</div>
			)}
		</section>
	);
}
