/**
 * Temporary preview playground for the share button redesign.
 * Four variants live here so they can be compared via `?shareVariant=1|2|3|4`.
 * Once one is chosen, the others and the switcher are removed.
 */
import {
	IconBrandFacebook,
	IconBrandLinkedin,
	IconBrandWhatsapp,
	IconBrandX,
	IconCheck,
	IconChevronDown,
	IconLink,
	IconMail,
	IconShare,
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import {
	EmailIcon,
	EmailShareButton,
	FacebookIcon,
	FacebookShareButton,
	LinkedinIcon,
	LinkedinShareButton,
	WhatsappIcon,
	WhatsappShareButton,
	XIcon,
	XShareButton,
} from 'react-share';
import { Button } from '@/components/ui/button';
import { site } from '@/lib/site';

type ShareButtonsProps = {
	title: string;
	path: string;
	/** Icon-only layout for tight spaces like the article header. */
	compact?: boolean;
};

type Common = ShareButtonsProps & { url: string };

const VARIANTS = [
	1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16,
] as const;
const SHARE_VARIANT_EVENT = 'zenox:share-variant';

function useShareVariant() {
	const [variant, setVariant] = useState<number>(1);

	useEffect(() => {
		const raw = new URLSearchParams(window.location.search).get('shareVariant');
		const parsed = Number(raw);
		if (VARIANTS.includes(parsed as (typeof VARIANTS)[number])) {
			setVariant(parsed);
		}
		const sync = (event: Event) =>
			setVariant((event as CustomEvent<number>).detail);
		window.addEventListener(SHARE_VARIANT_EVENT, sync);
		return () => window.removeEventListener(SHARE_VARIANT_EVENT, sync);
	}, []);

	const select = (next: number) => {
		const url = new URL(window.location.href);
		url.searchParams.set('shareVariant', String(next));
		window.history.replaceState(null, '', url);
		window.dispatchEvent(
			new CustomEvent(SHARE_VARIANT_EVENT, { detail: next }),
		);
		setVariant(next);
	};

	return { variant, select };
}

function useCopy(url: string) {
	const [copied, setCopied] = useState(false);
	const copy = async () => {
		try {
			await navigator.clipboard.writeText(url);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 2000);
		} catch {
			// Clipboard may be unavailable (insecure context) — leave state as-is.
		}
	};
	return { copied, copy };
}

function ShareLabel({ compact }: { compact?: boolean }) {
	if (compact) return null;
	return (
		<span className='mr-1 text-sm font-medium text-muted-foreground'>
			Share this article
		</span>
	);
}

/* -------------------------------------------------------------------------- */
/* 1. Brand circles — colored react-share icons                               */
/* -------------------------------------------------------------------------- */
function BrandCircles({
	title,
	url,
	compact,
	copied,
	copy,
}: Common & { copied: boolean; copy: () => void }) {
	const iconSize = compact ? 32 : 36;
	const round =
		'rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none transition-opacity hover:opacity-80';

	return (
		<div className='flex flex-wrap items-center gap-2'>
			<ShareLabel compact={compact} />
			<FacebookShareButton
				url={url}
				aria-label='Share on Facebook'
				className={round}
			>
				<FacebookIcon size={iconSize} />
			</FacebookShareButton>
			<XShareButton
				url={url}
				text={title}
				aria-label='Share on X'
				className={round}
			>
				<XIcon size={iconSize} />
			</XShareButton>
			<LinkedinShareButton
				url={url}
				aria-label='Share on LinkedIn'
				className={round}
			>
				<LinkedinIcon size={iconSize} />
			</LinkedinShareButton>
			<WhatsappShareButton
				url={url}
				message={title}
				aria-label='Share on WhatsApp'
				className={round}
			>
				<WhatsappIcon size={iconSize} />
			</WhatsappShareButton>
			<EmailShareButton
				url={url}
				subject={title}
				body={url}
				aria-label='Share by email'
				className={round}
			>
				<EmailIcon size={iconSize} />
			</EmailShareButton>
			<button
				type='button'
				onClick={copy}
				aria-label={copied ? 'Link copied' : 'Copy link'}
				className='inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
			>
				{copied ? (
					<IconCheck className='size-4 text-primary' aria-hidden />
				) : (
					<IconLink className='size-4' aria-hidden />
				)}
			</button>
		</div>
	);
}

/* -------------------------------------------------------------------------- */
/* 2. Monochrome chips — one neutral treatment, brand icons on hover          */
/* -------------------------------------------------------------------------- */
function MonochromeChips({
	title,
	url,
	compact,
	copied,
	copy,
}: Common & { copied: boolean; copy: () => void }) {
	const link =
		'inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';
	const sizing = compact ? 'size-9' : 'h-9 px-3';

	return (
		<div className='flex flex-wrap items-center gap-2'>
			<ShareLabel compact={compact} />
			<a
				href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				aria-label='Share on Facebook'
				className={`${link} ${sizing}`}
			>
				<IconBrandFacebook className='size-4' aria-hidden />
			</a>
			<a
				href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				aria-label='Share on X'
				className={`${link} ${sizing}`}
			>
				<IconBrandX className='size-4' aria-hidden />
			</a>
			<a
				href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				aria-label='Share on LinkedIn'
				className={`${link} ${sizing}`}
			>
				<IconBrandLinkedin className='size-4' aria-hidden />
			</a>
			<a
				href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
				target='_blank'
				rel='noreferrer'
				aria-label='Share on WhatsApp'
				className={`${link} ${sizing}`}
			>
				<IconBrandWhatsapp className='size-4' aria-hidden />
			</a>
			<button
				type='button'
				onClick={copy}
				aria-label={copied ? 'Link copied' : 'Copy link'}
				className={`${link} ${sizing}`}
			>
				{copied ? (
					<IconCheck className='size-4 text-primary' aria-hidden />
				) : (
					<IconLink className='size-4' aria-hidden />
				)}
			</button>
		</div>
	);
}

/* -------------------------------------------------------------------------- */
/* 3. Native first — Web Share API with copy fallback                         */
/* -------------------------------------------------------------------------- */
function NativeFirst({
	title,
	url,
	compact,
	copied,
	copy,
}: Common & { copied: boolean; copy: () => void }) {
	const [canShare, setCanShare] = useState(false);

	useEffect(() => {
		setCanShare(typeof navigator !== 'undefined' && 'share' in navigator);
	}, []);

	const share = async () => {
		if (canShare) {
			try {
				await navigator.share({ title, url });
				return;
			} catch {
				// User dismissed the sheet — fall through to copying the link.
			}
		}
		await copy();
	};

	return (
		<div className='flex flex-wrap items-center gap-2'>
			<Button onClick={share} size='sm' className='gap-2'>
				<IconShare className='size-4' aria-hidden />
				{compact ? 'Share' : 'Share this article'}
			</Button>
			<Button
				variant='outline'
				size={compact ? 'icon' : 'sm'}
				onClick={copy}
				aria-label={copied ? 'Link copied' : 'Copy link'}
				className={compact ? 'size-8' : ''}
			>
				{copied ? (
					<IconCheck className='size-4 text-primary' aria-hidden />
				) : (
					<IconLink className='size-4' aria-hidden />
				)}
				{!compact ? (copied ? 'Copied' : 'Copy link') : null}
			</Button>
		</div>
	);
}

/* -------------------------------------------------------------------------- */
/* 4. Popover menu — one trigger, full option list                            */
/* -------------------------------------------------------------------------- */
function PopoverMenu({
	title,
	url,
	compact,
	copied,
	copy,
}: Common & { copied: boolean; copy: () => void }) {
	const [open, setOpen] = useState(false);
	const item =
		'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none';

	return (
		<div className='relative'>
			<Button
				variant='outline'
				size='sm'
				onClick={() => setOpen((value) => !value)}
				aria-expanded={open}
				aria-haspopup='menu'
				className='gap-2'
			>
				<IconShare className='size-4' aria-hidden />
				{compact ? 'Share' : 'Share this article'}
				<IconChevronDown className='size-3.5' aria-hidden />
			</Button>

			{open ? (
				<div
					role='menu'
					className='absolute right-0 z-50 mt-2 w-56 rounded-xl border border-border bg-popover p-1.5 shadow-lg'
				>
					<button
						type='button'
						role='menuitem'
						onClick={() => {
							void copy();
							setOpen(false);
						}}
						className={item}
					>
						<IconLink className='size-4 text-muted-foreground' aria-hidden />
						{copied ? 'Copied!' : 'Copy link'}
					</button>
					<XShareButton url={url} text={title} role='menuitem' className={item}>
						<IconBrandX className='size-4 text-muted-foreground' aria-hidden />
						Share on X
					</XShareButton>
					<LinkedinShareButton url={url} role='menuitem' className={item}>
						<IconBrandLinkedin
							className='size-4 text-muted-foreground'
							aria-hidden
						/>
						Share on LinkedIn
					</LinkedinShareButton>
					<FacebookShareButton url={url} role='menuitem' className={item}>
						<IconBrandFacebook
							className='size-4 text-muted-foreground'
							aria-hidden
						/>
						Share on Facebook
					</FacebookShareButton>
					<WhatsappShareButton
						url={url}
						message={title}
						role='menuitem'
						className={item}
					>
						<IconBrandWhatsapp
							className='size-4 text-muted-foreground'
							aria-hidden
						/>
						Share on WhatsApp
					</WhatsappShareButton>
					<EmailShareButton
						url={url}
						subject={title}
						body={url}
						role='menuitem'
						className={item}
					>
						<IconMail className='size-4 text-muted-foreground' aria-hidden />
						Share by email
					</EmailShareButton>
				</div>
			) : null}
		</div>
	);
}

/* -------------------------------------------------------------------------- */
/* 5. Segmented group — one bordered control with divided cells              */
/* -------------------------------------------------------------------------- */
function SegmentedGroup({
	title,
	url,
	compact,
	copied,
	copy,
}: Common & { copied: boolean; copy: () => void }) {
	const cell =
		'inline-flex size-8 items-center justify-center text-muted-foreground transition-colors hover:bg-primary/5 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';
	const divided = `${cell} border-r border-border`;

	return (
		<div className='flex flex-wrap items-center gap-2'>
			<ShareLabel compact={compact} />
			<div className='inline-flex items-center rounded-full border border-border bg-card p-0.5 shadow-xs'>
				<a
					href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
					target='_blank'
					rel='noreferrer'
					aria-label='Share on Facebook'
					className={divided}
				>
					<IconBrandFacebook className='size-4' aria-hidden />
				</a>
				<a
					href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
					target='_blank'
					rel='noreferrer'
					aria-label='Share on X'
					className={divided}
				>
					<IconBrandX className='size-4' aria-hidden />
				</a>
				<a
					href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
					target='_blank'
					rel='noreferrer'
					aria-label='Share on LinkedIn'
					className={divided}
				>
					<IconBrandLinkedin className='size-4' aria-hidden />
				</a>
				<a
					href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
					target='_blank'
					rel='noreferrer'
					aria-label='Share on WhatsApp'
					className={divided}
				>
					<IconBrandWhatsapp className='size-4' aria-hidden />
				</a>
				<button
					type='button'
					onClick={copy}
					aria-label={copied ? 'Link copied' : 'Copy link'}
					className={cell}
				>
					{copied ? (
						<IconCheck className='size-4 text-primary' aria-hidden />
					) : (
						<IconLink className='size-4' aria-hidden />
					)}
				</button>
			</div>
		</div>
	);
}

/* -------------------------------------------------------------------------- */
/* 6. Labeled cards — small icon + name tiles                                 */
/* -------------------------------------------------------------------------- */
function LabeledCards({
	title,
	url,
	compact,
	copied,
	copy,
}: Common & { copied: boolean; copy: () => void }) {
	const card =
		'inline-flex items-center gap-2 rounded-xl border border-border bg-card px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';
	const label = (text: string) =>
		compact ? null : <span className='whitespace-nowrap'>{text}</span>;

	return (
		<div className='flex flex-wrap items-center gap-2'>
			<a
				href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				aria-label='Share on X'
				className={card}
			>
				<IconBrandX className='size-4 text-muted-foreground' aria-hidden />
				{label('X')}
			</a>
			<a
				href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				aria-label='Share on LinkedIn'
				className={card}
			>
				<IconBrandLinkedin
					className='size-4 text-muted-foreground'
					aria-hidden
				/>
				{label('LinkedIn')}
			</a>
			<a
				href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				aria-label='Share on Facebook'
				className={card}
			>
				<IconBrandFacebook
					className='size-4 text-muted-foreground'
					aria-hidden
				/>
				{label('Facebook')}
			</a>
			<button
				type='button'
				onClick={copy}
				aria-label={copied ? 'Link copied' : 'Copy link'}
				className={card}
			>
				{copied ? (
					<IconCheck className='size-4 text-primary' aria-hidden />
				) : (
					<IconLink className='size-4 text-muted-foreground' aria-hidden />
				)}
				{label(copied ? 'Copied' : 'Copy link')}
			</button>
		</div>
	);
}

/* -------------------------------------------------------------------------- */
/* 7. Text links — minimal inline text, no icons or borders                   */
/* -------------------------------------------------------------------------- */
function TextLinks({
	title,
	url,
	compact,
	copied,
	copy,
}: Common & { copied: boolean; copy: () => void }) {
	const link =
		'text-xs text-muted-foreground transition-colors hover:text-primary hover:underline focus-visible:outline-none';
	const dot = <span aria-hidden>·</span>;

	return (
		<div className='flex flex-wrap items-center gap-x-2 gap-y-1'>
			{compact ? null : (
				<span className='mr-1 text-xs font-medium text-muted-foreground'>
					Share:
				</span>
			)}
			<a
				href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				className={link}
			>
				X
			</a>
			{dot}
			<a
				href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				className={link}
			>
				LinkedIn
			</a>
			{dot}
			<a
				href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				className={link}
			>
				Facebook
			</a>
			{dot}
			<button type='button' onClick={copy} className={link}>
				{copied ? 'Copied' : 'Copy link'}
			</button>
		</div>
	);
}

/* -------------------------------------------------------------------------- */
/* 8. Copy first — prominent copy action, providers tucked underneath         */
/* -------------------------------------------------------------------------- */
function CopyFirst({
	title,
	url,
	copied,
	copy,
}: Common & { copied: boolean; copy: () => void }) {
	const mini =
		'inline-flex size-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

	return (
		<div className='flex flex-col gap-2'>
			<Button onClick={copy} size='sm' className='gap-2'>
				{copied ? (
					<IconCheck className='size-4' aria-hidden />
				) : (
					<IconLink className='size-4' aria-hidden />
				)}
				{copied ? 'Link copied' : 'Copy link'}
			</Button>
			<div className='flex flex-wrap items-center gap-2'>
				<span className='text-[11px] font-semibold uppercase tracking-wider text-muted-foreground'>
					or share on
				</span>
				<a
					href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
					target='_blank'
					rel='noreferrer'
					aria-label='Share on X'
					className={mini}
				>
					<IconBrandX className='size-3.5' aria-hidden />
				</a>
				<a
					href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
					target='_blank'
					rel='noreferrer'
					aria-label='Share on LinkedIn'
					className={mini}
				>
					<IconBrandLinkedin className='size-3.5' aria-hidden />
				</a>
				<a
					href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
					target='_blank'
					rel='noreferrer'
					aria-label='Share on Facebook'
					className={mini}
				>
					<IconBrandFacebook className='size-3.5' aria-hidden />
				</a>
				<a
					href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`}
					aria-label='Share by email'
					className={mini}
				>
					<IconMail className='size-3.5' aria-hidden />
				</a>
			</div>
		</div>
	);
}

/* -------------------------------------------------------------------------- */
/* 9. Vertical rail — fixed social bar on wide screens                       */
/* -------------------------------------------------------------------------- */
function VerticalRail({
	title,
	url,
	compact,
	copied,
	copy,
}: Common & { copied: boolean; copy: () => void }) {
	const item =
		'inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm transition-colors hover:border-primary/40 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';
	const items = (
		<>
			<a
				href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				aria-label='Share on X'
				className={item}
			>
				<IconBrandX className='size-4' aria-hidden />
			</a>
			<a
				href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				aria-label='Share on LinkedIn'
				className={item}
			>
				<IconBrandLinkedin className='size-4' aria-hidden />
			</a>
			<a
				href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				aria-label='Share on Facebook'
				className={item}
			>
				<IconBrandFacebook className='size-4' aria-hidden />
			</a>
			<a
				href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
				target='_blank'
				rel='noreferrer'
				aria-label='Share on WhatsApp'
				className={item}
			>
				<IconBrandWhatsapp className='size-4' aria-hidden />
			</a>
			<button
				type='button'
				onClick={copy}
				aria-label={copied ? 'Link copied' : 'Copy link'}
				className={item}
			>
				{copied ? (
					<IconCheck className='size-4 text-primary' aria-hidden />
				) : (
					<IconLink className='size-4' aria-hidden />
				)}
			</button>
		</>
	);

	if (compact) {
		return (
			<div className='fixed top-1/2 left-4 z-40 hidden -translate-y-1/2 flex-col gap-2 sm:flex'>
				{items}
			</div>
		);
	}

	return <div className='flex flex-wrap items-center gap-2'>{items}</div>;
}

/* -------------------------------------------------------------------------- */
/* 10. Expanding pill — provider icons reveal on hover or click               */
/* -------------------------------------------------------------------------- */
function ExpandingPill({
	title,
	url,
	compact,
	copied,
	copy,
}: Common & { copied: boolean; copy: () => void }) {
	const [open, setOpen] = useState(false);
	const icon =
		'inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

	return (
		<div
			role='toolbar'
			aria-label='Share options'
			className='flex items-center gap-1 rounded-full border border-border bg-card p-1'
			onMouseEnter={() => setOpen(true)}
			onMouseLeave={() => setOpen(false)}
		>
			<button
				type='button'
				onClick={() => setOpen((value) => !value)}
				aria-expanded={open}
				className='inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-semibold text-foreground focus-visible:outline-none'
			>
				<IconShare className='size-4' aria-hidden />
				{compact ? null : 'Share'}
			</button>
			<div
				className={`flex items-center gap-0.5 overflow-hidden transition-all duration-300 ${
					open ? 'max-w-64 opacity-100' : 'max-w-0 opacity-0'
				}`}
			>
				<a
					href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
					target='_blank'
					rel='noreferrer'
					aria-label='Share on X'
					className={icon}
				>
					<IconBrandX className='size-4' aria-hidden />
				</a>
				<a
					href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
					target='_blank'
					rel='noreferrer'
					aria-label='Share on LinkedIn'
					className={icon}
				>
					<IconBrandLinkedin className='size-4' aria-hidden />
				</a>
				<button
					type='button'
					onClick={copy}
					aria-label={copied ? 'Link copied' : 'Copy link'}
					className={icon}
				>
					{copied ? (
						<IconCheck className='size-4 text-primary' aria-hidden />
					) : (
						<IconLink className='size-4' aria-hidden />
					)}
				</button>
			</div>
		</div>
	);
}

/* -------------------------------------------------------------------------- */
/* 11. Brand blocks — solid color tiles with a label                         */
/* -------------------------------------------------------------------------- */
function BrandBlocks({
	title,
	url,
	compact,
	copied,
	copy,
}: Common & { copied: boolean; copy: () => void }) {
	const tile =
		'inline-flex w-16 shrink-0 flex-col items-center gap-1.5 rounded-xl px-2 py-2.5 text-[11px] font-semibold text-white transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';
	const label = (text: string) => (compact ? null : <span>{text}</span>);

	return (
		<div className='flex flex-wrap items-center gap-2'>
			<a
				href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				aria-label='Share on Facebook'
				className={`${tile} bg-[#1877F2]`}
			>
				<IconBrandFacebook className='size-4' aria-hidden />
				{label('Facebook')}
			</a>
			<a
				href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				aria-label='Share on X'
				className={`${tile} bg-black`}
			>
				<IconBrandX className='size-4' aria-hidden />
				{label('X')}
			</a>
			<a
				href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				aria-label='Share on LinkedIn'
				className={`${tile} bg-[#0A66C2]`}
			>
				<IconBrandLinkedin className='size-4' aria-hidden />
				{label('LinkedIn')}
			</a>
			<button
				type='button'
				onClick={copy}
				aria-label={copied ? 'Link copied' : 'Copy link'}
				className={`${tile} bg-primary text-primary-foreground`}
			>
				{copied ? (
					<IconCheck className='size-4' aria-hidden />
				) : (
					<IconLink className='size-4' aria-hidden />
				)}
				{label(copied ? 'Copied' : 'Copy')}
			</button>
		</div>
	);
}

/* -------------------------------------------------------------------------- */
/* 12. URL bar — show the link, copy it, plus small provider icons            */
/* -------------------------------------------------------------------------- */
function UrlBar({
	title,
	url,
	compact,
	copied,
	copy,
}: Common & { copied: boolean; copy: () => void }) {
	const mini =
		'inline-flex size-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

	return (
		<div className='flex flex-col gap-2'>
			<div className='flex items-center gap-1 rounded-lg border border-border bg-muted/50 p-1'>
				<input
					readOnly
					value={url}
					aria-label='Article URL'
					className='min-w-0 flex-1 bg-transparent px-2 text-xs text-muted-foreground outline-none'
				/>
				<Button size='sm' onClick={copy} className='gap-1.5'>
					{copied ? (
						<IconCheck className='size-3.5' aria-hidden />
					) : (
						<IconLink className='size-3.5' aria-hidden />
					)}
					{copied ? 'Copied' : 'Copy'}
				</Button>
			</div>
			<div className='flex flex-wrap items-center gap-2'>
				<a
					href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
					target='_blank'
					rel='noreferrer'
					aria-label='Share on X'
					className={mini}
				>
					<IconBrandX className='size-3.5' aria-hidden />
				</a>
				<a
					href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
					target='_blank'
					rel='noreferrer'
					aria-label='Share on LinkedIn'
					className={mini}
				>
					<IconBrandLinkedin className='size-3.5' aria-hidden />
				</a>
				<a
					href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
					target='_blank'
					rel='noreferrer'
					aria-label='Share on Facebook'
					className={mini}
				>
					<IconBrandFacebook className='size-3.5' aria-hidden />
				</a>
				{compact ? null : (
					<a
						href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`}
						aria-label='Share by email'
						className={mini}
					>
						<IconMail className='size-3.5' aria-hidden />
					</a>
				)}
			</div>
		</div>
	);
}

/* -------------------------------------------------------------------------- */
/* 13. Sticky bottom bar — share controls pinned to the viewport              */
/* -------------------------------------------------------------------------- */
function StickyBottomBar({
	title,
	url,
	compact,
	copied,
	copy,
}: Common & { copied: boolean; copy: () => void }) {
	const item =
		'inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';
	const controls = (
		<div className='flex flex-wrap items-center gap-2'>
			{compact ? null : (
				<span className='mr-1 text-xs font-medium text-muted-foreground'>
					Share this article
				</span>
			)}
			<a
				href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				title='Share on X'
				aria-label='Share on X'
				className={item}
			>
				<IconBrandX className='size-4' aria-hidden />
			</a>
			<a
				href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				title='Share on LinkedIn'
				aria-label='Share on LinkedIn'
				className={item}
			>
				<IconBrandLinkedin className='size-4' aria-hidden />
			</a>
			<a
				href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				title='Share on Facebook'
				aria-label='Share on Facebook'
				className={item}
			>
				<IconBrandFacebook className='size-4' aria-hidden />
			</a>
			<button
				type='button'
				onClick={copy}
				title={copied ? 'Link copied' : 'Copy link'}
				aria-label={copied ? 'Link copied' : 'Copy link'}
				className={item}
			>
				{copied ? (
					<IconCheck className='size-4 text-primary' aria-hidden />
				) : (
					<IconLink className='size-4' aria-hidden />
				)}
			</button>
		</div>
	);

	if (compact) {
		return (
			<div className='fixed inset-x-0 bottom-0 z-40 flex justify-center border-t border-border bg-card/95 px-4 py-2 shadow-lg backdrop-blur'>
				{controls}
			</div>
		);
	}

	return controls;
}

/* -------------------------------------------------------------------------- */
/* 14. Ghost icons — borderless, tooltip-only controls                        */
/* -------------------------------------------------------------------------- */
function GhostIcons({
	title,
	url,
	copied,
	copy,
}: Common & { copied: boolean; copy: () => void }) {
	const ghost =
		'inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

	return (
		<div className='flex flex-wrap items-center gap-1'>
			<a
				href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				title='Share on X'
				aria-label='Share on X'
				className={ghost}
			>
				<IconBrandX className='size-4' aria-hidden />
			</a>
			<a
				href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				title='Share on LinkedIn'
				aria-label='Share on LinkedIn'
				className={ghost}
			>
				<IconBrandLinkedin className='size-4' aria-hidden />
			</a>
			<a
				href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				title='Share on Facebook'
				aria-label='Share on Facebook'
				className={ghost}
			>
				<IconBrandFacebook className='size-4' aria-hidden />
			</a>
			<a
				href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
				target='_blank'
				rel='noreferrer'
				title='Share on WhatsApp'
				aria-label='Share on WhatsApp'
				className={ghost}
			>
				<IconBrandWhatsapp className='size-4' aria-hidden />
			</a>
			<button
				type='button'
				onClick={copy}
				title={copied ? 'Link copied' : 'Copy link'}
				aria-label={copied ? 'Link copied' : 'Copy link'}
				className={ghost}
			>
				{copied ? (
					<IconCheck className='size-4 text-primary' aria-hidden />
				) : (
					<IconLink className='size-4' aria-hidden />
				)}
			</button>
		</div>
	);
}

/* -------------------------------------------------------------------------- */
/* 15. Stacked list — full-width labeled rows in a card                       */
/* -------------------------------------------------------------------------- */
function StackedList({
	title,
	url,
	compact,
	copied,
	copy,
}: Common & { copied: boolean; copy: () => void }) {
	const row =
		'flex w-full items-center gap-3 px-3 py-2.5 text-sm text-foreground transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none';
	const icon = 'size-4 shrink-0 text-muted-foreground';

	return (
		<div className='w-full max-w-xs overflow-hidden rounded-xl border border-border bg-card'>
			<button
				type='button'
				onClick={copy}
				className={`${row} border-b border-border`}
			>
				{copied ? (
					<IconCheck className={`${icon} text-primary`} aria-hidden />
				) : (
					<IconLink className={icon} aria-hidden />
				)}
				{compact ? null : <span>{copied ? 'Copied!' : 'Copy link'}</span>}
			</button>
			<a
				href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				className={`${row} border-b border-border`}
			>
				<IconBrandX className={icon} aria-hidden />
				{compact ? null : <span>Share on X</span>}
			</a>
			<a
				href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
				target='_blank'
				rel='noreferrer'
				className={`${row} border-b border-border`}
			>
				<IconBrandLinkedin className={icon} aria-hidden />
				{compact ? null : <span>Share on LinkedIn</span>}
			</a>
			{compact ? null : (
				<a
					href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`}
					className={row}
				>
					<IconMail className={icon} aria-hidden />
					<span>Share by email</span>
				</a>
			)}
		</div>
	);
}

/* -------------------------------------------------------------------------- */
/* 16. Split button — copy action plus a provider dropdown segment            */
/* -------------------------------------------------------------------------- */
function SplitButton({
	title,
	url,
	copied,
	copy,
}: Common & { copied: boolean; copy: () => void }) {
	const [open, setOpen] = useState(false);
	const menuItem =
		'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none';

	const nativeShare = async () => {
		setOpen(false);
		if (typeof navigator === 'undefined' || !('share' in navigator)) {
			await copy();
			return;
		}
		try {
			await navigator.share({ title, url });
		} catch {
			// Dismissed — nothing more to do.
		}
	};

	return (
		<div className='relative inline-flex'>
			<button
				type='button'
				onClick={copy}
				className='inline-flex items-center gap-2 rounded-l-full bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
			>
				{copied ? (
					<IconCheck className='size-4' aria-hidden />
				) : (
					<IconLink className='size-4' aria-hidden />
				)}
				{copied ? 'Copied' : 'Copy link'}
			</button>
			<button
				type='button'
				onClick={() => setOpen((value) => !value)}
				aria-label='More share options'
				aria-expanded={open}
				className='inline-flex items-center rounded-r-full border-l border-primary-foreground/25 bg-primary px-2 text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
			>
				<IconChevronDown className='size-4' aria-hidden />
			</button>

			{open ? (
				<div
					role='menu'
					className='absolute right-0 z-50 mt-2 w-56 rounded-xl border border-border bg-popover p-1.5 shadow-lg'
				>
					<button
						type='button'
						role='menuitem'
						onClick={() => void nativeShare()}
						className={menuItem}
					>
						<IconShare className='size-4 text-muted-foreground' aria-hidden />
						Share with your device
					</button>
					<XShareButton
						url={url}
						text={title}
						role='menuitem'
						className={menuItem}
					>
						<IconBrandX className='size-4 text-muted-foreground' aria-hidden />
						Share on X
					</XShareButton>
					<LinkedinShareButton url={url} role='menuitem' className={menuItem}>
						<IconBrandLinkedin
							className='size-4 text-muted-foreground'
							aria-hidden
						/>
						Share on LinkedIn
					</LinkedinShareButton>
					<FacebookShareButton url={url} role='menuitem' className={menuItem}>
						<IconBrandFacebook
							className='size-4 text-muted-foreground'
							aria-hidden
						/>
						Share on Facebook
					</FacebookShareButton>
				</div>
			) : null}
		</div>
	);
}

/* -------------------------------------------------------------------------- */
/* Preview plumbing — removed together with the unused variants               */
/* -------------------------------------------------------------------------- */
function VariantSwitcher({
	variant,
	onChange,
}: {
	variant: number;
	onChange: (next: number) => void;
}) {
	return (
		<div className='fixed bottom-20 left-4 z-50 flex items-center gap-1 rounded-full border border-border bg-card/95 p-1 shadow-lg backdrop-blur'>
			<span className='px-2 text-xs font-semibold text-muted-foreground'>
				Share
			</span>
			{VARIANTS.map((value) => (
				<button
					key={value}
					type='button'
					onClick={() => onChange(value)}
					aria-label={`Preview share variant ${value}`}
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

export function ShareButtons({
	title,
	path,
	compact = false,
}: ShareButtonsProps) {
	const url = `${site.url}${path}`;
	const { copied, copy } = useCopy(url);
	const { variant, select } = useShareVariant();
	const common: Common = { title, path, url, compact };

	return (
		<>
			{variant === 1 ? (
				<BrandCircles {...common} copied={copied} copy={copy} />
			) : null}
			{variant === 2 ? (
				<MonochromeChips {...common} copied={copied} copy={copy} />
			) : null}
			{variant === 3 ? (
				<NativeFirst {...common} copied={copied} copy={copy} />
			) : null}
			{variant === 4 ? (
				<PopoverMenu {...common} copied={copied} copy={copy} />
			) : null}
			{variant === 5 ? (
				<SegmentedGroup {...common} copied={copied} copy={copy} />
			) : null}
			{variant === 6 ? (
				<LabeledCards {...common} copied={copied} copy={copy} />
			) : null}
			{variant === 7 ? (
				<TextLinks {...common} copied={copied} copy={copy} />
			) : null}
			{variant === 8 ? (
				<CopyFirst {...common} copied={copied} copy={copy} />
			) : null}
			{variant === 9 ? (
				<VerticalRail {...common} copied={copied} copy={copy} />
			) : null}
			{variant === 10 ? (
				<ExpandingPill {...common} copied={copied} copy={copy} />
			) : null}
			{variant === 11 ? (
				<BrandBlocks {...common} copied={copied} copy={copy} />
			) : null}
			{variant === 12 ? (
				<UrlBar {...common} copied={copied} copy={copy} />
			) : null}
			{variant === 13 ? (
				<StickyBottomBar {...common} copied={copied} copy={copy} />
			) : null}
			{variant === 14 ? (
				<GhostIcons {...common} copied={copied} copy={copy} />
			) : null}
			{variant === 15 ? (
				<StackedList {...common} copied={copied} copy={copy} />
			) : null}
			{variant === 16 ? (
				<SplitButton {...common} copied={copied} copy={copy} />
			) : null}
			{compact ? <VariantSwitcher variant={variant} onChange={select} /> : null}
		</>
	);
}
