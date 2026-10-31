import { createFileRoute } from '@tanstack/react-router';
import WorkPage from '@/components/pages/work/page';

export const Route = createFileRoute('/work')({
	head: () => ({ meta: [{ title: 'Our work' }] }),
	component: WorkPage,
});
