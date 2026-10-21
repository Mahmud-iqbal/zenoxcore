import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/services/')({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className='container mx-auto px-4 py-12'>
			<h1 className='text-4xl font-bold'>Services</h1>
			<p className='mt-4 text-lg text-muted-foreground'>
				Our digital agency services.
			</p>
		</div>
	);
}
