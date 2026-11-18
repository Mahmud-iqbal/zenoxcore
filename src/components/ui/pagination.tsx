import { IconChevronLeft, IconChevronRight, IconDots } from '@tabler/icons-react';
import { cn } from 'cn';
import type { ComponentProps } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';

function Pagination({ className, ...props }: ComponentProps<'nav'>) {
	return (
		<nav
			role='navigation'
			aria-label='pagination'
			className={cn('mx-auto flex w-full justify-center', className)}
			{...props}
		/>
	);
}

function PaginationContent({
	className,
	...props
}: ComponentProps<'ul'>) {
	return (
		<ul
			className={cn('flex flex-row flex-wrap items-center gap-1', className)}
			{...props}
		/>
	);
}

function PaginationItem({ className, ...props }: ComponentProps<'li'>) {
	return <li className={cn('', className)} {...props} />;
}

type PaginationLinkProps = {
	isActive?: boolean;
	disabled?: boolean;
	size?: ComponentProps<typeof Button>['size'];
} & ComponentProps<'a'>;

function PaginationLink({
	className,
	isActive,
	disabled = false,
	size = 'icon',
	...props
}: PaginationLinkProps) {
	if (disabled) {
		return (
			<span
				aria-disabled='true'
				className={cn(
					buttonVariants({ variant: 'ghost', size }),
					'pointer-events-none opacity-50',
					className,
				)}
			/>
		);
	}

	return (
		<a
			aria-current={isActive ? 'page' : undefined}
			className={cn(
				buttonVariants({ variant: isActive ? 'outline' : 'ghost', size }),
				className,
			)}
			{...props}
		/>
	);
}

function PaginationPrevious({
	className,
	size = 'default',
	...props
}: PaginationLinkProps) {
	return (
		<PaginationLink
			aria-label='Go to previous page'
			size={size}
			className={cn('gap-1 pl-2.5', className)}
			{...props}
		>
			<IconChevronLeft className='size-4' aria-hidden />
			<span>Previous</span>
		</PaginationLink>
	);
}

function PaginationNext({
	className,
	size = 'default',
	...props
}: PaginationLinkProps) {
	return (
		<PaginationLink
			aria-label='Go to next page'
			size={size}
			className={cn('gap-1 pr-2.5', className)}
			{...props}
		>
			<span>Next</span>
			<IconChevronRight className='size-4' aria-hidden />
		</PaginationLink>
	);
}

function PaginationEllipsis({ className, ...props }: ComponentProps<'span'>) {
	return (
		<span
			aria-hidden
			className={cn('flex size-9 items-center justify-center', className)}
			{...props}
		>
			<IconDots className='size-4' aria-hidden />
			<span className='sr-only'>More pages</span>
		</span>
	);
}

// Re-exported so callers can build their own links while keeping the shadcn
// structure (nav > ul > li). `onClick` is used for client-side navigation.
export type { PaginationLinkProps };
export {
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
};
