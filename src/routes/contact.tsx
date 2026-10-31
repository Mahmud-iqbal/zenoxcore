import { createFileRoute } from '@tanstack/react-router';
import { ContactPage } from '@/components/pages/contact/page';

export const Route = createFileRoute('/contact')({
	head: () => ({
		meta: [
			{ title: 'Contact us' },
			{
				name: 'description',
				content:
					'Tell ZenoxCore about your project and we will reply with a clear next step.',
			},
		],
	}),
	component: ContactPage,
});
