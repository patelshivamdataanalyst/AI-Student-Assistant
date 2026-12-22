import React, { forwardRef } from 'react';
import { cn } from '../utils/cn';
import type { InputState, Size, BaseComponentProps } from '../types';

interface InputProps extends BaseComponentProps, Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  hint?: string;
  state?: InputState;
  size?: Size;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const sizeStyles: Record<Size, string> = {
  xs: 'px-2 py-1.5 text-xs',
  sm: 'px-3 py-2 text-sm',
  md: 'px-4 py-2.5 text-base',
  lg: 'px-4 py-3 text-lg',
  xl: 'px-5 py-4 text-xl',
};

const stateStyles: Record<InputState, string> = {
  default: 'border-[var(--color-border-primary)] focus:border-[var(--color-border-focus)] focus:ring-[var(--color-primary-500)]',
  error: 'border-[var(--color-border-error)] focus:border-[var(--color-border-error)] focus:ring-[var(--color-error-500)]',
  success: 'border-[var(--color-success-500)] focus:border-[var(--color-success-500)] focus:ring-[var(--color-success-500)]',
  disabled: 'bg-[var(--color-bg-tertiary)] border-[var(--color-border-secondary)] cursor-not-allowed',
};

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      state = 'default',
      size = 'md',
      leftIcon,
      rightIcon,
      fullWidth = false,
      className,
      id,
      disabled,
      required,
      ...props
    },
    ref
  ) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    const errorId = error ? `${inputId}-error` : undefined;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

    const isDisabled = disabled || state === 'disabled';

    return (
      <div className={cn('w-full', fullWidth && 'w-full', className)} data-testid={props.testId}>
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'block text-sm font-medium text-[var(--color-text-primary)] mb-1.5',
              isDisabled && 'opacity-50'
            )}
          >
            {label}
            {required && <span className="text-[var(--color-error-500)] ml-1" aria-hidden="true">*</span>}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div
              className={cn(
                'absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[var(--color-text-tertiary)]',
                size === 'xs' && 'pl-2',
                size === 'lg' && 'pl-4',
                size === 'xl' && 'pl-5'
              )}
              aria-hidden="true"
            >
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            disabled={isDisabled}
            required={required}
            aria-invalid={state === 'error'}
            aria-describedby={describedBy}
            aria-required={required}
            className={cn(
              'w-full rounded-lg bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]',
              'placeholder:text-[var(--color-text-tertiary)]',
              'transition-colors duration-200',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg-primary)]',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              stateStyles[state],
              sizeStyles[size],
              leftIcon && 'pl-10',
              rightIcon && 'pr-10',
              className
            )}
            {...props}
          />
          {rightIcon && (
            <div
              className={cn(
                'absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[var(--color-text-tertiary)]',
                size === 'xs' && 'pr-2',
                size === 'lg' && 'pr-4',
                size === 'xl' && 'pr-5'
              )}
              aria-hidden="true"
            >
              {rightIcon}
            </div>
          )}
        </div>
        {error && (
          <p
            id={errorId}
            role="alert"
            className="mt-1.5 text-sm text-[var(--color-error-600)] dark:text-[var(--color-error-400)]"
          >
            {error}
          </p>
        )}
        {hint && !error && (
          <p
            id={hintId}
            className="mt-1.5 text-sm text-[var(--color-text-tertiary)]"
          >
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };
export type { InputProps };