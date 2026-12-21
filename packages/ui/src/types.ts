// Shared types for UI components

import type React from 'react';

/** Common component props */
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
  testId?: string;
}

/** Size variants */
export type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Color variants */
export type ColorVariant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'ghost'
  | 'outline';

/** Button variants */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';

/** Input states */
export type InputState = 'default' | 'error' | 'success' | 'disabled';

/** Polymorphic component props */
export type PolymorphicComponentProp<
  C extends React.ElementType,
  Props = {}
> = Props & {
  as?: C;
} & Omit<React.ComponentPropsWithoutRef<C>, keyof Props | 'as'>;

export type PolymorphicRef<C extends React.ElementType> =
  React.ComponentPropsWithRef<C>['ref'];

export type PolymorphicComponentPropWithRef<
  C extends React.ElementType,
  Props = {}
> = PolymorphicComponentProp<C, Props> & { ref?: PolymorphicRef<C> };

/** HTML element props without ref */
export type HTMLProps<T extends HTMLElement> = Omit<
  React.HTMLAttributes<T>,
  'children' | 'className'
>;

/** Forward ref component */
export type ForwardRefComponent<T extends React.ElementType, Props = {}> = (
  props: Props & { children?: React.ReactNode } & { ref?: React.Ref<React.ElementRef<T>> }
) => React.ReactElement | null;