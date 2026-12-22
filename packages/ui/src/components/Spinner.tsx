import React, { forwardRef } from 'react';
import { cn } from '../utils/cn';
import type { BaseComponentProps, Size, ColorVariant } from '../types';

interface SpinnerProps extends BaseComponentProps {
  size?: Size;
  variant?: ColorVariant;
  thickness?: number;
  speed?: number;
  label?: string;
}

const sizeStyles: Record<Size, string> = {
  xs: 'w-3 h-3',
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
  xl: 'w-10 h-10',
};

const variantStyles: Record<ColorVariant, string> = {
  primary: 'text-[var(--color-primary-600)]',
  secondary: 'text-[var(--color-secondary-600)]',
  success: 'text-[var(--color-success-600)]',
  warning: 'text-[var(--color-warning-600)]',
  error: 'text-[var(--color-error-600)]',
  info: 'text-[var(--color-info-600)]',
  ghost: 'text-[var(--color-text-tertiary)]',
  outline: 'text-[var(--color-text-primary)]',
};

const Spinner = forwardRef<HTMLDivElement, SpinnerProps>(
  (
    {
      size = 'md',
      variant = 'primary',
      thickness = 3,
      speed = 1,
      label = 'Loading',
      className,
      testId,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        data-testid={testId}
        className={cn('inline-flex items-center justify-center', className)}
        role="status"
        aria-live="polite"
        {...props}
      >
        <svg
          className={cn('animate-spin', sizeStyles[size], variantStyles[variant])}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
          style={{
            animationDuration: `${speed}s`,
            strokeWidth: thickness,
          } as React.CSSProperties}
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        <span className="sr-only">{label}</span>
      </div>
    );
  }
);

Spinner.displayName = 'Spinner';

/** Spinner Overlay for full-screen or container loading */
interface SpinnerOverlayProps extends BaseComponentProps {
  size?: Size;
  variant?: ColorVariant;
  label?: string;
  fullScreen?: boolean;
}

const SpinnerOverlay = forwardRef<HTMLDivElement, SpinnerOverlayProps>(
  (
    {
      size = 'lg',
      variant = 'primary',
      label = 'Loading...',
      fullScreen = false,
      className,
      testId,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        data-testid={testId}
        className={cn(
          'fixed inset-0 z-[var(--z-toast)] flex items-center justify-center',
          'bg-[var(--color-bg-primary)]/80 backdrop-blur-sm',
          fullScreen && 'fixed inset-0',
          className
        )}
        role="status"
        aria-live="polite"
        {...props}
      >
        <div className={cn('flex flex-col items-center gap-4', className)}>
          <Spinner size={size} variant={variant} label={label} />
          <span className="text-sm text-[var(--color-text-secondary)]">{label}</span>
        </div>
      </div>
    );
  }
);
SpinnerOverlay.displayName = 'SpinnerOverlay';

export { Spinner, SpinnerOverlay };
export type { SpinnerProps, SpinnerOverlayProps };