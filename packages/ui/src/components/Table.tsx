import React, { forwardRef, useState, useMemo, useRef, useEffect } from 'react';
import { cn } from '../utils/cn';
import type { BaseComponentProps } from '../types';

interface Column<T> {
  key: string;
  header: string;
  accessor: (row: T) => React.ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  render?: (value: React.ReactNode, row: T) => React.ReactNode;
}

interface TableProps<T> extends BaseComponentProps {
  columns: Column<T>[];
  data: T[];
  keyAccessor: (row: T) => string;
  selectable?: boolean;
  onSelectionChange?: (selectedKeys: string[]) => void;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  onSort?: (key: string, order: 'asc' | 'desc') => void;
  loading?: boolean;
  emptyMessage?: string;
  striped?: boolean;
  hoverable?: boolean;
  bordered?: boolean;
  compact?: boolean;
}

const alignStyles = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

const ChevronUpIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <polyline points="18 15 12 9 6 15" />
  </svg>
);

const ChevronDownIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const Checkbox = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { indeterminate?: boolean }>(
  ({ indeterminate, className, ...props }, ref) => {
    const checkboxRef = useRef<HTMLInputElement | null>(null);
    useEffect(() => {
      if (checkboxRef.current) {
        checkboxRef.current.indeterminate = indeterminate ?? false;
      }
    }, [indeterminate]);
    
    const setRef = (node: HTMLInputElement | null) => {
      checkboxRef.current = node;
      if (ref) {
        if (typeof ref === 'function') {
          ref(node);
        } else {
          ref.current = node;
        }
      }
    };

    return (
      <input
        ref={setRef}
        type="checkbox"
        className={cn(
          'w-4 h-4 rounded border-[var(--color-border-primary)]',
          'text-[var(--color-primary-600)] focus:ring-[var(--color-primary-500)]',
          'disabled:opacity-50',
          className
        )}
        {...props}
      />
    );
  }
);
Checkbox.displayName = 'Checkbox';

const Spinner = ({ size = 'md', label = 'Loading' }: { size?: 'sm' | 'md' | 'lg'; label?: string }) => {
  const sizeStyles = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };
  return (
    <div className="inline-flex items-center justify-center" role="status" aria-live="polite">
      <svg
        className={cn('animate-spin', sizeStyles[size])}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  );
};

const Skeleton = ({ variant = 'text', width, height, animation = 'pulse' }: { variant?: 'text' | 'rectangular'; width?: string | number; height?: string | number; animation?: 'pulse' | 'wave' | 'none' }) => {
  return (
    <div
      className={cn(
        'bg-[var(--color-secondary-200)] dark:bg-[var(--color-secondary-700)]',
        'rounded',
        'overflow-hidden',
        animation === 'pulse' && 'animate-pulse',
        animation === 'wave' && 'animate-wave'
      )}
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
      } as React.CSSProperties}
    />
  );
};

function Table<T>({
  columns,
  data,
  keyAccessor,
  selectable = false,
  onSelectionChange,
  sortBy,
  sortOrder,
  onSort,
  loading = false,
  emptyMessage = 'No data available',
  striped = false,
  hoverable = true,
  bordered = true,
  compact = false,
  className,
  testId,
  ...props
}: TableProps<T>) {
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [selectAll, setSelectAll] = useState(false);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allKeys = new Set(data.map(keyAccessor));
      setSelectedKeys(allKeys);
      setSelectAll(true);
    } else {
      setSelectedKeys(new Set());
      setSelectAll(false);
    }
    onSelectionChange?.(Array.from(selectedKeys));
  };

  const handleRowSelect = (key: string, checked: boolean) => {
    const newSelected = new Set(selectedKeys);
    if (checked) {
      newSelected.add(key);
    } else {
      newSelected.delete(key);
    }
    setSelectedKeys(newSelected);
    setSelectAll(newSelected.size === data.length && data.length > 0);
    onSelectionChange?.(Array.from(newSelected));
  };

  const handleSort = (key: string) => {
    if (!onSort) return;
    if (sortBy === key) {
      onSort(key, sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      onSort(key, 'asc');
    }
  };

  const sortedData = useMemo(() => {
    if (!sortBy || !onSort) return data;
    return [...data].sort((a, b) => {
      const aVal = columns.find((c) => c.key === sortBy)?.accessor(a);
      const bVal = columns.find((c) => c.key === sortBy)?.accessor(b);
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      const comparison = String(aVal).localeCompare(String(bVal));
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [data, sortBy, sortOrder, columns]);

  if (loading) {
    return (
      <div className="relative" data-testid={testId}>
        <div className="overflow-x-auto">
          <table className="w-full" role="grid" aria-busy="true">
            <thead>
              <tr>
                {selectable && <th className="w-12" scope="col" />}
                {columns.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className={cn(
                      'px-4 py-3 text-sm font-semibold text-[var(--color-text-secondary)]',
                      'bg-[var(--color-bg-secondary)]',
                      alignStyles[column.align || 'left'],
                      bordered && 'border-b border-[var(--color-border-primary)]'
                    )}
                    style={{ width: column.width }}
                  >
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className={cn(striped && i % 2 === 1 && 'bg-[var(--color-bg-secondary)]')}>
                  {selectable && <td className="px-4 py-3" />}
                  {columns.map((column) => (
                    <td key={column.key} className={cn('px-4 py-3', alignStyles[column.align || 'left'], bordered && 'border-b border-[var(--color-border-primary)]')}>
                      <Skeleton variant="text" width="60%" animation="pulse" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="absolute inset-0 flex items-center justify-center bg-[var(--color-bg-primary)]/80">
          <Spinner size="lg" label="Loading" />
        </div>
      </div>
    );
  }

  return (
    <div className={cn('overflow-x-auto', className)} data-testid={testId}>
      <table className="w-full" role="grid">
        <thead>
          <tr>
            {selectable && (
              <th scope="col" className="w-12 px-4 py-3">
                <Checkbox
                  checked={selectAll}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  aria-label="Select all rows"
                />
              </th>
            )}
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  'px-4 py-3 text-sm font-semibold text-[var(--color-text-secondary)]',
                  'bg-[var(--color-bg-secondary)]',
                  alignStyles[column.align || 'left'],
                  bordered && 'border-b border-[var(--color-border-primary)]',
                  column.sortable && 'cursor-pointer select-none hover:bg-[var(--color-secondary-200)] dark:hover:bg-[var(--color-secondary-700)]'
                )}
                style={{ width: column.width }}
                onClick={() => column.sortable && handleSort(column.key)}
              >
                <div className="flex items-center gap-1">
                  {column.header}
                  {column.sortable && (
                    <span className="flex flex-col -space-y-1">
                      {sortBy === column.key && sortOrder === 'asc' ? (
                        <ChevronUpIcon className="w-4 h-4 text-[var(--color-primary-600)]" />
                      ) : (
                        <ChevronUpIcon className="w-4 h-4 text-[var(--color-text-tertiary)]" />
                      )}
                      {sortBy === column.key && sortOrder === 'desc' ? (
                        <ChevronDownIcon className="w-4 h-4 text-[var(--color-primary-600)]" />
                      ) : (
                        <ChevronDownIcon className="w-4 h-4 text-[var(--color-text-tertiary)]" />
                      )}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedData.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (selectable ? 1 : 0)}
                className="px-4 py-8 text-center text-[var(--color-text-tertiary)]"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            sortedData.map((row, rowIndex) => {
              const rowKey = keyAccessor(row);
              const isSelected = selectedKeys.has(rowKey);

              return (
                <tr
                  key={rowKey}
                  className={cn(
                    'transition-colors',
                    hoverable && 'hover:bg-[var(--color-secondary-50)] dark:hover:bg-[var(--color-secondary-800)/50]',
                    striped && rowIndex % 2 === 1 && 'bg-[var(--color-bg-secondary)]',
                    isSelected && 'bg-[var(--color-primary-50)] dark:bg-[var(--color-primary-900)/20]',
                    bordered && 'border-b border-[var(--color-border-primary)]'
                  )}
                >
                  {selectable && (
                    <td className="px-4 py-3">
                      <Checkbox
                        checked={isSelected}
                        onChange={(e) => handleRowSelect(rowKey, e.target.checked)}
                        aria-label={`Select row ${rowKey}`}
                      />
                    </td>
                  )}
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cn(
                        'px-4 py-3 text-sm text-[var(--color-text-primary)]',
                        alignStyles[column.align || 'left'],
                        bordered && 'border-b border-[var(--color-border-primary)]',
                        compact && 'py-2'
                      )}
                    >
                      {column.render
                        ? column.render(column.accessor(row), row)
                        : column.accessor(row)}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

Table.displayName = 'Table';

export { Table };
export type { TableProps, Column };