import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

interface ExpandableSectionProps {
  id?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  open: boolean;
  onToggle: (nextOpen: boolean) => void;
  variant?: 'primary' | 'secondary';
  headerRight?: ReactNode;
  printExpand?: boolean;
  children: ReactNode;
}

export function ExpandableSection({
  id,
  eyebrow,
  title,
  subtitle,
  open,
  onToggle,
  variant = 'primary',
  headerRight,
  printExpand = false,
  children,
}: ExpandableSectionProps) {
  const isSecondary = variant === 'secondary';

  return (
    <div
      id={id}
      className="overflow-hidden transition-colors duration-200"
      style={{
        backgroundColor: open
          ? isSecondary
            ? 'var(--md-surface-container)'
            : 'var(--md-surface-container-low)'
          : isSecondary
            ? 'var(--md-surface-container-low)'
            : 'var(--md-surface-container-lowest)',
        borderRadius: isSecondary ? '20px' : '28px',
        border: '1px solid color-mix(in srgb, var(--md-outline-variant) 55%, transparent)',
        boxShadow: isSecondary ? 'none' : 'var(--md-shadow-sm)',
      }}
    >
      <button
        type="button"
        onClick={() => onToggle(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left cursor-pointer transition-colors hover:bg-[var(--md-surface-container)]/60"
        style={{
          backgroundColor: 'transparent',
          border: 'none',
          color: 'var(--md-on-surface)',
        }}
      >
        <div className="min-w-0 space-y-1">
          {eyebrow && (
            <span
              className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--md-tertiary-container)',
                color: 'var(--md-on-tertiary-container)',
              }}
            >
              {eyebrow}
            </span>
          )}
          <div className="font-display font-semibold text-base sm:text-lg leading-snug">
            {title}
          </div>
          {subtitle && (
            <div
              className="text-xs sm:text-sm"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              {subtitle}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {headerRight}
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full transition-colors"
            style={{
              backgroundColor: open
                ? 'var(--md-primary-container)'
                : 'var(--md-surface-container-high)',
              color: open
                ? 'var(--md-on-primary-container)'
                : 'var(--md-on-surface-variant)',
            }}
          >
            <ChevronDown
              size={18}
              className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
            />
          </span>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className={`overflow-hidden ${printExpand ? 'print-expand' : ''}`}
          >
            <div
              className="px-5 pb-5 pt-2 sm:px-6 sm:pb-6"
              style={{
                borderTop:
                  '1px solid color-mix(in srgb, var(--md-outline-variant) 45%, transparent)',
              }}
            >
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
