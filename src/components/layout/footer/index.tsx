import { IconCheck, IconMail, IconWorld } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import { buttonVariants } from '@/components/ui/button';
import { brand } from '@/content/brand';
import { Logo } from '../logo';
import { companyNav, legalNav, type NavItem, serviceNav } from '../nav';
import { contact, socialLinks } from './content';

export function Footer() {
	const year = new Date().getFullYear();

	return (
		<footer className='border-t bg-muted/20'>
			<div className='container mx-auto px-4 py-12 lg:py-16'>
				<div className='grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-12 lg:gap-x-8'>
					<div className='col-span-2 flex flex-col gap-6 lg:col-span-5 lg:border-r lg:pr-12'>
						<div className='flex flex-col gap-4'>
							<Logo />
							<p className='max-w-md text-base text-muted-foreground'>
								{brand.tagline}
							</p>
						</div>

						<ul className='flex flex-col gap-2.5'>
							{brand.valueProps.map((prop) => (
								<li
									key={prop}
									className='flex items-start gap-2.5 text-sm text-muted-foreground'
								>
									<IconCheck
										className='mt-0.5 size-4 shrink-0 text-brand-accent'
										aria-hidden='true'
									/>
									{prop}
								</li>
							))}
						</ul>

						<div className='mt-auto'>
							<Link
								to={brand.cta.href}
								preload='intent'
								className={cn(buttonVariants(), 'w-fit')}
							>
								{brand.cta.label}
							</Link>
						</div>
					</div>

					<nav
						className='flex flex-col gap-3 lg:col-span-2'
						aria-labelledby='footer-company'
					>
						<h2
							id='footer-company'
							className='text-sm font-semibold text-foreground'
						>
							Company
						</h2>
						<ul className='flex flex-col'>
							{companyNav.map((item) => (
								<li
									className='py-1.5 hover:tracking-widest duration-300'
									key={item.href}
								>
									<FooterLink item={item} />
								</li>
							))}
						</ul>
					</nav>

					<nav
						className='flex flex-col gap-3 lg:col-span-2'
						aria-labelledby='footer-services'
					>
						<h2
							id='footer-services'
							className='text-sm font-semibold text-foreground'
						>
							Services
						</h2>
						<ul className='flex flex-col'>
							{serviceNav.map((item) => (
								<li
									className='py-1.5 hover:tracking-widest duration-300'
									key={item.href}
								>
									<FooterLink item={item} />
								</li>
							))}
						</ul>
					</nav>

					<section
						className='col-span-2 flex flex-col gap-4 lg:col-span-3'
						aria-labelledby='footer-contact'
					>
						<h2
							id='footer-contact'
							className='text-sm font-semibold text-foreground'
						>
							{contact.heading}
						</h2>
						<a
							href={`mailto:${contact.email}`}
							className='flex items-center gap-2 py-1 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'
						>
							<IconMail className='size-4 shrink-0' aria-hidden='true' />
							{contact.email}
						</a>
						<p className='flex items-start gap-2 text-sm text-muted-foreground'>
							<IconWorld
								className='mt-0.5 size-4 shrink-0'
								aria-hidden='true'
							/>
							{contact.note}
						</p>
						<ul className='flex items-center gap-2' aria-label='Social media'>
							{socialLinks.map((social) => {
								const Icon = social.icon;
								return (
									<li key={social.label}>
										<a
											href={social.href}
											target='_blank'
											rel='noreferrer noopener'
											className='inline-flex size-9 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'
										>
											<Icon className='size-4' aria-hidden='true' />
											<span className='sr-only'>
												{social.label} (opens in a new tab)
											</span>
										</a>
									</li>
								);
							})}
						</ul>
					</section>
				</div>
			</div>

			<div className='border-t'>
				<div className='container mx-auto flex flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between'>
					<p className='text-sm text-muted-foreground'>
						© {year} ZenoxCore. All rights reserved.
					</p>
					<nav aria-label='Legal'>
						<ul className='flex flex-wrap items-center gap-x-6'>
							{legalNav.map((item) => (
								<li key={item.href}>
									<FooterLink item={item} />
								</li>
							))}
						</ul>
					</nav>
				</div>
			</div>
		</footer>
	);
}

function FooterLink({
	item,
	className,
}: {
	item: NavItem;
	className?: string;
}) {
	return (
		<Link
			to={item.href}
			preload='intent'
			className={cn(
				'py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
				className,
			)}
		>
			{item.title}
		</Link>
	);
}
