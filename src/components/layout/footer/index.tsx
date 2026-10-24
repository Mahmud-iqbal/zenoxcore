import { IconCheck, IconMail, IconWorld } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import { brand } from '@/content/brand';
import { Logo } from '../logo';
import { companyNav, legalNav, type NavItem, serviceNav } from '../nav';
import { contact, socialLinks } from './content';

const focusRing =
	'focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none';

export function Footer() {
	const year = new Date().getFullYear();

	return (
		<footer className='border-t bg-muted/20'>
			{/* Main area */}
			<div className='container mx-auto px-4 py-12 sm:py-14 lg:py-20'>
				<div className='grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-12 lg:gap-x-10'>
					{/* Brand */}
					<div className='col-span-2 flex flex-col gap-8 lg:col-span-5 lg:border-r lg:pr-10'>
						<div className='flex flex-col gap-4'>
							<Logo />
							<p className='max-w-md text-base leading-relaxed text-muted-foreground'>
								{brand.tagline}
							</p>
						</div>

						<ul className='flex flex-col gap-3'>
							{brand.valueProps.map((prop) => (
								<li
									key={prop}
									className='flex items-start gap-3 text-sm leading-6 text-muted-foreground'
								>
									{/* h-6 matches leading-6 so the icon centers on the first line */}
									<IconCheck
										className='size-4 h-6 shrink-0 text-brand-accent'
										aria-hidden='true'
									/>
									{prop}
								</li>
							))}
						</ul>
					</div>

					{/* Link columns */}
					<FooterNav id='footer-company' title='Company' items={companyNav} />
					<FooterNav id='footer-services' title='Services' items={serviceNav} />

					{/* Contact */}
					<section
						className='col-span-2 flex flex-col gap-4 lg:col-span-3'
						aria-labelledby='footer-contact'
					>
						<FooterHeading id='footer-contact'>{contact.heading}</FooterHeading>

						<div className='flex flex-col gap-3'>
							<a
								href={`mailto:${contact.email}`}
								className={cn(
									'flex items-center gap-3 text-sm leading-6 text-muted-foreground transition-colors hover:text-foreground',
									focusRing,
								)}
							>
								<IconMail className='size-4 shrink-0' aria-hidden='true' />
								{contact.email}
							</a>
							<p className='flex items-start gap-3 text-sm leading-6 text-muted-foreground'>
								<IconWorld className='size-4 h-6 shrink-0' aria-hidden='true' />
								{contact.note}
							</p>
						</div>

						<ul
							className='flex flex-wrap items-center gap-2'
							aria-label='Social media'
						>
							{socialLinks.map((social) => {
								const Icon = social.icon;
								return (
									<li key={social.label}>
										<a
											href={social.href}
											target='_blank'
											rel='noreferrer noopener'
											className={cn(
												'inline-flex size-10 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
												focusRing,
											)}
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

			{/* Bottom bar */}
			<div className='border-t'>
				<div className='container mx-auto flex flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:gap-6'>
					<p className='text-sm text-muted-foreground'>
						© {year} ZenoxCore. All rights reserved.
					</p>
					<nav aria-label='Legal'>
						<ul className='flex flex-wrap items-center gap-x-6 gap-y-1'>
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

function FooterHeading({
	id,
	children,
}: {
	id: string;
	children: React.ReactNode;
}) {
	return (
		<h2 id={id} className='text-sm font-semibold text-foreground'>
			{children}
		</h2>
	);
}

function FooterNav({
	id,
	title,
	items,
}: {
	id: string;
	title: string;
	items: NavItem[];
}) {
	return (
		<nav className='flex flex-col gap-4 lg:col-span-2' aria-labelledby={id}>
			<FooterHeading id={id}>{title}</FooterHeading>
			<ul className='flex flex-col gap-1'>
				{items.map((item) => (
					<li key={item.href}>
						<FooterLink item={item} />
					</li>
				))}
			</ul>
		</nav>
	);
}

function FooterLink({
	item,
	className,
}: {
	item: NavItem & { params?: { slug: string } };
	className?: string;
}) {
	if (item.href === '/services/$slug' && item.params) {
		return (
			<Link
				to='/services/$slug'
				params={item.params}
				preload='intent'
				className={cn(
					// min-h-8 gives a comfortable tap target without extra wrapper padding
					'inline-flex min-h-8 items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
					focusRing,
					className,
				)}
			>
				{item.title}
			</Link>
		);
	}
	return (
		<Link
			to={item.href}
			preload='intent'
			className={cn(
				// min-h-8 gives a comfortable tap target without extra wrapper padding
				'inline-flex min-h-8 items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
				focusRing,
				className,
			)}
		>
			{item.title}
		</Link>
	);
}
