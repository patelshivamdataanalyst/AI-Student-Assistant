import React, { forwardRef } from 'react';
import { cn } from '../utils/cn';
import type { ButtonVariant, Size, BaseComponentProps } from '../types';

interface ButtonProps extends BaseComponentProps, React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-[var(--color-primary-600)] text-white hover:bg-[var(--color-primary-700)] active:bg-[var(--color-primary-800)] focus:ring-[var(--color-primary-500)]',
  secondary: 'bg-[var(--color-secondary-100)] text-[var(--color-text-primary)] hover:bg-[var(--color-secondary-200)] active:bg-[var(--color-secondary-300)] focus:ring-[var(--color-secondary-500)] dark:bg-[var(--color-secondary-700)] dark:hover:bg-[var(--color-secondary-600)] dark:text-[var(--color-text-primary)]',
  ghost: 'bg-transparent text-[var(--color-text-primary)] hover:bg-[var(--color-secondary-100)] active:bg-[var(--color-secondary-200)] focus:ring-[var(--color-secondary-500)] dark:hover:bg-[var(--color-secondary-800)]',
  danger: 'bg-[var(--color-error-600)] text-white hover:bg-[var(--color-error-700)] active:bg-[var(--color-error-800)] focus:ring-[var(--color-error-500)]',
  outline: 'border-2 border-[var(--color-border-primary)] bg-transparent text-[var(--color-text-primary)] hover:bg-[var(--color-secondary-100)] active:bg-[var(--color-secondary-200)] focus:ring-[var(--color-secondary-500)] dark:border-[var(--color-border-secondary)] dark:hover:bg-[var(--color-secondary-800)]',
};

const sizeStyles: Record<Size, string> = {
  xs: 'px-2 py-1 text-xs gap-1',
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-4 py-2 text-base gap-2',
  lg: 'px-6 py-3 text-lg gap-2',
  xl: 'px-8 py-4 text-xl gap-3',
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      disabled = false,
      loading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      type = 'button',
      className,
      children,
      onClick,
      testId,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        onClick={onClick}
        data-testid={testId}
        className={cn(
          'inline-flex items-center justify-center font-medium rounded-lg',
          'transition-colors duration-200',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && 'w-full',
          className
        )}
        aria-busy={loading}
        aria-disabled={isDisabled}
        {...props}
      >
        {loading && (
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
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
        )}
        {!loading && leftIcon && <span aria-hidden="true">{leftIcon}</span>}
        {children}
        {!loading && rightIcon && <span aria-hidden="true">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };
export type { ButtonProps };