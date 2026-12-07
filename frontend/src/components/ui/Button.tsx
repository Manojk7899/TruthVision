import { useEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

export type ButtonVariant =
  | 'filled'
  | 'tonal'
  | 'elevated'
  | 'outlined'
  | 'text'
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost';

export type ButtonSize = 'sm' | 'md' | 'lg';

interface SharedButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  className?: string;
}

function normalizeVariant(variant: ButtonVariant): 'filled' | 'tonal' | 'elevated' | 'outlined' | 'text' {
  switch (variant) {
    case 'primary':
    case 'filled':
      return 'filled';
    case 'secondary':
    case 'tonal':
      return 'tonal';
    case 'elevated':
      return 'elevated';
    case 'outline':
    case 'outlined':
      return 'outlined';
    case 'ghost':
    case 'text':
      return 'text';
  }
}

function getButtonStyles(variant: ButtonVariant): CSSProperties {
  const v = normalizeVariant(variant);
  switch (v) {
    case 'filled':
      return {
        backgroundColor: 'var(--md-primary)',
        color: 'var(--md-on-primary)',
        border: '1px solid transparent',
        boxShadow: 'var(--md-shadow-sm)',
      };
    case 'tonal':
      return {
        backgroundColor: 'var(--md-secondary-container)',
        color: 'var(--md-on-secondary-container)',
        border: '1px solid transparent',
      };
    case 'elevated':
      return {
        backgroundColor: 'var(--md-surface-container-low)',
        color: 'var(--md-primary)',
        border: '1px solid color-mix(in srgb, var(--md-outline-variant) 50%, transparent)',
        boxShadow: 'var(--md-shadow-sm)',
      };
    case 'outlined':
      return {
        backgroundColor: 'transparent',
        color: 'var(--md-on-surface)',
        border: '1.5px solid var(--md-outline-variant)',
      };
    case 'text':
      return {
        backgroundColor: 'transparent',
        color: 'var(--md-on-surface-variant)',
        border: '1px solid transparent',
      };
  }
}

function getSizeClasses(size: ButtonSize): string {
  switch (size) {
    case 'sm':
      return 'h-9 px-4 text-xs gap-1.5';
    case 'md':
      return 'h-11 px-5 text-sm gap-2';
    case 'lg':
      return 'h-[52px] px-7 text-[15px] gap-2.5';
  }
}

export interface ButtonProps
  extends SharedButtonProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children: ReactNode;
}

export function Button({
  variant = 'filled',
  size = 'md',
  fullWidth = false,
  leftIcon,
  rightIcon,
  className = '',
  style,
  type = 'button',
  disabled,
  children,
  ...rest
}: ButtonProps) {
  const v = normalizeVariant(variant);
  const hoverClass =
    v === 'filled'
      ? 'hover:brightness-110 hover:shadow-md'
      : v === 'tonal'
        ? 'hover:brightness-95 dark:hover:brightness-110'
        : v === 'elevated'
          ? 'hover:bg-[var(--md-surface-container)]'
          : v === 'outlined'
            ? 'hover:bg-[var(--md-surface-container)] hover:border-[var(--md-outline)]'
            : 'hover:bg-[var(--md-surface-container)] hover:text-[var(--md-on-surface)]';

  return (
    <button
      type={type}
      disabled={disabled}
      className={`m3e-morph-pill inline-flex items-center justify-center font-semibold cursor-pointer no-underline whitespace-nowrap select-none disabled:opacity-45 disabled:cursor-not-allowed ${getSizeClasses(
        size
      )} ${fullWidth ? 'w-full' : ''} ${hoverClass} ${className}`}
      style={{
        ...getButtonStyles(variant),
        ...style,
      }}
      {...rest}
    >
      {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
    </button>
  );
}

export interface ButtonLinkProps extends SharedButtonProps, LinkProps {
  children: ReactNode;
}

export function ButtonLink({
  variant = 'filled',
  size = 'md',
  fullWidth = false,
  leftIcon,
  rightIcon,
  className = '',
  style,
  children,
  ...rest
}: ButtonLinkProps) {
  const v = normalizeVariant(variant);
  const hoverClass =
    v === 'filled'
      ? 'hover:brightness-110 hover:shadow-md'
      : v === 'tonal'
        ? 'hover:brightness-95 dark:hover:brightness-110'
        : 'hover:bg-[var(--md-surface-container)]';

  return (
    <Link
      className={`m3e-morph-pill inline-flex items-center justify-center font-semibold cursor-pointer no-underline whitespace-nowrap select-none ${getSizeClasses(
        size
      )} ${fullWidth ? 'w-full' : ''} ${hoverClass} ${className}`}
      style={{
        ...getButtonStyles(variant),
        ...style,
      }}
      {...rest}
    >
      {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
    </Link>
  );
}

export interface SplitButtonAction {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
}

/**
 * Signature Material 3 Expressive Split Button:
 * Connected primary pill + secondary rounded trigger for related actions.
 */
export function SplitButton({
  primaryLabel,
  primaryIcon,
  onPrimaryClick,
  menuActions,
}: {
  primaryLabel: string;
  primaryIcon?: ReactNode;
  onPrimaryClick: () => void;
  menuActions: SplitButtonAction[];
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-flex items-center gap-[3px]">
      <button
        type="button"
        onClick={onPrimaryClick}
        className="inline-flex items-center gap-2 h-11 pl-5 pr-4 text-sm font-semibold cursor-pointer transition-all hover:brightness-110 active:scale-[0.98]"
        style={{
          backgroundColor: 'var(--md-secondary-container)',
          color: 'var(--md-on-secondary-container)',
          border: 'none',
          borderTopLeftRadius: '9999px',
          borderBottomLeftRadius: '9999px',
          borderTopRightRadius: '8px',
          borderBottomRightRadius: '8px',
        }}
      >
        {primaryIcon}
        <span>{primaryLabel}</span>
      </button>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="More report export options"
        className="inline-flex items-center justify-center h-11 w-10 cursor-pointer transition-all hover:brightness-95 active:scale-[0.96]"
        style={{
          backgroundColor: 'var(--md-secondary-container)',
          color: 'var(--md-on-secondary-container)',
          border: 'none',
          borderTopLeftRadius: '8px',
          borderBottomLeftRadius: '8px',
          borderTopRightRadius: open ? '16px' : '9999px',
          borderBottomRightRadius: open ? '16px' : '9999px',
        }}
      >
        <ChevronDown
          size={16}
          className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] z-30 min-w-[210px] p-1.5"
          style={{
            backgroundColor: 'var(--md-surface-container-high)',
            borderRadius: '20px',
            boxShadow: 'var(--md-shadow-lg)',
            border: '1px solid color-mix(in srgb, var(--md-outline-variant) 60%, transparent)',
          }}
        >
          {menuActions.map((action, idx) => (
            <button
              key={idx}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                action.onClick();
              }}
              className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-medium rounded-[14px] cursor-pointer transition-colors hover:bg-[var(--md-surface-container-highest)]"
              style={{
                backgroundColor: 'transparent',
                border: 'none',
                color: 'var(--md-on-surface)',
              }}
            >
              {action.icon && (
                <span style={{ color: 'var(--md-primary)' }}>{action.icon}</span>
              )}
              <span>{action.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
