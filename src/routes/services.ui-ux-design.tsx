import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/services/ui-ux-design')({
	component: ServiceDetail,
});

function ServiceDetail() {
	return (
		<div className='container mx-auto px-4 py-12'>
			<h1 className='text-4xl font-bold'>UI/UX Design</h1>
			<p className='mt-4 text-lg text-muted-foreground'>
				Research, prototyping and interface design.
			</p>
		</div>
	);
}
