import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility function to merge class names with tailwind-merge
 * Handles conflicting Tailwind classes properly
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Creates a variant-based className generator
 */
export function createVariants<T extends Record<string, Record<string, string>>>(
  base: string,
  variants: T
) {
  return (props: Partial<Record<keyof T, string>> = {}) => {
    const variantClasses = Object.entries(props)
      .filter(([_, value]) => value)
      .map(([key, value]) => variants[key as keyof T]?.[value as string])
      .filter(Boolean)
      .join(' ');

    return cn(base, variantClasses);
  };
}