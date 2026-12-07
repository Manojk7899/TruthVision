import type { CSSProperties, ReactNode } from 'react';

interface ScallopBadgeProps {
  children?: ReactNode;
  size?: number;
  fill?: string;
  color?: string;
  spin?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * Material 3 Expressive 12-lobe "Cookie / Scallop" geometric shape container.
 */
export function ScallopBadge({
  children,
  size = 56,
  fill = 'var(--md-primary-container)',
  color = 'var(--md-on-primary-container)',
  spin = false,
  className = '',
  style,
}: ScallopBadgeProps) {
  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size, color, ...style }}
    >
      <svg
        viewBox="0 0 100 100"
        className={`absolute inset-0 h-full w-full ${spin ? 'm3e-spin-slow' : ''}`}
        aria-hidden="true"
      >
        <path
          fill={fill}
          d="M50 3 C56 3 59 9 64 11 C69 13 75 9 80 14 C85 19 81 25 83 30 C85 35 91 38 91 44 C91 50 85 53 85 58 C85 63 91 66 89 72 C87 78 81 77 77 81 C73 85 74 91 68 93 C62 95 59 89 54 89 C49 89 46 95 40 93 C34 91 35 85 31 81 C27 77 21 78 19 72 C17 66 23 63 23 58 C23 53 17 50 17 44 C17 38 23 35 25 30 C27 25 23 19 28 14 C33 9 39 13 44 11 C49 9 44 3 50 3 Z"
        />
      </svg>
      <div className="relative z-10 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}

/**
 * Material 3 Expressive 4-leaf Clover / Squircle emblem.
 */
export function CloverContainer({
  children,
  size = 48,
  fill = 'var(--md-secondary-container)',
  color = 'var(--md-on-secondary-container)',
  className = '',
}: {
  children?: ReactNode;
  size?: number;
  fill?: string;
  color?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size, color }}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path
          fill={fill}
          d="M50 6 C68 6 76 14 82 20 C88 26 94 32 94 50 C94 68 86 76 80 82 C74 88 68 94 50 94 C32 94 24 86 18 80 C12 74 6 68 6 50 C6 32 14 24 20 18 C26 12 32 6 50 6 Z"
        />
      </svg>
      <div className="relative z-10 flex items-center justify-center">{children}</div>
    </div>
  );
}
