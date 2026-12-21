import React, { forwardRef } from 'react';
import { cn } from '../utils/cn';
import type { BaseComponentProps, Size } from '../types';

interface AvatarProps extends BaseComponentProps {
  src?: string;
  alt?: string;
  name?: string;
  size?: Size;
  shape?: 'circle' | 'square';
  status?: 'online' | 'offline' | 'busy' | 'away';
  statusPosition?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
}

const sizeStyles: Record<Size, string> = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-16 h-16 text-xl',
};

const statusSizeStyles: Record<Size, string> = {
  xs: 'w-1.5 h-1.5',
  sm: 'w-2 h-2',
  md: 'w-2.5 h-2.5',
  lg: 'w-3 h-3',
  xl: 'w-4 h-4',
};

const statusColors = {
  online: 'bg-[var(--color-success-500)]',
  offline: 'bg-[var(--color-secondary-400)]',
  busy: 'bg-[var(--color-error-500)]',
  away: 'bg-[var(--color-warning-500)]',
};

const statusPositions = {
  'bottom-right': 'bottom-0 right-0',
  'bottom-left': 'bottom-0 left-0',
  'top-right': 'top-0 right-0',
  'top-left': 'top-0 left-0',
};

/**
 * Generate initials from name
 */
function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Generate a consistent color from string
 */
function getColorFromString(str: string): string {
  const colors = [
    'bg-[var(--color-primary-500)]',
    'bg-[var(--color-success-500)]',
    'bg-[var(--color-warning-500)]',
    'bg-[var(--color-error-500)]',
    'bg-[var(--color-info-500)]',
    'bg-[var(--color-secondary-500)]',
  ];
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      src,
      alt,
      name,
      size = 'md',
      shape = 'circle',
      status,
      statusPosition = 'bottom-right',
      className,
      testId,
      ...props
    },
    ref
  ) => {
    const hasImage = Boolean(src);
    const initials = name ? getInitials(name) : '?';
    const bgColor = name ? getColorFromString(name) : 'bg-[var(--color-secondary-400)]';

    return (
      <div
        ref={ref}
        data-testid={testId}
        className={cn(
          'relative inline-flex items-center justify-center overflow-hidden',
          'flex-shrink-0',
          sizeStyles[size],
          shape === 'circle' ? 'rounded-full' : 'rounded-lg',
          className
        )}
        {...props}
      >
        {hasImage ? (
          <img
            src={src}
            alt={alt || name || 'Avatar'}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div
            className={cn(
              'w-full h-full flex items-center justify-center text-white font-medium select-none',
              bgColor
            )}
            aria-label={name ? `${name}'s avatar` : 'Default avatar'}
          >
            {initials}
          </div>
        )}
        {status && (
          <span
            className={cn(
              'absolute border-2 border-[var(--color-bg-primary)] rounded-full',
              statusColors[status],
              statusSizeStyles[size],
              statusPositions[statusPosition]
            )}
            aria-label={`Status: ${status}`}
          />
        )}
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';

/** Avatar Group */
interface AvatarGroupProps extends BaseComponentProps {
  max?: number;
  size?: Size;
  overlap?: boolean;
}

const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
  ({ max = 5, size = 'md', overlap = true, className, children, testId, ...props }, ref) => {
    const childrenArray = React.Children.toArray(children);
    const visibleChildren = childrenArray.slice(0, max);
    const remainingCount = childrenArray.length - max;

    return (
      <div
        ref={ref}
        data-testid={testId}
        className={cn('flex', overlap && '-space-x-2', className)}
        {...props}
      >
        {visibleChildren.map((child, index) => {
          if (!React.isValidElement(child)) return child;
          return React.cloneElement(child, {
            key: child.key ?? index,
            size,
            className: cn(
              overlap && index > 0 && 'ring-2 ring-[var(--color-bg-primary)]',
              child.props.className
            ),
          });
        })}
        {remainingCount > 0 && (
          <div
            className={cn(
              'flex items-center justify-center font-medium text-[var(--color-text-secondary)]',
              'border-2 border-[var(--color-bg-primary)]',
              sizeStyles[size],
              'rounded-full',
              overlap && '-ml-2'
            )}
            aria-label={`${remainingCount} more people`}
          >
            +{remainingCount}
          </div>
        )}
      </div>
    );
  }
);
AvatarGroup.displayName = 'AvatarGroup';

export { Avatar, AvatarGroup };
export type { AvatarProps, AvatarGroupProps };