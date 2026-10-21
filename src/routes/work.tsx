import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/work')({ component: Work });

function Work() {
	return (
		<div className='container mx-auto px-4 py-12'>
			<h1 className='text-4xl font-bold'>Our Work</h1>
			<p className='mt-4 text-lg text-muted-foreground'>
				Portfolio of our projects.
			</p>
		</div>
	);
}
