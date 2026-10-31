import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/blog')({ component: Blog });

function Blog() {
	return (
		<div className='container mx-auto px-4 py-12'>
			<h1 className='text-4xl font-bold'>Blog</h1>
			<p className='mt-4 text-lg text-muted-foreground'>
				Insights and updates.
			</p>
		</div>
	);
}
