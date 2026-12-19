import React, { forwardRef } from 'react';
import { cn } from '../utils/cn';
import type { InputState, Size, BaseComponentProps } from '../types';

interface TextareaProps extends BaseComponentProps, Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> {
  label?: string;
  error?: string;
  hint?: string;
  state?: InputState;
  size?: Size;
  fullWidth?: boolean;
  minRows?: number;
  maxRows?: number;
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

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      hint,
      state = 'default',
      size = 'md',
      fullWidth = false,
      className,
      id,
      disabled,
      required,
      minRows = 3,
      maxRows,
      ...props
    },
    ref
  ) => {
    const textareaId = id || label?.toLowerCase().replace(/\s+/g, '-');
    const errorId = error ? `${textareaId}-error` : undefined;
    const hintId = hint ? `${textareaId}-hint` : undefined;
    const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

    const isDisabled = disabled || state === 'disabled';

    return (
      <div className={cn('w-full', fullWidth && 'w-full', className)} data-testid={props.testId}>
        {label && (
          <label
            htmlFor={textareaId}
            className={cn(
              'block text-sm font-medium text-[var(--color-text-primary)] mb-1.5',
              isDisabled && 'opacity-50'
            )}
          >
            {label}
            {required && <span className="text-[var(--color-error-500)] ml-1" aria-hidden="true">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          disabled={isDisabled}
          required={required}
          aria-invalid={state === 'error'}
          aria-describedby={describedBy}
          aria-required={required}
          rows={minRows}
          style={maxRows ? { maxHeight: `calc(${maxRows} * 1.5rem + 0.5rem)` } : undefined}
          className={cn(
            'w-full rounded-lg bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] resize-y',
            'placeholder:text-[var(--color-text-tertiary)]',
            'transition-colors duration-200',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg-primary)]',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            stateStyles[state],
            sizeStyles[size],
            className
          )}
          {...props}
        />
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

Textarea.displayName = 'Textarea';

export { Textarea };
export type { TextareaProps };