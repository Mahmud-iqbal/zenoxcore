import {
	IconArrowLeft,
	IconChevronRight,
	IconExternalLink,
	IconEye,
	IconMail,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { useEffect } from 'react';
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from '@/components/ui/accordion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { recordPostView } from '@/server/posts';
import { PostCard } from './post-card';
import { PostNavigation } from './post-navigation';
import { ReadingProgress } from './reading-progress';
import { ShareButtons } from './share-buttons';
import { TableOfContents } from './table-of-contents';
import {
	BLOG_AUTHOR,
	extractHeadings,
	formatPostDate,
	POST_CATEGORY_LABELS,
	type PostDetail,
	type PostSummary,
	slugify,
} from './types';

function authorHostname(url: string) {
	try {
		return new URL(url).hostname.replace(/^www\./, '');
	} catch {
		return 'Website';
	}
}

function AuthorLine({
	post,
	large = false,
}: {
	post: PostDetail;
	large?: boolean;
}) {
	const name = post.authorName || BLOG_AUTHOR.name;
	const role = post.authorRole || BLOG_AUTHOR.role;

	return (
		<div className='flex flex-wrap items-center gap-x-6 gap-y-3'>
			<div className='flex items-center gap-3'>
				<Avatar className={large ? 'size-10 bg-black' : 'size-9 bg-black'}>
					<AvatarImage src='/logo.png' alt='' className='object-contain p-1' />
					<AvatarFallback className='bg-primary/10 text-xs font-semibold text-primary'>
						{name.slice(0, 2).toUpperCase()}
					</AvatarFallback>
				</Avatar>
				<div>
					<p className='text-sm font-medium'>{name}</p>
					<p className='text-xs text-muted-foreground'>{role}</p>
					{post.authorCredentials ? (
						<p className='mt-1 text-xs text-muted-foreground'>
							{post.authorCredentials}
						</p>
					) : null}
				</div>
			</div>
			{post.authorSameAs.length ? (
				<div className='flex flex-wrap items-center gap-3'>
					{post.authorSameAs.map((url) => (
						<a
							key={url}
							href={url}
							target='_blank'
							rel='noreferrer'
							className='inline-flex items-center gap-1 text-xs text-primary hover:underline'
						>
							<IconExternalLink className='size-3' aria-hidden />
							{authorHostname(url)}
						</a>
					))}
				</div>
			) : null}
		</div>
	);
}

export function PostDetailPage({
	post,
	related,
	newer,
	older,
}: {
	post: PostDetail;
	related: PostSummary[];
	newer: PostSummary | null;
	older: PostSummary | null;
}) {
	const headings = [
		...extractHeadings(post.bodyHtml),
		...post.faqs.map((faq) => ({
			id: slugify(faq.q),
			text: faq.q,
			level: 3 as const,
		})),
	];
	const path = `/blog/${post.slug}`;
	const section = POST_CATEGORY_LABELS[post.category];
	const wasUpdated = Boolean(
		post.publishedAt &&
			new Date(post.updatedAt).toDateString() !==
				new Date(post.publishedAt).toDateString(),
	);

	// Count one view per browser session; bots that don't run JS are skipped.
	useEffect(() => {
		const key = `zenox-post-view-${post.id}`;
		try {
			if (sessionStorage.getItem(key)) return;
			sessionStorage.setItem(key, '1');
		} catch {
			// storage may be unavailable — still count the view
		}
		void recordPostView({ data: { id: post.id } }).catch(() => {});
	}, [post.id]);

	return (
		<>
			<ReadingProgress />
			<article className='section-light bg-background'>
				{/* Article header */}
				<header data-reveal className='pt-12 pb-10 lg:pt-16 lg:pb-14'>
					<div className='container mx-auto max-w-5xl px-4 sm:px-6'>
						<nav
							aria-label='Breadcrumb'
							className='flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground'
						>
							<Link to='/' className='hover:text-primary'>
								Home
							</Link>
							<IconChevronRight className='size-3' aria-hidden />
							<Link
								to='/blog'
								search={{ page: 1 }}
								className='hover:text-primary'
							>
								Blog
							</Link>
							<IconChevronRight className='size-3' aria-hidden />
							<Link
								to='/blog'
								search={{ page: 1, category: post.category }}
								className='hover:text-primary'
							>
								{section}
							</Link>
							<IconChevronRight className='size-3' aria-hidden />
							<span className='max-w-52 truncate text-foreground/80'>
								{post.title}
							</span>
						</nav>

						<div className='mt-6 flex flex-wrap items-center justify-between gap-4'>
							<Link
								to='/blog'
								search={{ page: 1 }}
								className='inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary'
							>
								<IconArrowLeft className='size-4' aria-hidden />
								All articles
							</Link>
							<ShareButtons title={post.title} path={path} compact />
						</div>

						{post.coverImage ? (
							<img
								src={post.coverImage}
								alt={post.coverImageAlt ?? post.title}
								className='mt-8 aspect-video md:aspect-21/9 w-full rounded-2xl border border-border bg-muted object-cover'
							/>
						) : null}

						<div className='mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground'>
							<Link
								to='/blog'
								search={{ page: 1, category: post.category }}
								className='hover:text-primary'
							>
								<Badge
									variant='outline'
									className='gap-2 bg-card/60 px-3 py-1 backdrop-blur'
								>
									<span
										className='size-2 rounded-full bg-chart-1'
										aria-hidden
									/>
									{section}
								</Badge>
							</Link>
							<span>
								{post.publishedAt ? formatPostDate(post.publishedAt) : 'Draft'}
							</span>
							{wasUpdated ? (
								<>
									<span className='size-1 rounded-full bg-border' aria-hidden />
									<span>Updated {formatPostDate(post.updatedAt)}</span>
								</>
							) : null}
							<span className='size-1 rounded-full bg-border' aria-hidden />
							<span className='inline-flex items-center gap-1.5'>
								<IconEye className='size-3.5' aria-hidden />
								{post.views.toLocaleString()} views
							</span>
							<span className='size-1 rounded-full bg-border' aria-hidden />
							<span>{post.readingMinutes} min read</span>
						</div>

						<h1 className='mt-5 font-heading text-3xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-5xl'>
							{post.title}
						</h1>
						{post.excerpt ? (
							<p className='mt-5 max-w-3xl text-lg leading-relaxed text-muted-foreground'>
								{post.excerpt}
							</p>
						) : null}

						{post.tags.length ? (
							<div className='mt-6 flex flex-wrap gap-2'>
								{post.tags.map((tag) => (
									<Link
										key={tag}
										to='/blog'
										search={{ page: 1, q: tag }}
										className='rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary'
									>
										{tag}
									</Link>
								))}
							</div>
						) : null}

						<div className='mt-10 border-t border-border pt-6'>
							<AuthorLine post={post} large />
						</div>
					</div>
				</header>

				{headings.length > 0 ? (
					<div className='container mx-auto px-4 pt-10 sm:px-6 lg:hidden'>
						<details className='rounded-xl border border-border bg-card px-4 py-3'>
							<summary className='cursor-pointer text-sm font-semibold'>
								On this page ({headings.length} sections)
							</summary>
							<div className='mt-4'>
								<TableOfContents headings={headings} bare />
							</div>
						</details>
					</div>
				) : null}

				{/* Body + sidebar */}
				<div className='container mx-auto grid max-w-6xl gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:py-16'>
					<div className='min-w-0 max-w-3xl'>
						{post.shortAnswer ? (
							<Card className='answer-card gap-0 border-primary/30 bg-primary/5 py-0'>
								<CardContent className='px-6 py-6'>
									<Badge variant='outline' className='border-primary/30'>
										Short answer
									</Badge>
									<p className='mt-4 text-base leading-relaxed'>
										{post.shortAnswer}
									</p>
								</CardContent>
							</Card>
						) : null}

						{post.keyTakeaways.length ? (
							<Card className='mt-6 gap-0 py-0'>
								<CardContent className='px-6 py-6'>
									<p className='text-xs font-semibold uppercase tracking-[0.16em] text-primary'>
										Key takeaways
									</p>
									<ul className='mt-5 space-y-3'>
										{post.keyTakeaways.map((item) => (
											<li
												key={item}
												className='flex gap-3 text-sm leading-relaxed'
											>
												<span
													className='mt-2 size-1.5 shrink-0 rounded-full bg-primary'
													aria-hidden
												/>
												{item}
											</li>
										))}
									</ul>
								</CardContent>
							</Card>
						) : null}

						<div
							className='prose-article mt-10 max-w-none'
							dangerouslySetInnerHTML={{ __html: post.bodyHtml }}
						/>

						{post.faqs.length ? (
							<section className='mt-16'>
								<Separator />
								<h2 className='mt-10 font-heading text-2xl font-semibold tracking-tight sm:text-3xl'>
									Frequently asked questions
								</h2>
								<Accordion className='mt-6 rounded-2xl border border-border bg-card px-6'>
									{post.faqs.map((faq) => (
										<AccordionItem
											key={faq.q}
											value={faq.q}
											id={slugify(faq.q)}
										>
											<AccordionTrigger className='text-left'>
												{faq.q}
											</AccordionTrigger>
											<AccordionContent className='leading-relaxed text-muted-foreground'>
												{faq.a}
											</AccordionContent>
										</AccordionItem>
									))}
								</Accordion>
							</section>
						) : null}

						{post.sources.length ? (
							<section className='mt-16'>
								<Separator />
								<h2 className='mt-10 font-heading text-2xl font-semibold tracking-tight sm:text-3xl'>
									Sources
								</h2>
								<ul className='mt-6 space-y-3'>
									{post.sources.map((source) => (
										<li key={source.url}>
											<a
												href={source.url}
												target='_blank'
												rel='noreferrer'
												className='inline-flex items-center gap-2 text-sm text-primary hover:underline'
											>
												<IconExternalLink className='size-3.5' aria-hidden />
												{source.title}
											</a>
										</li>
									))}
								</ul>
							</section>
						) : null}

						{post.reviewedBy ? (
							<p className='mt-12 border-t border-border pt-6 text-xs text-muted-foreground'>
								Reviewed by {post.reviewedBy}
								{post.reviewedAt
									? ` on ${formatPostDate(post.reviewedAt)}`
									: ''}
								.
							</p>
						) : null}

						{/* Author strip + CTA */}
						<div className='mt-12 flex flex-wrap items-center justify-between gap-4 border-y border-border py-6'>
							<AuthorLine post={post} />
							<Link
								to='/contact'
								className={buttonVariants({ variant: 'outline', size: 'sm' })}
							>
								<IconMail className='size-4' /> Start a project
							</Link>
						</div>

						{/* Share at the end of the article */}
						<div className='mt-12'>
							<p className='text-xs font-semibold uppercase tracking-[0.16em] text-primary'>
								Found this useful?
							</p>
							<h2 className='mt-3 font-heading text-xl font-semibold tracking-tight'>
								Pass it along.
							</h2>
							<div className='mt-5'>
								<ShareButtons title={post.title} path={path} />
							</div>
						</div>

						<div className='mt-12'>
							<PostNavigation newer={newer} older={older} />
						</div>
					</div>

					<aside className='hidden lg:block'>
						<div className='sticky top-24'>
							<TableOfContents headings={headings} />
						</div>
					</aside>
				</div>

				{related.length ? (
					<section className='border-t border-border py-16 lg:py-20'>
						<div className='container mx-auto px-4 sm:px-6'>
							<p className='text-xs font-semibold uppercase tracking-[0.16em] text-primary'>
								Keep reading
							</p>
							<h2 className='mt-3 font-heading text-2xl font-semibold tracking-tight sm:text-3xl'>
								Related articles
							</h2>
							<div className='mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3'>
								{related.map((post) => (
									<PostCard key={post.id} post={post} />
								))}
							</div>
						</div>
					</section>
				) : null}
			</article>
		</>
	);
}
