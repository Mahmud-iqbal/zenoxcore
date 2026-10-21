import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/services/ui-ux-design')({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className='container mx-auto px-4 py-12'>
			<h1 className='text-4xl font-bold'>UI/UX Design</h1>
			<p className='mt-4 text-lg text-muted-foreground'>
				Research, wireframes and interfaces that make complex products feel
				obvious to use.
			</p>
		</div>
	);
}
