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

type PaginationStepProps = PaginationLinkProps & { iconOnly?: boolean };

/** Compact page list with ellipses so long ranges never render dozens of links. */
export function getPageItems(
	current: number,
	total: number,
): (number | 'ellipsis-left' | 'ellipsis-right')[] {
	if (total <= 7) {
		return Array.from({ length: total }, (_, index) => index + 1);
	}
	if (current <= 4) {
		return [1, 2, 3, 4, 5, 'ellipsis-left', total];
	}
	if (current >= total - 3) {
		return [
			1,
			'ellipsis-left',
			total - 4,
			total - 3,
			total - 2,
			total - 1,
			total,
		];
	}
	return [
		1,
		'ellipsis-left',
		current - 1,
		current,
		current + 1,
		'ellipsis-right',
		total,
	];
}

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
	iconOnly = false,
	size = iconOnly ? 'icon' : 'default',
	...props
}: PaginationStepProps) {
	return (
		<PaginationLink
			aria-label='Go to previous page'
			size={size}
			className={cn(!iconOnly && 'gap-1 pl-2.5', className)}
			{...props}
		>
			<IconChevronLeft className='size-4' aria-hidden />
			{iconOnly ? null : <span>Previous</span>}
		</PaginationLink>
	);
}

function PaginationNext({
	className,
	iconOnly = false,
	size = iconOnly ? 'icon' : 'default',
	...props
}: PaginationStepProps) {
	return (
		<PaginationLink
			aria-label='Go to next page'
			size={size}
			className={cn(!iconOnly && 'gap-1 pr-2.5', className)}
			{...props}
		>
			{iconOnly ? null : <span>Next</span>}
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
export type { PaginationLinkProps, PaginationStepProps };
export {
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
};
