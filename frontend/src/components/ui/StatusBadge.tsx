import type { CSSProperties, ReactNode } from 'react';

export type StatusTone =
  | 'success'
  | 'warning'
  | 'error'
  | 'accent'
  | 'tertiary'
  | 'loading'
  | 'neutral';

interface StatusBadgeProps {
  tone?: StatusTone;
  size?: 'sm' | 'md';
  showDot?: boolean;
  icon?: ReactNode;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

function getToneStyles(tone: StatusTone): CSSProperties {
  switch (tone) {
    case 'success':
      return {
        backgroundColor: 'var(--status-success-bg)',
        color: 'var(--status-success)',
      };
    case 'warning':
      return {
        backgroundColor: 'var(--status-warning-bg)',
        color: 'var(--status-warning)',
      };
    case 'error':
      return {
        backgroundColor: 'var(--status-error-bg)',
        color: 'var(--status-error)',
      };
    case 'accent':
    case 'loading':
      return {
        backgroundColor: 'var(--md-primary-container)',
        color: 'var(--md-on-primary-container)',
      };
    case 'tertiary':
      return {
        backgroundColor: 'var(--md-tertiary-container)',
        color: 'var(--md-on-tertiary-container)',
      };
    case 'neutral':
      return {
        backgroundColor: 'var(--md-surface-container-high)',
        color: 'var(--md-on-surface-variant)',
      };
  }
}

export function StatusBadge({
  tone = 'neutral',
  size = 'md',
  showDot = false,
  icon,
  className = '',
  style,
  children,
}: StatusBadgeProps) {
  const sizeClass =
    size === 'sm' ? 'px-2.5 py-1 text-[11px] gap-1.5' : 'px-3.5 py-1.5 text-xs gap-2';

  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold leading-none whitespace-nowrap ${sizeClass} ${className}`}
      style={{
        ...getToneStyles(tone),
        ...style,
      }}
    >
      {showDot && (
        <span
          className={`h-2 w-2 rounded-full shrink-0 ${
            tone === 'loading' ? 'animate-pulse' : ''
          }`}
          style={{ backgroundColor: 'currentColor' }}
          aria-hidden="true"
        />
      )}
      {icon && <span className="inline-flex shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}
