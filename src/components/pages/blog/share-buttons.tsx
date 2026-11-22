import {
	IconBrandFacebook,
	IconBrandLinkedin,
	IconBrandWhatsapp,
	IconBrandX,
	IconCheck,
	IconLink,
} from '@tabler/icons-react';
import { useState } from 'react';
import { site } from '@/lib/site';

type ShareButtonsProps = {
	title: string;
	path: string;
	/** Icon-only layout for tight spaces like the article header. */
	compact?: boolean;
};

export function ShareButtons({
	title,
	path,
	compact = false,
}: ShareButtonsProps) {
	const [copied, setCopied] = useState(false);
	const url = `${site.url}${path}`;
	const encodedUrl = encodeURIComponent(url);
	const encodedTitle = encodeURIComponent(title);

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(url);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 2000);
		} catch {
			// Clipboard may be unavailable (insecure context) — leave state as-is.
		}
	};

	const chip =
		'inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';
	const sizing = compact ? 'size-9' : 'h-9 px-3';

	return (
		<div className='flex flex-wrap items-center gap-2'>
			{compact ? null : (
				<span className='mr-1 text-sm font-medium text-muted-foreground'>
					Share this article
				</span>
			)}

			<a
				href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
				target='_blank'
				rel='noreferrer'
				aria-label='Share on Facebook'
				className={`${chip} ${sizing}`}
			>
				<IconBrandFacebook className='size-4' aria-hidden />
			</a>
			<a
				href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
				target='_blank'
				rel='noreferrer'
				aria-label='Share on X'
				className={`${chip} ${sizing}`}
			>
				<IconBrandX className='size-4' aria-hidden />
			</a>
			<a
				href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
				target='_blank'
				rel='noreferrer'
				aria-label='Share on LinkedIn'
				className={`${chip} ${sizing}`}
			>
				<IconBrandLinkedin className='size-4' aria-hidden />
			</a>
			<a
				href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
				target='_blank'
				rel='noreferrer'
				aria-label='Share on WhatsApp'
				className={`${chip} ${sizing}`}
			>
				<IconBrandWhatsapp className='size-4' aria-hidden />
			</a>

			<button
				type='button'
				onClick={copy}
				aria-label={copied ? 'Link copied' : 'Copy link'}
				className={`${chip} ${sizing}`}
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
