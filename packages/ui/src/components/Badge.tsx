import React, { forwardRef } from 'react';
import { cn } from '../utils/cn';
import type { BaseComponentProps, ColorVariant, Size } from '../types';

interface BadgeProps extends BaseComponentProps {
  variant?: ColorVariant;
  size?: Size;
  dot?: boolean;
  dotColor?: ColorVariant;
}

const variantStyles: Record<ColorVariant, string> = {
  primary: 'bg-[var(--color-primary-100)] text-[var(--color-primary-800)] dark:bg-[var(--color-primary-900)] dark:text-[var(--color-primary-100)]',
  secondary: 'bg-[var(--color-secondary-100)] text-[var(--color-secondary-800)] dark:bg-[var(--color-secondary-700)] dark:text-[var(--color-secondary-200)]',
  success: 'bg-[var(--color-success-100)] text-[var(--color-success-800)] dark:bg-[var(--color-success-900)] dark:text-[var(--color-success-100)]',
  warning: 'bg-[var(--color-warning-100)] text-[var(--color-warning-800)] dark:bg-[var(--color-warning-900)] dark:text-[var(--color-warning-100)]',
  error: 'bg-[var(--color-error-100)] text-[var(--color-error-800)] dark:bg-[var(--color-error-900)] dark:text-[var(--color-error-100)]',
  info: 'bg-[var(--color-info-100)] text-[var(--color-info-800)] dark:bg-[var(--color-info-900)] dark:text-[var(--color-info-100)]',
  ghost: 'bg-transparent text-[var(--color-text-secondary)]',
  outline: 'bg-transparent border border-[var(--color-border-primary)] text-[var(--color-text-primary)]',
};

const sizeStyles: Record<Size, string> = {
  xs: 'px-1.5 py-0.5 text-xs',
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
  lg: 'px-3 py-1 text-base',
  xl: 'px-4 py-1.5 text-lg',
};

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      dot = false,
      dotColor,
      className,
      children,
      testId,
      ...props
    },
    ref
  ) => {
    return (
      <span
        ref={ref}
        data-testid={testId}
        className={cn(
          'inline-flex items-center font-medium rounded-full',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {dot && (
          <span
            className={cn(
              'w-1.5 h-1.5 rounded-full mr-1.5 flex-shrink-0',
              variantStyles[dotColor || variant].replace('bg-', '').replace('text-', 'bg-')
            )}
            aria-hidden="true"
          />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

export { Badge };
export type { BadgeProps };