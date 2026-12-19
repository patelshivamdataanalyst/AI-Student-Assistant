import React, { forwardRef } from 'react';
import { cn } from '../utils/cn';
import type { BaseComponentProps } from '../types';

interface CardProps extends BaseComponentProps, React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'outlined' | 'elevated' | 'filled';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
}

const variantStyles = {
  default: 'bg-[var(--color-bg-primary)] border border-[var(--color-border-primary)]',
  outlined: 'bg-transparent border-2 border-[var(--color-border-primary)]',
  elevated: 'bg-[var(--color-bg-primary)] shadow-lg border-none',
  filled: 'bg-[var(--color-bg-secondary)] border-none',
};

const paddingStyles = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

interface CardRef {
  (node: HTMLDivElement | null): void;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'default',
      padding = 'md',
      hoverable = false,
      onClick,
      className,
      children,
      testId,
      ...props
    },
    ref
  ) => {
    const isButton = Boolean(onClick);

    return (
      <div
        ref={ref}
        onClick={onClick}
        data-testid={testId}
        className={cn(
          'rounded-xl transition-all duration-200',
          variantStyles[variant],
          paddingStyles[padding],
          hoverable && 'hover:shadow-lg hover:-translate-y-0.5 cursor-pointer',
          onClick && 'focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2',
          className
        )}
        role={isButton ? 'button' : undefined}
        tabIndex={isButton ? 0 : undefined}
        onKeyDown={isButton
          ? (e: React.KeyboardEvent) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (onClick) {
                  // Call onClick without arguments since it's triggered by keyboard
                  (onClick as () => void)();
                }
              }
            }
          : undefined}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

/** Card Header */
const CardHeader = forwardRef<HTMLDivElement, BaseComponentProps>(
  ({ className, children, testId, ...props }, ref) => (
    <div
      ref={ref}
      data-testid={testId}
      className={cn('mb-4', className)}
      {...props}
    >
      {children}
    </div>
  )
);
CardHeader.displayName = 'CardHeader';

/** Card Title */
const CardTitle = forwardRef<HTMLHeadingElement, BaseComponentProps & { as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' }>(
  ({ as: Component = 'h3', className, children, testId, ...props }, ref) => (
    <Component
      ref={ref}
      data-testid={testId}
      className={cn('text-xl font-semibold text-[var(--color-text-primary)]', className)}
      {...props}
    >
      {children}
    </Component>
  )
);
CardTitle.displayName = 'CardTitle';

/** Card Description */
const CardDescription = forwardRef<HTMLParagraphElement, BaseComponentProps>(
  ({ className, children, testId, ...props }, ref) => (
    <p
      ref={ref}
      data-testid={testId}
      className={cn('mt-1 text-sm text-[var(--color-text-secondary)]', className)}
      {...props}
    >
      {children}
    </p>
  )
);
CardDescription.displayName = 'CardDescription';

/** Card Content */
const CardContent = forwardRef<HTMLDivElement, BaseComponentProps>(
  ({ className, children, testId, ...props }, ref) => (
    <div
      ref={ref}
      data-testid={testId}
      className={cn(className)}
      {...props}
    >
      {children}
    </div>
  )
);
CardContent.displayName = 'CardContent';

/** Card Footer */
const CardFooter = forwardRef<HTMLDivElement, BaseComponentProps>(
  ({ className, children, testId, ...props }, ref) => (
    <div
      ref={ref}
      data-testid={testId}
      className={cn('mt-4 pt-4 border-t border-[var(--color-border-primary)] flex items-center', className)}
      {...props}
    >
      {children}
    </div>
  )
);
CardFooter.displayName = 'CardFooter';

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
export type { CardProps };