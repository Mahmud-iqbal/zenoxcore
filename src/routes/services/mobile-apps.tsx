import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/services/mobile-apps')({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className='container mx-auto px-4 py-12'>
			<h1 className='text-4xl font-bold'>Mobile Apps</h1>
			<p className='mt-4 text-lg text-muted-foreground'>
				Native and cross-platform apps that feel at home on every device.
			</p>
		</div>
	);
}
