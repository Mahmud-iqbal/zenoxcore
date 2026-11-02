import { createFileRoute } from '@tanstack/react-router';
import { Engagement } from '@/components/pages/home/engagement';
import { Faq } from '@/components/pages/home/faq';
import { FeaturedWork } from '@/components/pages/home/featured-work';
import { Hero } from '@/components/pages/home/hero';
import Newsletter from '@/components/pages/home/newsletter';
import { Principles } from '@/components/pages/home/principles';
import { Process } from '@/components/pages/home/process';
import ServiceMarquee from '@/components/pages/home/service-marquee';
import Services from '@/components/pages/home/services';
import Stats from '@/components/pages/home/stats';
import { TechStack } from '@/components/pages/home/tech-stack';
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
