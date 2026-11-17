import { createFileRoute } from '@tanstack/react-router';
import { FaqPage } from '@/components/pages/faq/faq-page';
import { faqCategories } from '@/data/faq';
import { breadcrumbSchema, faqPageSchema, pageSeo } from '@/lib/seo';

export const Route = createFileRoute('/_public/faq')({
	component: Faq,
	head: () =>
		pageSeo({
			title: 'FAQ — ZenoxCore',
			description:
				'Answers to common questions about working with ZenoxCore: pricing, process, timelines, ownership and support.',
			path: '/faq',
			schema: [
				breadcrumbSchema([
					{ name: 'Home', path: '/' },
					{ name: 'FAQ', path: '/faq' },
				]),
				faqPageSchema(faqCategories.flatMap((category) => category.questions)),
			],
		}),
});

function Faq() {
	return <FaqPage />;
}
