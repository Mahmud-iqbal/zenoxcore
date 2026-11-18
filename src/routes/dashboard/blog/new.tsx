import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { PostForm } from '@/components/pages/dashboard/blog/post-form';
import { emptyPostValues } from '@/components/pages/dashboard/blog/schemas';
import { createPost } from '@/server/admin/posts';

export const Route = createFileRoute('/dashboard/blog/new')({
	component: NewPostPage,
});

function NewPostPage() {
	const navigate = useNavigate();

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-6xl'>
				<h1 className='mb-6 font-heading text-2xl font-semibold'>New post</h1>
				<PostForm
					defaultValues={emptyPostValues}
					submitLabel='Create post'
					onSubmit={async (values) => {
						await createPost({ data: values });
						await navigate({ to: '/dashboard/blog' });
					}}
				/>
			</div>
		</main>
	);
}
