import { IconArrowUpRight } from '@tabler/icons-react';
import { createFileRoute } from '@tanstack/react-router';
import { breadcrumbSchema, pageSeo } from '@/lib/seo';

export const Route = createFileRoute('/_public/blog')({
	component: Blog,
	head: () =>
		pageSeo({
			title: 'Blog — ZenoxCore',
			description:
				'Short, practical writing on design, development and growth from the ZenoxCore studio.',
			path: '/blog',
			schema: [
				breadcrumbSchema([
					{ name: 'Home', path: '/' },
					{ name: 'Blog', path: '/blog' },
				]),
			],
		}),
});

const POSTS = [
	{
		date: '12 November 2026',
		category: 'Design',
		title: 'Why your website should load before it looks good',
		excerpt:
			'Speed is a design decision. A few notes on making performance part of the process from day one.',
	},
	{
		date: '28 October 2026',
		category: 'AI',
		title: 'A practical guide to AI agents for small teams',
		excerpt:
			'Where agents actually help, where they get in the way, and how to tell the difference before you build.',
	},
	{
		date: '7 October 2026',
		category: 'Growth',
		title: 'The metrics that matter after launch',
		excerpt:
			'Traffic is a starting point, not a result. Here is what we look at in the first ninety days.',
	},
];

function Blog() {
	return (
		<main className='bg-background py-20 lg:py-28'>
			<div className='container mx-auto px-4'>
				<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
					Blog
				</p>
				<h1 className='mt-4 font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl'>
					Notes from the studio.
				</h1>
				<p className='mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground'>
					Short, practical writing on design, development and growth — from the
					work we do every day.
				</p>

				<div className='mt-14 divide-y divide-border border-y border-border'>
					{POSTS.map((post) => (
						<article
							key={post.title}
							className='group flex flex-col gap-4 py-8 sm:flex-row sm:items-start sm:justify-between'
						>
							<div>
								<div className='flex flex-wrap items-center gap-3 text-xs text-muted-foreground'>
									<span className='font-semibold uppercase tracking-wider text-primary'>
										{post.category}
									</span>
									<span>{post.date}</span>
								</div>
								<h2 className='mt-3 font-heading text-xl font-semibold text-foreground'>
									{post.title}
								</h2>
								<p className='mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground'>
									{post.excerpt}
								</p>
							</div>
							<IconArrowUpRight
								className='size-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary'
								stroke={1.75}
							/>
						</article>
					))}
				</div>
			</div>
		</main>
	);
}
