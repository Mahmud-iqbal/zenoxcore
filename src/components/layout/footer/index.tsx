import {
	IconArrowUpRight,
	IconBrandGithub,
	IconBrandInstagram,
	IconBrandLinkedin,
	IconBrandX,
	IconMail,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { Logo } from '@/components/layout/logo';
import { buttonVariants } from '@/components/ui/button';
import { site } from '@/lib/site';
import type { FileRouteTypes } from '@/routeTree.gen';

type FooterLink = { label: string; href: FileRouteTypes['to'] };

const SOCIALS = [
	{ label: 'LinkedIn', href: site.socials.linkedin, icon: IconBrandLinkedin },
	{ label: 'X', href: site.socials.x, icon: IconBrandX },
	{ label: 'GitHub', href: site.socials.github, icon: IconBrandGithub },
	{
		label: 'Instagram',
		href: site.socials.instagram,
		icon: IconBrandInstagram,
	},
];

const SERVICE_LINKS = [
	{ label: 'Web development', slug: 'web-development' },
	{ label: 'Software & SaaS', slug: 'custom-software-saas' },
	{ label: 'AI & automation', slug: 'ai-services' },
	{ label: 'Marketing & SEO', slug: 'digital-marketing' },
] as const;

const COMPANY_LINKS: FooterLink[] = [
	{ label: 'About Us', href: '/about' },
	{ label: 'Work', href: '/work' },
	{ label: 'Contact Us', href: '/contact' },
	{ label: 'FAQ', href: '/faq' },
];

export function Footer() {
	return (
		<footer className='border-t border-border bg-background'>
			<div className='container mx-auto px-4 py-16 lg:py-20'>
				<div className='grid gap-12 lg:grid-cols-[1.6fr_2fr_1.2fr]'>
					{/* Brand */}
					<div>
						<Logo />

						<p className='mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground'>
							{site.slogan}. Strategy, design and engineering for brands serious
							about their digital presence.
						</p>
						<div className='mt-6 flex gap-3'>
							{SOCIALS.map(({ label, href, icon: Icon }) => (
								<a
									key={label}
									href={href}
									target='_blank'
									rel='noreferrer'
									aria-label={label}
									className='flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary'
								>
									<Icon className='size-4' stroke={1.75} aria-hidden />
								</a>
							))}
						</div>
					</div>

					{/* Services + Company stay side by side on every screen size */}
					<div className='grid grid-cols-2 gap-8'>
						{/* Services */}
						<div>
							<h3 className='text-xs font-semibold uppercase tracking-[0.16em] text-foreground'>
								Services
							</h3>
							<ul className='mt-5 space-y-3'>
								{SERVICE_LINKS.map((link) => (
									<li key={link.label}>
										<Link
											to='/services/$slug'
											params={{ slug: link.slug }}
											className='text-sm text-muted-foreground transition-colors hover:text-primary'
										>
											{link.label}
										</Link>
									</li>
								))}
							</ul>
						</div>

						{/* Company */}
						<div>
							<h3 className='text-xs font-semibold uppercase tracking-[0.16em] text-foreground'>
								Company
							</h3>
							<ul className='mt-5 space-y-3'>
								{COMPANY_LINKS.map((link) => (
									<li key={link.label}>
										<Link
											to={link.href}
											className='text-sm text-muted-foreground transition-colors hover:text-primary'
										>
											{link.label}
										</Link>
									</li>
								))}
							</ul>
						</div>
					</div>

					{/* Contact */}
					<div>
						<h3 className='text-xs font-semibold uppercase tracking-[0.16em] text-foreground'>
							Get in touch
						</h3>
						<p className='mt-5 text-sm leading-relaxed text-muted-foreground'>
							Have a project in mind? We'd love to hear about it.
						</p>
						<a
							href={`mailto:${site.email}`}
							className='mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline'
						>
							<IconMail className='size-4' stroke={1.75} />
							{site.email}
						</a>
						<a
							href={`mailto:${site.email}`}
							className={`${buttonVariants({ variant: 'outline', size: 'sm' })} mt-6`}
						>
							Start a project <IconArrowUpRight className='size-3.5' />
						</a>
					</div>
				</div>

				<div className='mt-14 flex flex-col items-center gap-3 border-t border-border pt-6 text-center text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:text-left'>
					<span className='order-2 sm:order-1'>
						© {new Date().getFullYear()} {site.name}. All rights reserved.
					</span>
					<nav
						aria-label='Legal'
						className='order-1 flex items-center gap-6 sm:order-2'
					>
						<Link to='/terms' className='transition-colors hover:text-primary'>
							Terms
						</Link>
						<Link
							to='/privacy'
							className='transition-colors hover:text-primary'
						>
							Privacy
						</Link>
					</nav>
				</div>
			</div>
		</footer>
	);
}
