import { createFileRoute, notFound } from '@tanstack/react-router';
import { WorkDetail, WorkNotFound } from '@/components/pages/work/detail';
import {
	breadcrumbSchema,
	creativeWorkSchema,
	jsonLd,
	SITE_NAME,
	seo,
} from '@/lib/seo';
import type { WorkProject } from '@/lib/work';
import { listPublicServiceCategoriesFn } from '@/server/services/functions';
import {
	getPublicWorkProjectFn,
	listPublicWorkProjectsFn,
} from '@/server/work/functions';

function clampDescription(value: string): string {
	const description = value.trim();
	if (!description) return '';
	return description.length > 160
		? `${description.slice(0, 157).trimEnd()}…`
		: description;
}

function relatedProjects(project: WorkProject, all: WorkProject[]) {
	const others = all.filter((item) => item.id !== project.id);
	const sameCategory = others.filter(
		(item) => item.category === project.category,
	);
	const rest = others.filter((item) => item.category !== project.category);
	return [...sameCategory, ...rest].slice(0, 3);
}

export const Route = createFileRoute('/__public/work/$id')({
	loader: async ({ params }) => {
		const id = Number.parseInt(params.id, 10);
		if (!Number.isInteger(id) || id < 1) throw notFound();

		const [project, projects, services] = await Promise.all([
			getPublicWorkProjectFn({ data: { id } }),
			listPublicWorkProjectsFn(),
			listPublicServiceCategoriesFn(),
		]);
		if (!project) throw notFound();

		const service =
			services.find((category) => category.slug === project.serviceSlug) ??
			null;
		return { project, related: relatedProjects(project, projects), service };
	},
	head: ({ loaderData, params }) => {
		if (!loaderData) {
			return seo({
				title: `Project not found | ${SITE_NAME}`,
				description:
					'That project does not exist or has moved. Browse the ZenoxCore work instead.',
				path: `/work/${params.id}`,
				noindex: true,
			});
		}

		const { project } = loaderData;
		const description =
			clampDescription(project.summary) ||
			`${project.title}, a ${project.category} project by ZenoxCore.`;
		const page = seo({
			title: `${project.title} | ${SITE_NAME}`,
			description,
			path: `/work/${project.id}`,
			type: 'article',
			image: project.image ?? undefined,
			imageAlt: project.image ? `${project.title} screenshot` : undefined,
		});

		return {
			...page,
			scripts: [
				jsonLd(
					creativeWorkSchema({
						id: project.id,
						title: project.title,
						description,
						image: project.image,
						category: project.category,
						datePublished: project.createdAt,
						dateModified: project.updatedAt,
					}),
				),
				jsonLd(
					breadcrumbSchema([
						{ name: 'Home', path: '/' },
						{ name: 'Our work', path: '/work' },
						{ name: project.title, path: `/work/${project.id}` },
					]),
				),
			],
		};
	},
	component: WorkDetailRoute,
	notFoundComponent: WorkNotFound,
});

function WorkDetailRoute() {
	const { project, related, service } = Route.useLoaderData();
	return <WorkDetail project={project} related={related} service={service} />;
}
