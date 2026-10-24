import { createFileRoute } from '@tanstack/react-router';
import { Hero } from '@/components/pages/home/hero';
import {
	CallToAction,
	Engagement,
	Faq,
	FeaturedWork,
	Newsletter,
	Principles,
	Process,
	ServiceMarquee,
	Services,
	Stats,
	TechStack,
	Testimonials,
} from '@/components/pages/home/sections';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
	return (
		<>
			<Hero />
			<ServiceMarquee />
			<Stats />
			<Services />
			<FeaturedWork />
			<Process />
			<Principles />
			<Engagement />
			<TechStack />
			<Testimonials />
			<Faq />
			<CallToAction />
			<Newsletter />
		</>
	);
}
