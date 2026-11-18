import { createFileRoute } from '@tanstack/react-router';
import {
	POST_CATEGORY_LABELS,
	POST_CATEGORY_VALUES,
} from '@/components/pages/blog/types';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getAdminPosts } from '@/server/admin/posts';

export const Route = createFileRoute('/dashboard/blog/categories')({
	loader: () => getAdminPosts(),
	component: CategoriesPage,
});

function CategoriesPage() {
	const posts = Route.useLoaderData();

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-5xl'>
				<h1 className='font-heading text-2xl font-semibold'>Categories</h1>
				<p className='mt-1 text-sm text-muted-foreground'>
					Categories are fixed topics. Assign one to each article in the editor.
				</p>
				<div className='mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
					{POST_CATEGORY_VALUES.map((category) => (
						<Card key={category}>
							<CardHeader className='flex-row items-center justify-between'>
								<CardTitle className='text-base'>
									{POST_CATEGORY_LABELS[category]}
								</CardTitle>
								<Badge variant='outline'>
									{posts.filter((post) => post.category === category).length}
								</Badge>
							</CardHeader>
							<CardContent className='text-sm text-muted-foreground'>
								Slug: <code>{category}</code>
							</CardContent>
						</Card>
					))}
				</div>
			</div>
		</main>
	);
}
