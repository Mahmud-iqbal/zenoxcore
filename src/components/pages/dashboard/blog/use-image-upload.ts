// Shared upload state for the blog editor's cover and inline image controls.
// The file is sent to a server function; the Cloudinary API secret never
// enters the browser bundle.
import { useState } from 'react';
import type { UploadedBlogImage } from '@/lib/blog';
import { uploadBlogImageFn } from '@/server/blog/functions';

export function useImageUpload() {
	const [uploading, setUploading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	async function upload(file: File): Promise<UploadedBlogImage | null> {
		if (uploading) return null;
		setUploading(true);
		setError(null);
		try {
			const body = new FormData();
			body.set('file', file);
			return await uploadBlogImageFn({ data: body });
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Image upload failed.');
			return null;
		} finally {
			setUploading(false);
		}
	}

	return { upload, uploading, error };
}
