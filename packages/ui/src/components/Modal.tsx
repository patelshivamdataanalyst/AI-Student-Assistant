import React, { forwardRef, useEffect, useCallback, useRef } from 'react';
import { cn } from '../utils/cn';
import type { BaseComponentProps } from '../types';
import { XIcon } from './icons';
import { Button } from './Button';
import { Spinner } from './Spinner';
import { createPortal } from 'react-dom';

interface ModalProps extends BaseComponentProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  showCloseButton?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
  loading?: boolean;
}

const sizeStyles = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-4xl',
};

const Modal = forwardRef<HTMLDivElement, ModalProps>(
  (
    {
      isOpen,
      onClose,
      title,
      description,
      size = 'md',
      showCloseButton = true,
      closeOnOverlayClick = true,
      closeOnEscape = true,
      children,
      footer,
      loading = false,
      className,
      testId,
      ...props
    },
    _ref
  ) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const previousActiveElement = useRef<HTMLElement | null>(null);

    const handleKeyDown = useCallback(
      (event: KeyboardEvent) => {
        if (!closeOnEscape) return;
        if (event.key === 'Escape') {
          onClose();
        }
      },
      [closeOnEscape, onClose]
    );

    const handleOverlayClick = useCallback(
      (event: React.MouseEvent) => {
        if (closeOnOverlayClick && event.target === event.currentTarget) {
          onClose();
        }
      },
      [closeOnOverlayClick, onClose]
    );

    // Focus management
    useEffect(() => {
      if (isOpen) {
        previousActiveElement.current = document.activeElement as HTMLElement;
        document.body.style.overflow = 'hidden';
        // Focus the modal or first focusable element
        setTimeout(() => {
          modalRef.current?.focus();
        }, 0);
      } else {
        document.body.style.overflow = '';
        previousActiveElement.current?.focus();
      }

      return () => {
        document.body.style.overflow = '';
      };
    }, [isOpen]);

    // Keyboard trap
    useEffect(() => {
      if (!isOpen) return;

      const handleTabKey = (event: KeyboardEvent) => {
        if (event.key !== 'Tab') return;

        const focusableElements = modalRef.current?.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );

        if (!focusableElements || focusableElements.length === 0) return;

        const firstElement = focusableElements[0] as HTMLElement;
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

        if (event.shiftKey) {
          if (document.activeElement === firstElement) {
            event.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            event.preventDefault();
            firstElement.focus();
          }
        }
      };

      document.addEventListener('keydown', handleTabKey);
      return () => document.removeEventListener('keydown', handleTabKey);
    }, [isOpen]);

    // Escape key
    useEffect(() => {
      if (!isOpen) return;
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, handleKeyDown]);

    if (!isOpen) return null;

    const modalContent = (
      <div
        className={cn(
          'fixed inset-0 z-[var(--z-modal-backdrop)] flex items-center justify-center',
          'p-4',
          className
        )}
        onClick={handleOverlayClick}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'modal-title' : undefined}
        aria-describedby={description ? 'modal-description' : undefined}
        {...props}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
          aria-hidden="true"
        />

        {/* Modal */}
        <div
          ref={modalRef}
          tabIndex={-1}
          data-testid={testId}
          className={cn(
            'relative w-full bg-[var(--color-bg-primary)] rounded-xl shadow-xl',
            'transform transition-all duration-200',
            'animate-in fade-in zoom-in-95',
            sizeStyles[size]
          )}
        >
          {(title || showCloseButton) && (
            <div className="flex items-start justify-between p-6 border-b border-[var(--color-border-primary)]">
              <div>
                {title && (
                  <h2
                    id="modal-title"
                    className="text-lg font-semibold text-[var(--color-text-primary)]"
                  >
                    {title}
                  </h2>
                )}
                {description && (
                  <p
                    id="modal-description"
                    className="mt-1 text-sm text-[var(--color-text-secondary)]"
                  >
                    {description}
                  </p>
                )}
              </div>
              {showCloseButton && (
                <button
                  type="button"
                  onClick={onClose}
                  className={cn(
                    'p-1 rounded-lg text-[var(--color-text-tertiary)]',
                    'hover:bg-[var(--color-secondary-100)] dark:hover:bg-[var(--color-secondary-800)]',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]',
                    'flex-shrink-0 ml-4'
                  )}
                  aria-label="Close modal"
                >
                  <XIcon className="w-5 h-5" />
                </button>
              )}
            </div>
          )}

          <div className={cn('p-6', !title && !showCloseButton && 'pt-6')}>
            {loading ? (
              <div className="flex items-center justify-center min-h-[100px]">
                <Spinner size="lg" label="Loading" />
              </div>
            ) : (
              children
            )}
          </div>

          {footer && (
            <div className="flex items-center justify-end gap-3 p-6 border-t border-[var(--color-border-primary)]">
              {footer}
            </div>
          )}
        </div>
      </div>
    );

    // Portal to body
    if (typeof document !== 'undefined') {
      return createPortal(modalContent, document.body);
    }

    return null;
  }
);

Modal.displayName = 'Modal';

/** Confirmation Modal */
interface ConfirmModalProps extends Omit<ModalProps, 'children' | 'footer'> {
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'primary';
  onConfirm: () => void;
  loading?: boolean;
}

const ConfirmModal = forwardRef<HTMLDivElement, ConfirmModalProps>(
  (
    {
      message,
      confirmText = 'Confirm',
      cancelText = 'Cancel',
      variant = 'primary',
      onConfirm,
      loading = false,
      ...props
    },
    _ref
  ) => {
    return (
      <Modal
        ref={_ref}
        {...props}
        footer={
          <>
            <Button variant="ghost" onClick={props.onClose} disabled={loading}>
              {cancelText}
            </Button>
            <Button
              variant={variant === 'danger' ? 'danger' : 'primary'}
              onClick={onConfirm}
              loading={loading}
            >
              {confirmText}
            </Button>
          </>
        }
      >
        <p className="text-[var(--color-text-primary)]">{message}</p>
      </Modal>
    );
  }
);
ConfirmModal.displayName = 'ConfirmModal';

export { Modal, ConfirmModal };
export type { ModalProps, ConfirmModalProps };