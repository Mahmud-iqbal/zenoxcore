/**
 * Temporary preview playground for the article header redesign.
 * Four variants live here so they can be compared via `?headerVariant=1|2|3|4`.
 * Once one is chosen, the others and the switcher are removed.
 */
import {
	IconArrowLeft,
	IconChevronRight,
	IconClock,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { formatDistanceToNow } from 'date-fns';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { ShareButtons } from './share-buttons';
import { BLOG_AUTHOR, POST_CATEGORY_LABELS, type PostDetail } from './types';

type HeaderProps = {
	post: PostDetail;
	path: string;
};

type Tone = 'light' | 'dark';

function authorName(post: PostDetail) {
	return post.authorName || BLOG_AUTHOR.name;
}

function relativeUpdate(post: PostDetail) {
	try {
		return formatDistanceToNow(new Date(post.updatedAt), {
			addSuffix: true,
		});
	} catch {
		return 'recently';
	}
}

/** The sentence every variant shares: title first, then this byline. */
function UpdatedByline({
	post,
	tone = 'light',
}: {
	post: PostDetail;
	tone?: Tone;
}) {
	return (
		<p
			suppressHydrationWarning
			className={
				tone === 'dark'
					? 'mt-5 max-w-3xl text-sm leading-relaxed text-white/65 sm:text-base'
					: 'mt-5 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base'
			}
		>
			This article was last updated by{' '}
			<span
				className={
					tone === 'dark'
						? 'font-medium text-white'
						: 'font-medium text-foreground'
				}
			>
				{authorName(post)}
			</span>{' '}
			{relativeUpdate(post)}.
		</p>
	);
}

function MetaChips({
	post,
	tone = 'light',
}: {
	post: PostDetail;
	tone?: Tone;
}) {
	const dark = tone === 'dark';
	return (
		<div>
			<div className='mt-6 flex flex-wrap items-center gap-2.5 text-xs'>
				<Link
					to='/blog'
					search={{ page: 1, category: post.category }}
					className='focus-visible:ring-ring focus-visible:outline-none'
				>
					<Badge
						variant='outline'
						className={
							dark
								? 'gap-2 border-white/20 bg-white/10 px-3 py-1 text-white/85'
								: 'gap-2 bg-card/60 px-3 py-1 backdrop-blur'
						}
					>
						<span className='size-2 rounded-full bg-chart-1' aria-hidden />
						{POST_CATEGORY_LABELS[post.category]}
					</Badge>
				</Link>
				<span className={dark ? 'text-white/30' : 'text-border'} aria-hidden>
					•
				</span>
				<span
					className={
						dark
							? 'inline-flex items-center gap-1.5 text-white/70'
							: 'inline-flex items-center gap-1.5 text-muted-foreground'
					}
				>
					<IconClock className='size-3.5' aria-hidden />
					{post.readingMinutes} min read
				</span>
			</div>

			{post.tags.length ? (
				<div className='mt-5 flex flex-wrap gap-2'>
					{post.tags.map((tag) => (
						<Link
							key={tag}
							to='/blog'
							search={{ page: 1, q: tag }}
							className={
								dark
									? 'rounded-full border border-white/20 px-3 py-1 text-xs text-white/70 transition-colors hover:border-white/50 hover:text-white'
									: 'rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary'
							}
						>
							{tag}
						</Link>
					))}
				</div>
			) : null}
		</div>
	);
}

function BackLink({ tone = 'light' }: { tone?: Tone }) {
	return (
		<Link
			to='/blog'
			search={{ page: 1 }}
			className={
				tone === 'dark'
					? 'inline-flex items-center gap-2 text-sm text-white/70 hover:text-white'
					: 'inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary'
			}
		>
			<IconArrowLeft className='size-4' aria-hidden />
			All articles
		</Link>
	);
}

function CoverImage({
	post,
	className,
}: {
	post: PostDetail;
	className: string;
}) {
	if (!post.coverImage) return null;
	return (
		<img
			src={post.coverImage}
			alt={post.coverImageAlt ?? post.title}
			className={className}
		/>
	);
}

/* -------------------------------------------------------------------------- */
/* 1. Stacked — clean, left-aligned, image below                              */
/* -------------------------------------------------------------------------- */
function StackedHeader({ post, path }: HeaderProps) {
	return (
		<header data-reveal className='pt-12 pb-10 lg:pt-16 lg:pb-14'>
			<div className='container mx-auto max-w-5xl px-4 sm:px-6'>
				<h1 className='font-heading text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl'>
					{post.title}
				</h1>
				<UpdatedByline post={post} />
				<MetaChips post={post} />

				{post.excerpt ? (
					<p className='mt-7 max-w-3xl text-lg leading-relaxed text-muted-foreground'>
						{post.excerpt}
					</p>
				) : null}

				<div className='mt-8 flex flex-wrap items-center justify-between gap-4'>
					<BackLink />
					<ShareButtons title={post.title} path={path} compact />
				</div>

				<CoverImage
					post={post}
					className='mt-8 aspect-video w-full rounded-2xl border border-border bg-muted object-cover md:aspect-21/9'
				/>
			</div>
		</header>
	);
}

/* -------------------------------------------------------------------------- */
/* 2. Dark hero — image fades into a deep-plum band                           */
/* -------------------------------------------------------------------------- */
function DarkHeroHeader({ post, path }: HeaderProps) {
	return (
		<header
			data-reveal
			className='relative isolate overflow-hidden bg-[#1b1226]'
		>
			<CoverImage
				post={post}
				className='absolute inset-0 -z-20 h-full w-full object-cover opacity-25'
			/>
			<div className='absolute inset-0 -z-10 bg-linear-to-r from-[#1b1226] via-[#1b1226]/95 to-[#1b1226]/45' />

			<div className='container mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:py-24'>
				<h1 className='max-w-4xl font-heading text-4xl leading-[1.08] font-semibold tracking-tight text-balance text-white sm:text-5xl lg:text-6xl'>
					{post.title}
				</h1>
				<UpdatedByline post={post} tone='dark' />
				<MetaChips post={post} tone='dark' />

				{post.excerpt ? (
					<p className='mt-7 max-w-3xl text-lg leading-relaxed text-white/70'>
						{post.excerpt}
					</p>
				) : null}

				<div className='mt-9 flex flex-wrap items-center justify-between gap-4'>
					<BackLink tone='dark' />
					<ShareButtons title={post.title} path={path} compact />
				</div>
			</div>
		</header>
	);
}

/* -------------------------------------------------------------------------- */
/* 3. Split — copy on the left, portrait image on the right (desktop)        */
/* -------------------------------------------------------------------------- */
function SplitHeader({ post, path }: HeaderProps) {
	return (
		<header data-reveal className='pt-12 pb-10 lg:pt-16 lg:pb-14'>
			<div className='container mx-auto max-w-6xl px-4 sm:px-6'>
				<div className='grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-14'>
					<div>
						<h1 className='font-heading text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl'>
							{post.title}
						</h1>
						<UpdatedByline post={post} />
						<MetaChips post={post} />

						{post.excerpt ? (
							<p className='mt-7 max-w-2xl text-lg leading-relaxed text-muted-foreground'>
								{post.excerpt}
							</p>
						) : null}

						<div className='mt-8 flex flex-wrap items-center justify-between gap-4'>
							<BackLink />
							<ShareButtons title={post.title} path={path} compact />
						</div>
					</div>

					<CoverImage
						post={post}
						className='aspect-4/3 w-full rounded-3xl border border-border bg-muted object-cover shadow-xl shadow-primary/5 lg:aspect-4/5'
					/>
				</div>
			</div>
		</header>
	);
}

/* -------------------------------------------------------------------------- */
/* 4. Centered — narrow, editorial, image wide underneath                    */
/* -------------------------------------------------------------------------- */
function CenteredHeader({ post, path }: HeaderProps) {
	return (
		<header data-reveal className='pt-14 pb-10 text-center lg:pt-20 lg:pb-14'>
			<div className='container mx-auto max-w-4xl px-4 sm:px-6'>
				<h1 className='mx-auto font-heading text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl'>
					{post.title}
				</h1>
				<div className='flex justify-center'>
					<UpdatedByline post={post} />
				</div>
				<div className='flex justify-center'>
					<MetaChips post={post} />
				</div>

				{post.excerpt ? (
					<p className='mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-muted-foreground'>
						{post.excerpt}
					</p>
				) : null}

				<CoverImage
					post={post}
					className='mx-auto mt-10 aspect-video w-full rounded-3xl border border-border bg-muted object-cover shadow-lg shadow-primary/5 md:aspect-21/9'
				/>

				<div className='mt-7 flex flex-wrap items-center justify-center gap-6'>
					<BackLink />
					<ShareButtons title={post.title} path={path} compact />
				</div>
			</div>
		</header>
	);
}

/* -------------------------------------------------------------------------- */
/* 5. Editorial — oversized title with a violet rule, ringed image           */
/* -------------------------------------------------------------------------- */
function EditorialHeader({ post, path }: HeaderProps) {
	return (
		<header data-reveal className='pt-12 pb-10 lg:pt-16 lg:pb-14'>
			<div className='container mx-auto max-w-5xl px-4 sm:px-6'>
				<div className='flex gap-5 sm:gap-8'>
					<span
						className='mt-2 hidden w-1 shrink-0 rounded-full bg-linear-to-b from-primary to-chart-1 sm:block'
						aria-hidden
					/>
					<div className='min-w-0'>
						<h1 className='font-heading text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl'>
							{post.title}
						</h1>
						<UpdatedByline post={post} />
						<MetaChips post={post} />
						{post.excerpt ? (
							<p className='mt-7 max-w-3xl text-lg leading-relaxed text-muted-foreground'>
								{post.excerpt}
							</p>
						) : null}
					</div>
				</div>

				<CoverImage
					post={post}
					className='mt-9 aspect-video w-full rounded-2xl border border-primary/20 bg-muted object-cover shadow-lg shadow-primary/5 ring-4 ring-primary/5 md:aspect-21/9'
				/>

				<div className='mt-7 flex flex-wrap items-center justify-between gap-4'>
					<BackLink />
					<ShareButtons title={post.title} path={path} compact />
				</div>
			</div>
		</header>
	);
}

/* -------------------------------------------------------------------------- */
/* 6. Glow — soft violet spotlight behind the copy, framed image             */
/* -------------------------------------------------------------------------- */
function GlowHeader({ post, path }: HeaderProps) {
	return (
		<header
			data-reveal
			className='relative isolate overflow-hidden pt-14 pb-10 lg:pt-20 lg:pb-14'
		>
			<div
				aria-hidden
				className='pointer-events-none absolute -top-48 -left-40 -z-10 size-[36rem] rounded-full bg-primary/15 blur-[120px]'
			/>
			<div
				aria-hidden
				className='pointer-events-none absolute -right-40 top-0 -z-10 size-[28rem] rounded-full bg-chart-1/15 blur-[100px]'
			/>
			<div className='container mx-auto max-w-5xl px-4 sm:px-6'>
				<h1 className='max-w-4xl font-heading text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl'>
					{post.title}
				</h1>
				<UpdatedByline post={post} />
				<MetaChips post={post} />

				{post.excerpt ? (
					<p className='mt-7 max-w-3xl text-lg leading-relaxed text-muted-foreground'>
						{post.excerpt}
					</p>
				) : null}

				<CoverImage
					post={post}
					className='mt-10 aspect-video w-full rounded-3xl border border-border/70 bg-card/70 object-cover p-1.5 shadow-xl shadow-primary/10 md:aspect-21/9'
				/>

				<div className='mt-7 flex flex-wrap items-center justify-between gap-4'>
					<BackLink />
					<ShareButtons title={post.title} path={path} compact />
				</div>
			</div>
		</header>
	);
}

/* -------------------------------------------------------------------------- */
/* 7. Dark card — a contained plum panel, image in a strip below             */
/* -------------------------------------------------------------------------- */
function DarkCardHeader({ post, path }: HeaderProps) {
	return (
		<header data-reveal className='pt-12 pb-10 lg:pt-16 lg:pb-14'>
			<div className='container mx-auto max-w-6xl px-4 sm:px-6'>
				<div className='relative isolate overflow-hidden rounded-4xl bg-[#1b1226] p-8 sm:p-12 lg:p-14'>
					<div
						aria-hidden
						className='pointer-events-none absolute -top-24 -right-24 -z-10 size-96 rounded-full bg-primary/35 blur-3xl'
					/>
					<h1 className='max-w-4xl font-heading text-4xl leading-[1.08] font-semibold tracking-tight text-balance text-white sm:text-5xl lg:text-6xl'>
						{post.title}
					</h1>
					<UpdatedByline post={post} tone='dark' />
					<MetaChips post={post} tone='dark' />
					{post.excerpt ? (
						<p className='mt-7 max-w-3xl text-lg leading-relaxed text-white/70'>
							{post.excerpt}
						</p>
					) : null}
				</div>

				<CoverImage
					post={post}
					className='mt-6 aspect-video w-full rounded-3xl border border-border bg-muted object-cover shadow-lg shadow-primary/5 md:aspect-21/9'
				/>

				<div className='mt-7 flex flex-wrap items-center justify-between gap-4'>
					<BackLink />
					<ShareButtons title={post.title} path={path} compact />
				</div>
			</div>
		</header>
	);
}

/* -------------------------------------------------------------------------- */
/* 8. News strip — compact newsroom layout with a rule and a thin image      */
/* -------------------------------------------------------------------------- */
function NewsStripHeader({ post, path }: HeaderProps) {
	return (
		<header data-reveal className='pt-10 pb-8 lg:pt-14 lg:pb-12'>
			<div className='container mx-auto max-w-5xl px-4 sm:px-6'>
				<span
					className='block h-0.5 w-16 rounded-full bg-primary'
					aria-hidden
				/>
				<h1 className='mt-6 max-w-4xl font-heading text-3xl leading-[1.12] font-semibold tracking-tight text-balance sm:text-5xl'>
					{post.title}
				</h1>
				<UpdatedByline post={post} />

				<div className='mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-border py-3 text-xs text-muted-foreground'>
					<Badge variant='outline' className='gap-2 bg-card/60 px-3 py-1'>
						<span className='size-2 rounded-full bg-chart-1' aria-hidden />
						{POST_CATEGORY_LABELS[post.category]}
					</Badge>
					<span>{post.readingMinutes} min read</span>
					<div className='ml-auto'>
						<ShareButtons title={post.title} path={path} compact />
					</div>
				</div>

				{post.excerpt ? (
					<p className='mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground'>
						{post.excerpt}
					</p>
				) : null}

				<CoverImage
					post={post}
					className='mt-7 aspect-video w-full rounded-2xl border border-border bg-muted object-cover sm:aspect-3/1'
				/>

				<div className='mt-6'>
					<BackLink />
				</div>
			</div>
		</header>
	);
}

/* -------------------------------------------------------------------------- */
/* Preview plumbing — removed together with the unused variants              */
/* -------------------------------------------------------------------------- */
const HEADER_VARIANTS = [
	StackedHeader,
	DarkHeroHeader,
	SplitHeader,
	CenteredHeader,
	EditorialHeader,
	GlowHeader,
	DarkCardHeader,
	NewsStripHeader,
] as const;

const VARIANTS = HEADER_VARIANTS.map((_, index) => index + 1);

function VariantSwitcher({
	variant,
	onChange,
}: {
	variant: number;
	onChange: (next: number) => void;
}) {
	return (
		<div className='fixed bottom-4 left-4 z-50 flex items-center gap-1 rounded-full border border-border bg-card/95 p-1 shadow-lg backdrop-blur'>
			<IconChevronRight
				className='ml-1 size-3.5 text-muted-foreground'
				aria-hidden
			/>
			<span className='px-1.5 text-xs font-semibold text-muted-foreground'>
				Header
			</span>
			{VARIANTS.map((value) => (
				<button
					key={value}
					type='button'
					onClick={() => onChange(value)}
					aria-label={`Preview header variant ${value}`}
					aria-pressed={variant === value}
					className={`size-7 rounded-full text-xs font-semibold transition-colors ${
						variant === value
							? 'bg-primary text-primary-foreground'
							: 'text-muted-foreground hover:bg-muted hover:text-foreground'
					}`}
				>
					{value}
				</button>
			))}
		</div>
	);
}

export function ArticleHeader({ post, path }: HeaderProps) {
	const [variant, setVariant] = useState<number>(1);

	useEffect(() => {
		const raw = new URLSearchParams(window.location.search).get(
			'headerVariant',
		);
		const parsed = Number(raw);
		if (VARIANTS.includes(parsed as (typeof VARIANTS)[number])) {
			setVariant(parsed);
		}
	}, []);

	const selectVariant = (next: number) => {
		const url = new URL(window.location.href);
		url.searchParams.set('headerVariant', String(next));
		window.history.replaceState(null, '', url);
		setVariant(next);
	};

	const Header = HEADER_VARIANTS[variant - 1] ?? StackedHeader;

	return (
		<>
			<Header post={post} path={path} />
			<VariantSwitcher variant={variant} onChange={selectVariant} />
		</>
	);
}
