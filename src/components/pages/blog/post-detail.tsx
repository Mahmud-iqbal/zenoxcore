import {
	IconArrowLeft,
	IconArrowRight,
	IconBrandFacebook,
	IconBrandLinkedin,
	IconBrandX,
	IconCheck,
	IconCopy,
	IconEyeOff,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { formatMediumDate } from '@/lib/date';
import { absoluteUrl } from '@/lib/seo';
import type { ServiceCategoryRecord } from '@/lib/services';
import { cn } from '@/lib/utils';
import type { PublicPostResult } from '@/server/blog/functions';

type PostData = Extract<PublicPostResult, { kind: 'post' }>;

export function PostDetail({
	data,
	serviceCategories,
}: {
	data: PostData;
	serviceCategories: ServiceCategoryRecord[];
}) {
	const { post, isPreview, relatedPosts, adjacent } = data;
	const url = absoluteUrl(`/blog/${post.slug}`);
	const showToc = post.toc.length >= 3;
	const relatedServices = post.relatedServiceSlugs.flatMap((slug) => {
		const service = serviceCategories.find(
			(category) => category.slug === slug,
		);
		return service ? [service] : [];
	});
	const publishedDay = post.publishedAt?.slice(0, 10);
	const updatedDay = post.updatedAt?.slice(0, 10);
	const showUpdated = Boolean(publishedDay) && publishedDay !== updatedDay;

	return (
		<div>
			{isPreview ? (
				<div className='flex items-center justify-center gap-2 bg-amber-500 px-4 py-2 text-center text-xs font-semibold tracking-wide text-black uppercase'>
					<IconEyeOff className='size-4' aria-hidden />
					Draft preview — not public, excluded from search engines
				</div>
			) : null}

			<article>
				<header className='relative overflow-hidden border-b border-border'>
					{post.coverImageUrl ? (
						<>
							<img
								src={post.coverImageUrl}
								alt=''
								aria-hidden
								className='absolute inset-0 size-full object-cover'
							/>
							<div
								aria-hidden
								className='absolute inset-0 bg-linear-to-b from-background/85 via-background/70 to-background'
							/>
						</>
					) : (
						<div
							aria-hidden
							className='pointer-events-none absolute inset-0 opacity-50 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[28px_28px] mask-[radial-gradient(ellipse_at_top,black,transparent_75%)]'
						/>
					)}

					<div className='relative container mx-auto max-w-5xl px-4 pt-12 pb-12 lg:pt-20'>
						<Link
							to='/blog'
							className='inline-flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-3 py-1.5 text-sm text-muted-foreground backdrop-blur transition-colors hover:text-foreground'
						>
							<IconArrowLeft className='size-4' aria-hidden />
							All articles
						</Link>

						<div className='mt-8 flex flex-wrap items-center gap-2'>
							{post.category ? (
								<Link
									to='/blog/category/$slug'
									params={{ slug: post.category.slug }}
									className='rounded-full bg-primary px-3.5 py-1 text-xs font-semibold text-primary-foreground'
								>
									{post.category.name}
								</Link>
							) : null}
							{showUpdated ? (
								<span className='rounded-full border border-primary/50 px-3 py-1 text-xs font-medium text-primary'>
									Updated {formatMediumDate(post.updatedAt)}
								</span>
							) : null}
						</div>

						<h1 className='mt-5 max-w-4xl text-4xl font-semibold leading-tight tracking-tight text-balance md:text-6xl'>
							{post.title}
						</h1>

						{post.excerpt ? (
							<p className='mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground'>
								{post.excerpt}
							</p>
						) : null}

						<div className='mt-8 flex flex-wrap items-center gap-x-5 gap-y-3'>
							<div className='flex items-center gap-3'>
								<span
									aria-hidden
									className='flex size-10 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary'
								>
									{(post.authorName || 'Z').charAt(0).toUpperCase()}
								</span>
								<div>
									<p className='text-sm font-medium'>
										{post.authorName || 'ZenoxCore'}
									</p>
									<p className='text-xs text-muted-foreground'>
										{post.publishedAt ? (
											<time dateTime={post.publishedAt}>
												{formatMediumDate(post.publishedAt)}
											</time>
										) : null}
										{post.publishedAt ? ' · ' : ''}
										{post.readingMinutes} min read
									</p>
								</div>
							</div>

							<span
								aria-hidden
								className='hidden h-8 w-px bg-border sm:block'
							/>
							<ShareLinks title={post.title} url={url} />
						</div>
					</div>
				</header>

				<div className='container mx-auto max-w-6xl px-4 py-10'>
					{post.tags.length > 0 ? (
						<ul className='mx-auto flex max-w-3xl flex-wrap gap-1.5'>
							{post.tags.map((tag) => (
								<li
									key={tag}
									className='rounded-full border border-border px-2.5 py-0.5 text-xs text-muted-foreground'
								>
									#{tag}
								</li>
							))}
						</ul>
					) : null}

					{showToc ? (
						<details className='mx-auto mt-6 max-w-3xl rounded-2xl border border-border bg-card/60 p-4 lg:hidden'>
							<summary className='cursor-pointer text-sm font-semibold'>
								On this page · {post.toc.length} sections
							</summary>
							<TocList entries={post.toc} className='mt-3' />
						</details>
					) : null}

					<div className='mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-12'>
						<div className='min-w-0'>
							{post.keyTakeaways.length > 0 ? (
								<aside
									aria-label='Key takeaways'
									className='mx-auto max-w-3xl rounded-2xl border border-primary/30 bg-primary/5 p-6'
								>
									<h2 className='text-sm font-semibold tracking-[0.14em] text-primary uppercase'>
										Key takeaways
									</h2>
									<ul className='mt-3 space-y-2'>
										{post.keyTakeaways.map((takeaway) => (
											<li
												key={takeaway}
												className='flex gap-2 text-sm leading-relaxed'
											>
												<span aria-hidden className='text-primary'>
													—
												</span>
												{takeaway}
											</li>
										))}
									</ul>
								</aside>
							) : null}

							<div className='mx-auto max-w-3xl py-10'>
								<div
									className='article-body'
									// biome-ignore lint/security/noDangerouslySetInnerHtml: rendered by marked and sanitized server-side before serialization
									dangerouslySetInnerHTML={{ __html: post.html }}
								/>
							</div>

							{relatedServices.length > 0 ? (
								<section className='mx-auto max-w-3xl pb-10'>
									<h2 className='text-2xl font-semibold tracking-tight'>
										Work with us on this
									</h2>
									<p className='mt-2 text-sm text-muted-foreground'>
										These ZenoxCore services cover the topics in this article.
									</p>
									<ul className='mt-5 grid gap-3 sm:grid-cols-2'>
										{relatedServices.map((service) => (
											<li key={service.slug}>
												<Link
													to='/services/$slug'
													params={{ slug: service.slug }}
													className='flex h-full flex-col rounded-2xl border border-border bg-card/60 p-5 transition-colors hover:border-primary/60'
												>
													<span className='font-medium'>{service.name}</span>
													<span className='mt-1 line-clamp-2 text-xs text-muted-foreground'>
														{service.blurb}
													</span>
												</Link>
											</li>
										))}
									</ul>
								</section>
							) : null}

							{post.faq.length > 0 ? (
								<section className='mx-auto max-w-3xl pb-10'>
									<h2 className='text-2xl font-semibold tracking-tight'>
										Frequently asked questions
									</h2>
									<div className='mt-5 divide-y divide-border rounded-2xl border border-border bg-card/60 px-5'>
										{post.faq.map((item) => (
											<details key={item.q} className='group py-4'>
												<summary className='cursor-pointer list-none font-medium'>
													{item.q}
												</summary>
												<p className='mt-2 text-sm leading-relaxed text-muted-foreground'>
													{item.a}
												</p>
											</details>
										))}
									</div>
								</section>
							) : null}

							<div className='mx-auto max-w-3xl pb-10'>
								<div className='flex items-center gap-4 rounded-2xl border border-border bg-card/60 p-5'>
									<span
										aria-hidden
										className='flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xl font-semibold text-primary'
									>
										{(post.authorName || 'Z').charAt(0).toUpperCase()}
									</span>
									<div className='min-w-0'>
										<p className='text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase'>
											Written by
										</p>
										<p className='mt-0.5 truncate font-medium'>
											{post.authorName || 'ZenoxCore'}
										</p>
										<p className='mt-0.5 text-xs text-muted-foreground'>
											The team building complete digital solutions at the core.
										</p>
									</div>
								</div>
							</div>
						</div>

						{showToc ? (
							<aside className='hidden lg:block'>
								<nav
									aria-label='Table of contents'
									className='sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-1'
								>
									<p className='text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase'>
										On this page
									</p>
									<TocList entries={post.toc} className='mt-3' />
								</nav>
							</aside>
						) : null}
					</div>

					{relatedPosts.length > 0 ? (
						<nav
							aria-label='Related articles'
							className='mx-auto max-w-3xl border-t border-border pt-10'
						>
							<h2 className='text-2xl font-semibold tracking-tight'>
								Read next
							</h2>
							<ul className='mt-5 grid gap-3 sm:grid-cols-3'>
								{relatedPosts.map((related) => (
									<li key={related.id}>
										<Link
											to='/blog/$slug'
											params={{ slug: related.slug }}
											className='flex h-full flex-col rounded-2xl border border-border bg-card/60 p-5 transition-colors hover:border-primary/60'
										>
											{related.category ? (
												<span className='text-[10px] font-semibold tracking-[0.18em] text-primary uppercase'>
													{related.category.name}
												</span>
											) : null}
											<span className='mt-1.5 line-clamp-3 text-sm font-medium leading-snug'>
												{related.title}
											</span>
											<span className='mt-auto pt-3 text-xs text-muted-foreground'>
												{related.readingMinutes} min read
											</span>
										</Link>
									</li>
								))}
							</ul>
						</nav>
					) : null}

					{adjacent.prev || adjacent.next ? (
						<nav
							aria-label='More articles'
							className='mx-auto mt-10 grid max-w-3xl gap-3 border-t border-border pt-8 sm:grid-cols-2'
						>
							{adjacent.prev ? (
								<Link
									to='/blog/$slug'
									params={{ slug: adjacent.prev.slug }}
									className='group flex items-center gap-3 rounded-2xl border border-border bg-card/60 p-4 transition-colors hover:border-primary/60'
								>
									<IconArrowLeft
										className='size-5 shrink-0 text-primary'
										aria-hidden
									/>
									<span className='min-w-0'>
										<span className='block text-xs text-muted-foreground'>
											Older article
										</span>
										<span className='mt-1 block truncate font-medium'>
											{adjacent.prev.title}
										</span>
									</span>
								</Link>
							) : (
								<span />
							)}
							{adjacent.next ? (
								<Link
									to='/blog/$slug'
									params={{ slug: adjacent.next.slug }}
									className='group flex items-center justify-end gap-3 rounded-2xl border border-border bg-card/60 p-4 text-right transition-colors hover:border-primary/60'
								>
									<span className='min-w-0'>
										<span className='block text-xs text-muted-foreground'>
											Newer article
										</span>
										<span className='mt-1 block truncate font-medium'>
											{adjacent.next.title}
										</span>
									</span>
									<IconArrowRight
										className='size-5 shrink-0 text-primary'
										aria-hidden
									/>
								</Link>
							) : null}
						</nav>
					) : null}

					<p className='mx-auto mt-10 max-w-3xl'>
						<Link
							to='/blog'
							className='inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline'
						>
							<IconArrowLeft className='size-4' aria-hidden />
							Back to all articles
						</Link>
					</p>
				</div>
			</article>
		</div>
	);
}

export function PostNotFound() {
	return (
		<div className='container mx-auto max-w-xl px-4 py-28 text-center'>
			<h1 className='text-3xl font-semibold tracking-tight'>
				Article not found
			</h1>
			<p className='mt-3 text-muted-foreground'>
				This article may have been moved or unpublished.
			</p>
			<Link to='/blog' className={cn(buttonVariants(), 'mt-8')}>
				Back to the blog
			</Link>
		</div>
	);
}

function TocList({
	entries,
	className,
}: {
	entries: { id: string; text: string }[];
	className?: string;
}) {
	return (
		<ul className={cn('space-y-1.5', className)}>
			{entries.map((entry) => (
				<li key={entry.id}>
					<a
						href={`#${entry.id}`}
						className='block rounded-md border-l-2 border-transparent py-1 pl-3 text-sm leading-snug text-muted-foreground transition-colors hover:border-primary hover:text-primary'
					>
						{entry.text}
					</a>
				</li>
			))}
		</ul>
	);
}

function ShareLinks({ title, url }: { title: string; url: string }) {
	const [copied, setCopied] = useState(false);

	async function copy() {
		try {
			await navigator.clipboard.writeText(url);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
		} catch {
			// Clipboard permission denied — the URL is still in the address bar.
		}
	}

	const iconClass = cn(
		buttonVariants({ variant: 'outline', size: 'icon' }),
		'size-8',
	);

	return (
		<div className='flex items-center gap-2'>
			<a
				href={`https://x.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`}
				target='_blank'
				rel='noopener noreferrer'
				aria-label='Share on X'
				className={iconClass}
			>
				<IconBrandX className='size-4' aria-hidden />
			</a>
			<a
				href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noopener noreferrer'
				aria-label='Share on LinkedIn'
				className={iconClass}
			>
				<IconBrandLinkedin className='size-4' aria-hidden />
			</a>
			<a
				href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noopener noreferrer'
				aria-label='Share on Facebook'
				className={iconClass}
			>
				<IconBrandFacebook className='size-4' aria-hidden />
			</a>
			<button
				type='button'
				onClick={() => void copy()}
				aria-label={copied ? 'Link copied' : 'Copy link'}
				className={iconClass}
			>
				{copied ? (
					<IconCheck className='size-4 text-emerald-400' aria-hidden />
				) : (
					<IconCopy className='size-4' aria-hidden />
				)}
			</button>
		</div>
	);
}
