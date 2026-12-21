import React, { forwardRef, useState, useRef, useEffect, useCallback } from 'react';
import { cn } from '../utils/cn';
import type { BaseComponentProps } from '../types';

interface TabItem {
  id: string;
  label: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  badge?: string | number;
}

interface TabsProps extends BaseComponentProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  variant?: 'line' | 'enclosed' | 'soft' | 'pills';
  orientation?: 'horizontal' | 'vertical';
  fullWidth?: boolean;
}

interface TabPanelProps extends BaseComponentProps {
  tabId: string;
  activeTab: string;
  children: React.ReactNode;
}

const variantStyles = {
  line: {
    container: 'border-b border-[var(--color-border-primary)]',
    trigger: 'relative py-3 px-1 text-sm font-medium border-b-2 -mb-px transition-colors',
    active: 'border-[var(--color-primary-600)] text-[var(--color-primary-600)]',
    inactive: 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]',
  },
  enclosed: {
    container: 'flex gap-1 bg-[var(--color-secondary-100)] dark:bg-[var(--color-secondary-800)] p-1 rounded-lg',
    trigger: 'py-2 px-4 text-sm font-medium rounded-md transition-all',
    active: 'bg-[var(--color-bg-primary)] text-[var(--color-primary-600)] shadow-sm',
    inactive: 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]',
  },
  soft: {
    container: 'flex gap-1',
    trigger: 'py-2 px-4 text-sm font-medium rounded-lg transition-all',
    active: 'bg-[var(--color-primary-100)] text-[var(--color-primary-700)] dark:bg-[var(--color-primary-900)] dark:text-[var(--color-primary-300)]',
    inactive: 'text-[var(--color-text-secondary)] hover:bg-[var(--color-secondary-100)] dark:hover:bg-[var(--color-secondary-800)]',
  },
  pills: {
    container: 'flex gap-1 bg-[var(--color-secondary-100)] dark:bg-[var(--color-secondary-800)] p-1 rounded-lg',
    trigger: 'py-2 px-4 text-sm font-medium rounded-md transition-all',
    active: 'bg-[var(--color-bg-primary)] text-[var(--color-primary-600)] shadow-sm',
    inactive: 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]',
  },
};

const Tabs = forwardRef<HTMLDivElement, TabsProps>(
  (
    {
      tabs,
      activeTab,
      onChange,
      variant = 'line',
      orientation = 'horizontal',
      fullWidth = false,
      className,
      testId,
      ...props
    },
    ref
  ) => {
    const tabsRef = useRef<HTMLDivElement>(null);
    const [focusedIndex, setFocusedIndex] = useState(
      tabs.findIndex((tab) => tab.id === activeTab)
    );

    const styles = variantStyles[variant];

    const handleKeyDown = useCallback(
      (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
        let newIndex = focusedIndex;
        const enabledTabs = tabs.filter((tab) => !tab.disabled);

        switch (event.key) {
          case orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown':
            event.preventDefault();
            newIndex = (focusedIndex + 1) % tabs.length;
            while (tabs[newIndex].disabled && newIndex !== focusedIndex) {
              newIndex = (newIndex + 1) % tabs.length;
            }
            break;
          case orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp':
            event.preventDefault();
            newIndex = (focusedIndex - 1 + tabs.length) % tabs.length;
            while (tabs[newIndex].disabled && newIndex !== focusedIndex) {
              newIndex = (newIndex - 1 + tabs.length) % tabs.length;
            }
            break;
          case 'Home':
            event.preventDefault();
            newIndex = tabs.findIndex((tab) => !tab.disabled);
            break;
          case 'End':
            event.preventDefault();
            newIndex = tabs.length - 1 - [...tabs].reverse().findIndex((tab) => !tab.disabled);
            break;
          case 'Enter':
          case ' ':
            event.preventDefault();
            if (!tabs[index].disabled) {
              onChange(tabs[index].id);
            }
            return;
          default:
            return;
        }

        setFocusedIndex(newIndex);
        const tabElements = tabsRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
        tabElements?.[newIndex]?.focus();
      },
      [focusedIndex, orientation, tabs, onChange]
    );

    const handleClick = (tabId: string, disabled: boolean) => {
      if (!disabled) {
        onChange(tabId);
      }
    };

    return (
      <div
        ref={ref}
        data-testid={testId}
        className={cn(className)}
        {...props}
      >
        <div
          ref={tabsRef}
          role="tablist"
          aria-orientation={orientation}
          className={cn(
            styles.container,
            orientation === 'vertical' && 'flex-col',
            fullWidth && 'w-full'
          )}
        >
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              aria-disabled={tab.disabled}
              tabIndex={activeTab === tab.id ? 0 : -1}
              disabled={tab.disabled === true}
              onClick={() => handleClick(tab.id, tab.disabled === true)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onFocus={() => setFocusedIndex(index)}
              className={cn(
                styles.trigger,
                activeTab === tab.id ? styles.active : styles.inactive,
                tab.disabled && 'opacity-50 cursor-not-allowed',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2',
                orientation === 'vertical' && 'w-full text-left',
                fullWidth && 'flex-1'
              )}
            >
              {tab.icon && <span className="mr-2 flex-shrink-0">{tab.icon}</span>}
              {tab.label}
              {tab.badge !== undefined && (
                <span className={cn(
                  'ml-2 px-1.5 py-0.5 text-xs font-medium rounded-full',
                  activeTab === tab.id
                    ? 'bg-currentColor/20 text-currentColor'
                    : 'bg-[var(--color-secondary-200)] text-[var(--color-text-secondary)] dark:bg-[var(--color-secondary-700)]'
                )}>
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    );
  }
);
Tabs.displayName = 'Tabs';

const TabPanel = forwardRef<HTMLDivElement, TabPanelProps>(
  ({ tabId, activeTab, children, className, testId, ...props }, ref) => {
    if (activeTab !== tabId) return null;

    return (
      <div
        ref={ref}
        role="tabpanel"
        id={`panel-${tabId}`}
        aria-labelledby={`tab-${tabId}`}
        data-testid={testId}
        className={cn('animate-in fade-in', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);
TabPanel.displayName = 'TabPanel';

export { Tabs, TabPanel };
export type { TabsProps, TabItem, TabPanelProps };