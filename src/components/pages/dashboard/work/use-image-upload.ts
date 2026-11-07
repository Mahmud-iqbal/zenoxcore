// Shared upload state for the work project editor image control.
// The file is sent to a server function; Cloudinary credentials never enter
// the browser bundle.
import { useState } from 'react';
import type { UploadedWorkImage } from '@/lib/work';
import { uploadWorkImageFn } from '@/server/work/functions';

export function useImageUpload() {
	const [uploading, setUploading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	async function upload(file: File): Promise<UploadedWorkImage | null> {
		if (uploading) return null;
		setUploading(true);
		setError(null);
		try {
			const body = new FormData();
			body.set('file', file);
			return await uploadWorkImageFn({ data: body });
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Image upload failed.');
			return null;
		} finally {
			setUploading(false);
		}
	}

	return { upload, uploading, error };
}
