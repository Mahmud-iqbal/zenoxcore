// src/server/work/functions.ts
// Server-function boundary for the portfolio. Public reads power the Work
// page; every admin handler re-checks the session because server functions
// are public RPC endpoints regardless of the dashboard route guard.
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import type { UploadedWorkImage, WorkProject } from '@/lib/work';
import { workProjectInputSchema, workProjectUpdateSchema } from '@/lib/work';
import { requireAdmin } from '@/server/auth';
import {
	destroyBlogImage,
	readImageFile,
	uploadWorkImage,
	workImagePublicIdFromUrl,
} from '@/server/cloudinary';
import { clampId, runSafe } from '@/server/fn-utils';
import {
	createWorkProject,
	deleteWorkProject,
	getWorkProjectById,
	listWorkProjects,
	updateWorkProject,
} from '@/server/work/db';

export const listPublicWorkProjectsFn = createServerFn({
	method: 'GET',
}).handler(async (): Promise<WorkProject[]> => {
	return runSafe(() => listWorkProjects());
});

export const getPublicWorkProjectFn = createServerFn({ method: 'GET' })
	.validator(z.object({ id: z.number().int().positive() }))
	.handler(async ({ data }): Promise<WorkProject | null> => {
		return runSafe(() => getWorkProjectById(clampId(data.id)));
	});

export const listWorkProjectsFn = createServerFn({ method: 'GET' }).handler(
	async (): Promise<WorkProject[]> => {
		await requireAdmin();
		return runSafe(() => listWorkProjects());
	},
);

export const getWorkProjectFn = createServerFn({ method: 'GET' })
	.validator(z.object({ id: z.number().int().positive() }))
	.handler(async ({ data }): Promise<WorkProject | null> => {
		await requireAdmin();
		return runSafe(() => getWorkProjectById(clampId(data.id)));
	});

export const createWorkProjectFn = createServerFn({ method: 'POST' })
	.validator(workProjectInputSchema)
	.handler(async ({ data }): Promise<WorkProject> => {
		await requireAdmin();
		const parsed = workProjectInputSchema.parse(data);
		const result = await runSafe(() => createWorkProject(parsed));
		if (result.reason === 'service-not-found') {
			throw new Error('Select an existing service for this project.');
		}
		if (!result.project) throw new Error('Could not create project');
		return result.project;
	});

export const updateWorkProjectFn = createServerFn({ method: 'POST' })
	.validator(workProjectUpdateSchema)
	.handler(async ({ data }): Promise<WorkProject> => {
		await requireAdmin();
		const { id, ...fields } = workProjectUpdateSchema.parse(data);
		const result = await runSafe(() => updateWorkProject(clampId(id), fields));
		if (result.reason === 'service-not-found') {
			throw new Error('Select an existing service for this project.');
		}
		if (!result.project) throw new Error('Project not found');
		return result.project;
	});

export const uploadWorkImageFn = createServerFn({ method: 'POST' })
	.validator((data: FormData) => {
		if (!(data instanceof FormData)) {
			throw new Error('Expected a file upload.');
		}
		readImageFile(data);
		return data;
	})
	.handler(async ({ data }): Promise<UploadedWorkImage> => {
		await requireAdmin();
		const file = readImageFile(data);
		return runSafe(() => uploadWorkImage(file));
	});

export const deleteWorkProjectFn = createServerFn({ method: 'POST' })
	.validator(z.object({ id: z.number().int().positive() }))
	.handler(async ({ data }): Promise<{ deleted: boolean }> => {
		await requireAdmin();
		const id = clampId(data.id);
		return runSafe(async () => {
			const project = await getWorkProjectById(id);
			const deleted = await deleteWorkProject(id);
			if (deleted && project?.image) {
				const publicId = workImagePublicIdFromUrl(project.image);
				if (publicId) {
					try {
						await destroyBlogImage(publicId);
					} catch (error) {
						console.error('[work] Cloudinary image cleanup failed:', error);
					}
				}
			}
			return { deleted };
		});
	});
