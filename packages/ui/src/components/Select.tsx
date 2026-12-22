import React, { forwardRef } from 'react';
import { cn } from '../utils/cn';
import type { InputState, Size, BaseComponentProps } from '../types';

interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps extends BaseComponentProps, Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: string;
  error?: string;
  hint?: string;
  state?: InputState;
  size?: Size;
  options: SelectOption[];
  placeholder?: string;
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

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      error,
      hint,
      state = 'default',
      size = 'md',
      options,
      placeholder,
      fullWidth = false,
      className,
      id,
      disabled,
      required,
      ...props
    },
    ref
  ) => {
    const selectId = id || label?.toLowerCase().replace(/\s+/g, '-');
    const errorId = error ? `${selectId}-error` : undefined;
    const hintId = hint ? `${selectId}-hint` : undefined;
    const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

    const isDisabled = disabled || state === 'disabled';

    return (
      <div className={cn('w-full', fullWidth && 'w-full', className)} data-testid={props.testId}>
        {label && (
          <label
            htmlFor={selectId}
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
          <select
            ref={ref}
            id={selectId}
            disabled={isDisabled}
            required={required}
            aria-invalid={state === 'error'}
            aria-describedby={describedBy}
            aria-required={required}
            className={cn(
              'w-full rounded-lg bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] appearance-none',
              'transition-colors duration-200',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg-primary)]',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              stateStyles[state],
              sizeStyles[size],
              'pr-10', // Space for custom arrow
              className
            )}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
          </select>
          {/* Custom dropdown arrow */}
          <div
            className={cn(
              'absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[var(--color-text-tertiary)]',
              size === 'xs' && 'pr-2',
              size === 'lg' && 'pr-4',
              size === 'xl' && 'pr-5'
            )}
            aria-hidden="true"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </div>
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

Select.displayName = 'Select';

export { Select };
export type { SelectProps, SelectOption };