import React, { forwardRef } from 'react';
import { cn } from '../utils/cn';
import type { BaseComponentProps } from '../types';

interface SkeletonProps extends BaseComponentProps {
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
  lines?: number;
  animation?: 'pulse' | 'wave' | 'none';
}

const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  (
    {
      variant = 'text',
      width,
      height,
      lines = 1,
      animation = 'pulse',
      className,
      testId,
      ...props
    },
    ref
  ) => {
    const baseStyles = cn(
      'bg-[var(--color-secondary-200)] dark:bg-[var(--color-secondary-700)]',
      'rounded',
      'overflow-hidden',
      animation === 'pulse' && 'animate-pulse',
      animation === 'wave' && 'animate-wave',
      className
    );

    const variantStyles = {
      text: cn(
        'h-4',
        width && `w-[${width}]`,
        'rounded'
      ),
      circular: cn(
        'rounded-full',
        width ? `w-[${width}] h-[${width}]` : 'w-10 h-10'
      ),
      rectangular: cn(
        'rounded-lg',
        width ? `w-[${width}]` : 'w-full',
        height ? `h-[${height}]` : 'h-20'
      ),
    };

    if (lines > 1 && variant === 'text') {
      return (
        <div
          ref={ref}
          data-testid={testId}
          className={cn('space-y-2', className)}
          {...props}
        >
          {Array.from({ length: lines }).map((_, index) => (
            <div
              key={index}
              className={cn(
                baseStyles,
                variantStyles[variant],
                index === lines - 1 && width && `w-[${typeof width === 'number' ? width * 0.6 : '60%'}]`
              )}
            />
          ))}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        data-testid={testId}
        className={cn(baseStyles, variantStyles[variant])}
        style={{
          width: typeof width === 'number' ? `${width}px` : width,
          height: typeof height === 'number' ? `${height}px` : height,
        } as React.CSSProperties}
        {...props}
      />
    );
  }
);

Skeleton.displayName = 'Skeleton';

/** Skeleton Text for multi-line text placeholders */
interface SkeletonTextProps extends BaseComponentProps {
  lines?: number;
  width?: string | number;
  lineHeight?: number;
  spacing?: number;
  animation?: 'pulse' | 'wave' | 'none';
}

const SkeletonText = forwardRef<HTMLDivElement, SkeletonTextProps>(
  (
    {
      lines = 3,
      width = '100%',
      lineHeight = 1.5,
      spacing = 8,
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
        className={cn('space-y-2', className)}
        style={{
          lineHeight,
          marginBottom: `${spacing}px`,
        } as React.CSSProperties}
        {...props}
      >
        {Array.from({ length: lines }).map((_, index) => (
          <Skeleton
            key={index}
            variant="text"
            width={index === lines - 1 ? '60%' : width}
            animation="wave"
          />
        ))}
      </div>
    );
  }
);
SkeletonText.displayName = 'SkeletonText';

/** Skeleton Card for card placeholders */
interface SkeletonCardProps extends BaseComponentProps {
  hasImage?: boolean;
  imageAspectRatio?: 'square' | 'video' | 'portrait';
  lines?: number;
}

const SkeletonCard = forwardRef<HTMLDivElement, SkeletonCardProps>(
  (
    {
      hasImage = true,
      imageAspectRatio = 'square',
      lines = 3,
      className,
      testId,
      ...props
    },
    ref
  ) => {
    const aspectRatios = {
      square: 'aspect-square',
      video: 'aspect-video',
      portrait: 'aspect-[2/3]',
    };

    return (
      <div
        ref={ref}
        data-testid={testId}
        className={cn('rounded-xl overflow-hidden bg-[var(--color-bg-primary)] border border-[var(--color-border-primary)]', className)}
        {...props}
      >
        {hasImage && (
          <Skeleton
            variant="rectangular"
            className={cn('w-full', aspectRatios[imageAspectRatio])}
            animation="wave"
          />
        )}
        <div className="p-4 space-y-3">
          <Skeleton variant="text" width="30%" animation="wave" />
          <SkeletonText lines={lines} animation="wave" />
        </div>
      </div>
    );
  }
);
SkeletonCard.displayName = 'SkeletonCard';

export { Skeleton, SkeletonText, SkeletonCard };
export type { SkeletonProps, SkeletonTextProps, SkeletonCardProps };