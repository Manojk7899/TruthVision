import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  ariaLabel?: string;
  maxWidthClass?: string;
  headerSlot?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  alignTop?: boolean;
  bodyClassName?: string;
}

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  ariaLabel,
  maxWidthClass = 'max-w-lg',
  headerSlot,
  footer,
  children,
  alignTop = false,
  bodyClassName = 'p-6',
}: ModalProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
          className={`fixed inset-0 z-50 flex justify-center p-4 backdrop-blur-xs ${
            alignTop ? 'items-start pt-16 sm:pt-20' : 'items-center'
          }`}
          style={{
            backgroundColor: 'var(--md-scrim)',
          }}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel ?? title ?? 'Dialog'}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.96 }
            }
            animate={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 8, scale: 0.97 }
            }
            transition={{
              type: 'spring',
              stiffness: 420,
              damping: 32,
              duration: prefersReducedMotion ? 0 : undefined,
            }}
            className={`w-full ${maxWidthClass} overflow-hidden`}
            style={{
              backgroundColor: 'var(--md-surface-container-high)',
              borderRadius: '28px',
              border:
                '1px solid color-mix(in srgb, var(--md-outline-variant) 55%, transparent)',
              boxShadow: 'var(--md-shadow-lg)',
            }}
          >
            {headerSlot ? (
              headerSlot
            ) : title ? (
              <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-3">
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-bold leading-snug">
                    {title}
                  </h3>
                  {subtitle && (
                    <p
                      className="mt-1 text-xs"
                      style={{ color: 'var(--md-on-surface-variant)' }}
                    >
                      {subtitle}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="shrink-0 rounded-full p-2 cursor-pointer transition-colors hover:bg-[var(--md-surface-container-highest)]"
                  style={{
                    color: 'var(--md-on-surface-variant)',
                    backgroundColor: 'transparent',
                    border: 'none',
                  }}
                  aria-label="Close dialog"
                >
                  <X size={18} />
                </button>
              </div>
            ) : null}

            <div className={bodyClassName}>{children}</div>

            {footer && (
              <div
                className="flex flex-wrap items-center justify-end gap-3 px-6 py-4"
                style={{
                  backgroundColor: 'var(--md-surface-container)',
                }}
              >
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
