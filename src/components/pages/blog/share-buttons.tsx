import {
	IconBrandFacebook,
	IconBrandLinkedin,
	IconBrandWhatsapp,
	IconBrandX,
	IconCheck,
	IconLink,
	IconMail,
} from '@tabler/icons-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { site } from '@/lib/site';

type ShareButtonsProps = {
	title: string;
	path: string;
	/** Icon-only layout for tight spaces like the article header. */
	compact?: boolean;
};

const brandButton =
	'inline-flex size-9 shrink-0 items-center justify-center rounded-full border text-white shadow-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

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
		await navigator.clipboard.writeText(url);
		setCopied(true);
		window.setTimeout(() => setCopied(false), 2000);
	};

	return (
		<div className='flex flex-wrap items-center gap-2'>
			{!compact ? (
				<span className='mr-1 text-sm font-medium text-muted-foreground'>
					Share this article
				</span>
			) : null}

			<a
				href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
				target='_blank'
				rel='noreferrer'
				className={`${brandButton} border-[#1877F2] bg-[#1877F2] hover:bg-[#1877F2]/90`}
				aria-label='Share on Facebook'
			>
				<IconBrandFacebook className='size-4' aria-hidden />
			</a>
			<a
				href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
				target='_blank'
				rel='noreferrer'
				className={`${brandButton} border-black bg-black hover:bg-black/85`}
				aria-label='Share on X'
			>
				<IconBrandX className='size-4' aria-hidden />
			</a>
			<a
				href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
				target='_blank'
				rel='noreferrer'
				className={`${brandButton} border-[#0A66C2] bg-[#0A66C2] hover:bg-[#0A66C2]/90`}
				aria-label='Share on LinkedIn'
			>
				<IconBrandLinkedin className='size-4' aria-hidden />
			</a>
			<a
				href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
				target='_blank'
				rel='noreferrer'
				className={`${brandButton} border-[#25D366] bg-[#25D366] hover:bg-[#25D366]/90`}
				aria-label='Share on WhatsApp'
			>
				<IconBrandWhatsapp className='size-4' aria-hidden />
			</a>
			<a
				href={`mailto:?subject=${encodedTitle}&body=${encodedUrl}`}
				className={`${brandButton} border-primary bg-primary text-primary-foreground hover:bg-primary/90`}
				aria-label='Share by email'
			>
				<IconMail className='size-4' aria-hidden />
			</a>

			{compact ? (
				<Button
					type='button'
					variant='outline'
					size='icon'
					className='size-9 rounded-full'
					onClick={copy}
					aria-label={copied ? 'Link copied' : 'Copy link'}
				>
					{copied ? (
						<IconCheck className='size-4 text-primary' aria-hidden />
					) : (
						<IconLink className='size-4' aria-hidden />
					)}
				</Button>
			) : (
				<Button
					type='button'
					variant='outline'
					size='sm'
					className='rounded-full'
					onClick={copy}
				>
					{copied ? (
						<IconCheck className='size-4 text-primary' aria-hidden />
					) : (
						<IconLink className='size-4' aria-hidden />
					)}
					{copied ? 'Copied' : 'Copy link'}
				</Button>
			)}
		</div>
	);
}
