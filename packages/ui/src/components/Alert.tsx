import React, { forwardRef } from 'react';
import { cn } from '../utils/cn';
import type { BaseComponentProps, ColorVariant } from '../types';
import { XIcon } from './icons';

interface AlertProps extends BaseComponentProps {
  variant?: ColorVariant;
  title?: string;
  description?: string;
  dismissible?: boolean;
  onDismiss?: () => void;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  role?: 'alert' | 'status' | 'region';
}

const variantStyles = {
  primary: 'bg-[var(--color-primary-50)] border-[var(--color-primary-200)] text-[var(--color-primary-900)] dark:bg-[var(--color-primary-900)/30] dark:border-[var(--color-primary-800)] dark:text-[var(--color-primary-100)]',
  secondary: 'bg-[var(--color-secondary-50)] border-[var(--color-secondary-200)] text-[var(--color-secondary-900)] dark:bg-[var(--color-secondary-800)] dark:border-[var(--color-secondary-700)] dark:text-[var(--color-secondary-100)]',
  success: 'bg-[var(--color-success-50)] border-[var(--color-success-200)] text-[var(--color-success-900)] dark:bg-[var(--color-success-900)/30] dark:border-[var(--color-success-800)] dark:text-[var(--color-success-100)]',
  warning: 'bg-[var(--color-warning-50)] border-[var(--color-warning-200)] text-[var(--color-warning-900)] dark:bg-[var(--color-warning-900)/30] dark:border-[var(--color-warning-800)] dark:text-[var(--color-warning-100)]',
  error: 'bg-[var(--color-error-50)] border-[var(--color-error-200)] text-[var(--color-error-900)] dark:bg-[var(--color-error-900)/30] dark:border-[var(--color-error-800)] dark:text-[var(--color-error-100)]',
  info: 'bg-[var(--color-info-50)] border-[var(--color-info-200)] text-[var(--color-info-900)] dark:bg-[var(--color-info-900)/30] dark:border-[var(--color-info-800)] dark:text-[var(--color-info-100)]',
  ghost: 'bg-transparent border-transparent text-[var(--color-text-secondary)]',
  outline: 'bg-transparent border-[var(--color-border-primary)] text-[var(--color-text-primary)]',
};

const defaultIcons: Record<ColorVariant, React.ReactNode> = {
  primary: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
    </svg>
  ),
  secondary: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
    </svg>
  ),
  success: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
    </svg>
  ),
  warning: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
  ),
  error: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
    </svg>
  ),
  info: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
    </svg>
  ),
  ghost: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
    </svg>
  ),
  outline: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
    </svg>
  ),
};

const Alert = forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      variant = 'info',
      title,
      description,
      dismissible = false,
      onDismiss,
      icon,
      action,
      className,
      children,
      testId,
      role = 'alert',
      ...props
    },
    ref
  ) => {
    const AlertIcon = icon || defaultIcons[variant];

    return (
      <div
        ref={ref}
        data-testid={testId}
        role={role}
        className={cn(
          'relative flex gap-3 p-4 rounded-lg border',
          variantStyles[variant],
          className
        )}
        {...props}
      >
        <div className="flex-shrink-0" aria-hidden="true">
          {AlertIcon}
        </div>
        <div className="flex-1 min-w-0">
          {(title || children) && (
            <div className="flex items-start gap-2">
              <div className="flex-1">
                {title && (
                  <h4 className="font-medium text-sm">{title}</h4>
                )}
                {description && (
                  <p className="mt-1 text-sm opacity-90">{description}</p>
                )}
                {children && (
                  <div className="mt-1 text-sm">{children}</div>
                )}
              </div>
              {dismissible && (
                <button
                  type="button"
                  onClick={onDismiss}
                  className={cn(
                    'flex-shrink-0 p-1 rounded hover:bg-black/10 dark:hover:bg-white/10',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-currentColor'
                  )}
                  aria-label="Dismiss alert"
                >
                  <XIcon className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
          {action && (
            <div className="mt-3">{action}</div>
          )}
        </div>
      </div>
    );
  }
);

Alert.displayName = 'Alert';

export { Alert };
export type { AlertProps };