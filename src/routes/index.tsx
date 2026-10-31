import { createFileRoute } from '@tanstack/react-router';
import { Hero } from '@/components/pages/home/hero';
import Newsletter from '@/components/pages/home/newsletter';
import {
	Engagement,
	Faq,
	FeaturedWork,
	Principles,
	Process,
	TechStack,
} from '@/components/pages/home/sections';
import ServiceMarquee from '@/components/pages/home/service-marquee';
import Services from '@/components/pages/home/services';
import Stats from '@/components/pages/home/stats';
import Testimonials from '@/components/pages/home/testimonials';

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
			<Newsletter />
		</>
	);
}
