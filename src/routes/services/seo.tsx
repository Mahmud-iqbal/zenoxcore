import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/services/seo')({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className='container mx-auto px-4 py-12'>
			<h1 className='text-4xl font-bold'>SEO</h1>
			<p className='mt-4 text-lg text-muted-foreground'>
				Technical audits, content strategy and honest reporting that turn search
				traffic into customers.
			</p>
		</div>
	);
}
