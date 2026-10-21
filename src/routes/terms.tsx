import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/terms')({ component: Terms });

function Terms() {
	return (
		<div className='container mx-auto px-4 py-12'>
			<h1 className='text-4xl font-bold'>Terms of Service</h1>
			<p className='mt-4 text-lg text-muted-foreground'>
				The terms that govern use of our services.
			</p>
		</div>
	);
}
