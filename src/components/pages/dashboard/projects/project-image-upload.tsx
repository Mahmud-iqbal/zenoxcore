import { IconPhoto, IconTrash, IconUpload } from '@tabler/icons-react';
import { useState } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getProjectUploadSignature } from '@/server/cloudinary';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_BYTES = 10 * 1024 * 1024;

async function upload(file: File): Promise<string> {
	if (!ALLOWED.includes(file.type) || file.size > MAX_BYTES) {
		throw new Error('Use a JPG, PNG, WebP or GIF image under 10 MB.');
	}
	const signature = await getProjectUploadSignature();
	const form = new FormData();
	form.append('file', file);
	for (const [key, value] of Object.entries(signature.fields)) {
		form.append(key, String(value));
	}
	form.append('api_key', signature.apiKey);
	form.append('signature', signature.signature);

	const response = await fetch(signature.uploadUrl, {
		method: 'POST',
		body: form,
	});
	const result = (await response.json()) as {
		secure_url?: string;
		error?: { message?: string };
	};
	if (!response.ok || !result.secure_url) {
		throw new Error(result.error?.message ?? 'Upload failed');
	}
	return result.secure_url;
}

export function ProjectImageUpload({
	value,
	onChange,
	id = 'field-image',
	label = 'Cover image',
}: {
	value: string;
	onChange: (url: string) => void;
	id?: string;
	label?: string;
}) {
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handle = async (file: File) => {
		setBusy(true);
		setError(null);
		try {
			onChange(await upload(file));
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : 'Upload failed');
		} finally {
			setBusy(false);
		}
	};

	return (
		<div className='space-y-2'>
			{value ? (
				<img
					src={value}
					alt='Project cover preview'
					className='aspect-[4/3] w-full rounded-lg border border-border object-cover'
				/>
			) : (
				<div className='flex aspect-[4/3] w-full items-center justify-center rounded-lg border border-dashed border-border bg-muted/30 text-muted-foreground'>
					<IconPhoto className='size-8' aria-hidden />
				</div>
			)}
			<Input
				id={id}
				value={value}
				onChange={(event) => onChange(event.target.value)}
				placeholder='https://… or upload below'
				aria-label={`${label} URL`}
			/>
			<div className='flex flex-wrap items-center gap-2'>
				<label
					className={`${buttonVariants({ variant: 'outline', size: 'sm' })} cursor-pointer`}
				>
					<IconUpload className='size-4' aria-hidden />
					{busy ? 'Uploading…' : 'Upload image'}
					<input
						type='file'
						accept='image/*'
						className='sr-only'
						disabled={busy}
						onChange={(event) => {
							const file = event.target.files?.[0];
							if (file) void handle(file);
						}}
					/>
				</label>
				{value ? (
					<Button
						type='button'
						variant='ghost'
						size='sm'
						onClick={() => onChange('')}
					>
						Remove
					</Button>
				) : null}
			</div>
			{error ? <p className='text-xs text-destructive'>{error}</p> : null}
		</div>
	);
}

export function ProjectGalleryUpload({
	values,
	onChange,
}: {
	values: string[];
	onChange: (urls: string[]) => void;
}) {
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleFiles = async (files: File[]) => {
		setBusy(true);
		setError(null);
		try {
			const uploaded = await Promise.all(files.map(upload));
			onChange([...values, ...uploaded]);
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : 'Upload failed');
		} finally {
			setBusy(false);
		}
	};

	return (
		<div className='space-y-3'>
			{values.length ? (
				<div className='grid grid-cols-2 gap-2 sm:grid-cols-3'>
					{values.map((url, index) => (
						<div key={url} className='relative'>
							<img
								src={url}
								alt={`Project gallery ${index + 1}`}
								className='aspect-[4/3] w-full rounded-lg border border-border object-cover'
							/>
							<Button
								type='button'
								variant='destructive'
								size='icon'
								className='absolute top-1 right-1 size-7'
								onClick={() => onChange(values.filter((_, i) => i !== index))}
								aria-label={`Remove gallery image ${index + 1}`}
							>
								<IconTrash className='size-3.5' aria-hidden />
							</Button>
						</div>
					))}
				</div>
			) : (
				<p className='text-sm text-muted-foreground'>No gallery images yet.</p>
			)}
			<label
				className={`${buttonVariants({ variant: 'outline', size: 'sm' })} cursor-pointer`}
			>
				<IconUpload className='size-4' aria-hidden />
				{busy ? 'Uploading…' : 'Add gallery image'}
				<input
					type='file'
					accept='image/*'
					multiple
					className='sr-only'
					disabled={busy}
					onChange={(event) => {
						const files = Array.from(event.target.files ?? []);
						if (files.length) void handleFiles(files);
					}}
				/>
			</label>
			{error ? <p className='text-xs text-destructive'>{error}</p> : null}
		</div>
	);
}
