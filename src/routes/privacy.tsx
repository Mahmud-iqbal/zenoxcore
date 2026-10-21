import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/privacy')({ component: Privacy });

function Privacy() {
	return (
		<div className='container mx-auto px-4 py-12'>
			<h1 className='text-4xl font-bold'>Privacy Policy</h1>
			<p className='mt-4 text-lg text-muted-foreground'>
				How ZenoxCore collects and uses your data.
			</p>
		</div>
	);
}
