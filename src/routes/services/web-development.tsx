import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/services/web-development')({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className='container mx-auto px-4 py-12'>
			<h1 className='text-4xl font-bold'>Web Development</h1>
			<p className='mt-4 text-lg text-muted-foreground'>
				Fast, accessible websites and web apps built to convert and to last.
			</p>
		</div>
	);
}
