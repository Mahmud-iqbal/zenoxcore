import { IconUpload } from '@tabler/icons-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getCoverUploadSignature } from '@/server/cloudinary';

export function CoverImageUpload({
	value,
	onChange,
	id = 'field-cover-image',
}: {
	value: string;
	onChange: (url: string) => void;
	id?: string;
}) {
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
	const maxBytes = 10 * 1024 * 1024;

	const upload = async (file: File) => {
		setBusy(true);
		setError(null);
		try {
			if (!allowed.includes(file.type) || file.size > maxBytes) {
				throw new Error('Use a JPG, PNG, WebP or GIF image under 10 MB.');
			}
			const signature = await getCoverUploadSignature();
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
			onChange(result.secure_url);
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
					alt='Cover preview'
					className='aspect-[16/9] w-full rounded-lg border border-border object-cover'
				/>
			) : null}
			<label htmlFor={id} className='sr-only'>
				Cover image URL
			</label>
			<Input
				id={id}
				value={value}
				onChange={(event) => onChange(event.target.value)}
				placeholder='https://… or upload below'
			/>
			<label className='inline-flex cursor-pointer items-center gap-2 text-sm text-primary'>
				<IconUpload className='size-4' aria-hidden />
				{busy ? 'Uploading…' : 'Upload image'}
				<input
					type='file'
					accept='image/*'
					className='sr-only'
					disabled={busy}
					onChange={(event) => {
						const file = event.target.files?.[0];
						if (file) void upload(file);
					}}
				/>
			</label>
			{error ? <p className='text-xs text-destructive'>{error}</p> : null}
			<Button
				type='button'
				variant='ghost'
				size='sm'
				onClick={() => onChange('')}
			>
				Remove image
			</Button>
		</div>
	);
}
