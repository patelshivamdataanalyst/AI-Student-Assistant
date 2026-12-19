import React, { forwardRef, useState, useRef, useEffect } from 'react';
import { cn } from '../utils/cn';
import type { BaseComponentProps } from '../types';
import { createPortal } from 'react-dom';

interface TooltipProps extends BaseComponentProps {
  content: React.ReactNode;
  children: React.ReactElement;
  position?: 'top' | 'bottom' | 'left' | 'right';
  offset?: number;
  delay?: number;
  disabled?: boolean;
}

const positionStyles = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
};

const arrowStyles = {
  top: 'bottom-[-4px] left-1/2 -translate-x-1/2 border-t-[var(--color-bg-inverse)]',
  bottom: 'top-[-4px] left-1/2 -translate-x-1/2 border-b-[var(--color-bg-inverse)]',
  left: 'right-[-4px] top-1/2 -translate-y-1/2 border-l-[var(--color-bg-inverse)]',
  right: 'left-[-4px] top-1/2 -translate-y-1/2 border-r-[var(--color-bg-inverse)]',
};

const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(
  (
    {
      content,
      children,
      position = 'top',
      offset = 8,
      delay = 200,
      disabled = false,
      className,
      testId,
      ...props
    },
    ref
  ) => {
    const [isVisible, setIsVisible] = useState(false);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const childRef = useRef<HTMLElement>(null);

    const showTooltip = () => {
      if (disabled) return;
      timeoutRef.current = setTimeout(() => {
        setIsVisible(true);
      }, delay);
    };

    const hideTooltip = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      setIsVisible(false);
    };

    const handleKeyDown = (event: React.KeyboardEvent) => {
      if (event.key === 'Escape') {
        hideTooltip();
      }
    };

    // Clone the child to add event handlers
    const childWithProps = React.cloneElement(children as React.ReactElement<any>, {
      ref: childRef,
      onMouseEnter: showTooltip,
      onMouseLeave: hideTooltip,
      onFocus: showTooltip,
      onBlur: hideTooltip,
      onKeyDown: handleKeyDown,
      'aria-describedby': isVisible ? `tooltip-${testId || 'tooltip'}` : undefined,
    });

    const tooltipContent = isVisible && !disabled ? (
      <div
        id={`tooltip-${testId || 'tooltip'}`}
        role="tooltip"
        data-testid={testId}
        className={cn(
          'absolute z-[var(--z-tooltip)] px-3 py-2 text-sm font-medium text-[var(--color-text-inverse)]',
          'bg-[var(--color-bg-inverse)] rounded-lg shadow-lg',
          'whitespace-nowrap',
          'animate-in fade-in zoom-in-95',
          positionStyles[position],
          className
        )}
        style={{
          margin: offset,
        } as React.CSSProperties}
        {...props}
      >
        {content}
        <div
          className={cn(
            'absolute w-0 h-0 border-4 border-transparent',
            arrowStyles[position]
          )}
          aria-hidden="true"
        />
      </div>
    ) : null;

    return (
      <>
        {childWithProps}
        {tooltipContent && createPortal(tooltipContent, document.body)}
      </>
    );
  }
);
Tooltip.displayName = 'Tooltip';

export { Tooltip };
export type { TooltipProps };