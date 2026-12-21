import React, { forwardRef, useState, useRef, useEffect, useCallback } from 'react';
import { cn } from '../utils/cn';
import type { BaseComponentProps } from '../types';
import { ChevronDownIcon, CheckIcon } from './icons';
import { Button } from './Button';

interface DropdownItem {
  label: string;
  value: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  danger?: boolean;
  divider?: boolean;
}

interface DropdownProps extends BaseComponentProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  onSelect?: (value: string, label: string) => void;
  placeholder?: string;
  disabled?: boolean;
  align?: 'left' | 'right';
  closeOnSelect?: boolean;
  maxHeight?: number;
}

interface DropdownMenuProps extends BaseComponentProps {
  items: DropdownItem[];
  onSelect?: (value: string, label: string) => void;
  closeOnSelect?: boolean;
  maxHeight?: number;
  onClose?: () => void;
  'aria-label'?: string;
}

const DropdownMenu = forwardRef<HTMLDivElement, DropdownMenuProps>(
  (
    {
      items,
      onSelect,
      closeOnSelect = true,
      maxHeight = 280,
      onClose,
      className,
      testId,
      'aria-label': ariaLabel,
      ...props
    },
    ref
  ) => {
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          onClose?.();
        }
      };
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    useEffect(() => {
      menuRef.current?.focus();
    }, []);

    const handleItemClick = (item: DropdownItem) => {
      if (item.disabled || item.divider) return;
      onSelect?.(item.value, item.label);
      if (closeOnSelect) {
        onClose?.();
      }
    };

    return (
      <div
        ref={menuRef}
        data-testid={testId}
        role="menu"
        aria-label={ariaLabel}
        tabIndex={-1}
        className={cn(
          'absolute z-[var(--z-dropdown)] min-w-[200px] max-h-[280px] overflow-y-auto',
          'bg-[var(--color-bg-primary)] border border-[var(--color-border-primary)] rounded-lg shadow-lg',
          'py-1',
          className
        )}
        style={{ maxHeight: `${maxHeight}px` }}
        {...props}
      >
        {items.map((item, index) => {
          if (item.divider) {
            return (
              <div
                key={index}
                className="border-t border-[var(--color-border-primary)] my-1"
                role="separator"
              />
            );
          }

          return (
            <button
              key={index}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => handleItemClick(item)}
              className={cn(
                'w-full px-4 py-2 text-left flex items-center gap-2',
                'text-sm text-[var(--color-text-primary)]',
                'hover:bg-[var(--color-secondary-100)] dark:hover:bg-[var(--color-secondary-800)]',
                'focus:outline-none focus:bg-[var(--color-secondary-100)] dark:focus:bg-[var(--color-secondary-800)]',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                item.danger && 'text-[var(--color-error-600)] dark:text-[var(--color-error-400)]'
              )}
              aria-disabled={item.disabled}
            >
              {item.icon && <span className="w-5 h-5 flex-shrink-0">{item.icon}</span>}
              <span className="flex-1">{item.label}</span>
            </button>
          );
        })}
      </div>
    );
  }
);
DropdownMenu.displayName = 'DropdownMenu';

const Dropdown = forwardRef<HTMLDivElement, DropdownProps>(
  (
    {
      trigger,
      items,
      onSelect,
      placeholder,
      disabled = false,
      align = 'left',
      closeOnSelect = true,
      maxHeight = 280,
      className,
      testId,
      ...props
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);

    const closeDropdown = useCallback(() => {
      setIsOpen(false);
    }, []);

    const toggleDropdown = useCallback(() => {
      if (!disabled) {
        setIsOpen((prev) => !prev);
      }
    }, [disabled]);

    const handleSelect = useCallback(
      (value: string, label: string) => {
        onSelect?.(value, label);
        if (closeOnSelect) {
          closeDropdown();
        }
      },
      [onSelect, closeOnSelect, closeDropdown]
    );

    // Click outside to close
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
          closeDropdown();
        }
      };

      if (isOpen) {
        document.addEventListener('mousedown', handleClickOutside);
      }
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen, closeDropdown]);

    // Keyboard navigation
    useEffect(() => {
      const handleKeyDown = (event: KeyboardEvent) => {
        if (!isOpen) return;

        if (event.key === 'Escape') {
          closeDropdown();
          triggerRef.current?.focus();
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, closeDropdown]);

    const triggerElement = React.isValidElement(trigger)
      ? React.cloneElement(trigger as React.ReactElement<any>, {
          ref: triggerRef,
          onClick: toggleDropdown,
          'aria-haspopup': 'menu',
          'aria-expanded': isOpen,
          disabled,
        })
      : (
        <Button
          ref={triggerRef}
          onClick={toggleDropdown}
          disabled={disabled}
          variant="outline"
          rightIcon={<ChevronDownIcon className="w-4 h-4" />}
          aria-haspopup="menu"
          aria-expanded={isOpen}
        >
          {placeholder}
        </Button>
      );

    return (
      <div
        ref={dropdownRef}
        data-testid={testId}
        className={cn('relative inline-block', className)}
        {...props}
      >
        {triggerElement}
        {isOpen && (
          <DropdownMenu
            items={items}
            onSelect={handleSelect}
            closeOnSelect={closeOnSelect}
            maxHeight={maxHeight}
            onClose={closeDropdown}
            aria-label="Dropdown menu"
          />
        )}
      </div>
    );
  }
);
Dropdown.displayName = 'Dropdown';

export { Dropdown, DropdownMenu };
export type { DropdownProps, DropdownItem, DropdownMenuProps };