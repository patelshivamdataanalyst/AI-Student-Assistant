import React, { forwardRef } from 'react';
import { cn } from '../utils/cn';
import type { BaseComponentProps, Size } from '../types';

interface LabelProps extends BaseComponentProps, React.LabelHTMLAttributes<HTMLLabelElement> {
  size?: Size;
  required?: boolean;
  htmlFor?: string;
}

const sizeStyles: Record<Size, string> = {
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
};

const Label = forwardRef<HTMLLabelElement, LabelProps>(
  ({ size = 'sm', required, className, children, htmlFor, ...props }, ref) => {
    return (
      <label
        ref={ref}
        htmlFor={htmlFor}
        className={cn(
          'block font-medium text-[var(--color-text-primary)]',
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {children}
        {required && <span className="text-[var(--color-error-500)] ml-1" aria-hidden="true">*</span>}
      </label>
    );
  }
);

Label.displayName = 'Label';

export { Label };
export type { LabelProps };