import React, { forwardRef } from 'react';
import { cn } from '../utils/cn';
import type { BaseComponentProps, Size } from '../types';

interface RadioOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface RadioGroupProps extends BaseComponentProps {
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: RadioOption[];
  orientation?: 'horizontal' | 'vertical';
  size?: Size;
  disabled?: boolean;
}

const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
  (
    {
      name,
      value,
      onChange,
      options,
      orientation = 'vertical',
      size = 'md',
      disabled = false,
      className,
      testId,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        role="radiogroup"
        aria-orientation={orientation}
        data-testid={testId}
        className={cn(
          'flex',
          orientation === 'vertical' ? 'flex-col' : 'flex-wrap',
          className
        )}
        {...props}
      >
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'inline-flex items-center gap-2 cursor-pointer',
              'transition-colors duration-200',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={(e) => !disabled && !option.disabled && onChange(e.target.value)}
              disabled={disabled || option.disabled}
              className={cn(
                'w-4 h-4',
                'text-[var(--color-primary-600)]',
                'border-[var(--color-border-primary)]',
                'focus:ring-2 focus:ring-[var(--color-primary-500)] focus:ring-offset-2',
                'disabled:opacity-50',
                size === 'sm' && 'w-3 h-3',
                size === 'lg' && 'w-5 h-5'
              )}
              aria-disabled={disabled || option.disabled}
            />
            <span className={cn(
              'text-sm font-medium',
              'text-[var(--color-text-primary)]',
              disabled && 'text-[var(--color-text-tertiary)]'
            )}>
              {option.label}
            </span>
          </label>
        ))}
      </div>
    );
  }
);
RadioGroup.displayName = 'RadioGroup';

/** Standalone Radio component */
const Radio = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { label?: string; size?: Size }>(
  ({ label, size = 'md', className, ...props }, ref) => {
    return (
      <label className={cn('inline-flex items-center gap-2 cursor-pointer', className)}>
        <input
          ref={ref}
          type="radio"
          className={cn(
            'w-4 h-4',
            'text-[var(--color-primary-600)]',
            'border-[var(--color-border-primary)]',
            'focus:ring-2 focus:ring-[var(--color-primary-500)] focus:ring-offset-2',
            'disabled:opacity-50',
            size === 'sm' && 'w-3 h-3',
            size === 'lg' && 'w-5 h-5'
          )}
          {...props}
        />
        {label && <span className="text-sm font-medium text-[var(--color-text-primary)]">{label}</span>}
      </label>
    );
  }
);
Radio.displayName = 'Radio';

export { RadioGroup, Radio };
export type { RadioGroupProps, RadioOption };