import type { CSSProperties } from 'react';

interface CircularProgressProps {
  value: number | null;
  size?: number;
  strokeWidth?: number;
  tone?: 'primary' | 'tertiary' | 'warning';
  centerLabel?: string;
  subLabel?: string;
}

export function CircularProgress({
  value,
  size = 136,
  strokeWidth = 11,
  tone = 'primary',
  centerLabel,
  subLabel,
}: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped =
    value !== null ? Math.max(0, Math.min(100, value)) : null;
  const dashOffset =
    clamped !== null
      ? circumference - (clamped / 100) * circumference
      : circumference * 0.68;

  const strokeColor =
    tone === 'tertiary'
      ? 'var(--md-tertiary)'
      : tone === 'warning'
        ? 'var(--status-warning)'
        : 'var(--md-primary)';

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={clamped ?? undefined}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className={clamped === null ? 'tv-spin-slow' : '-rotate-90'}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--md-surface-container-highest)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: 'stroke-dashoffset 600ms cubic-bezier(0.38, 1.21, 0.22, 1)',
          }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {centerLabel && (
          <span className="font-display font-bold text-2xl tracking-tight">
            {centerLabel}
          </span>
        )}
        {subLabel && (
          <span
            className="text-[11px] font-medium uppercase tracking-wider mt-0.5"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            {subLabel}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Signature Material 3 Expressive Wavy Linear Progress Bar.
 * Renders an animated sine-wave active track + rounded inactive track.
 */
export function WavyProgressBar({
  value,
  height = 14,
  indeterminate = false,
}: {
  value: number | null;
  height?: number;
  indeterminate?: boolean;
}) {
  const clamped =
    indeterminate || value === null
      ? 55
      : Math.max(4, Math.min(100, value));

  // Build repeating SVG sine wave path
  const wavePath =
    'M 0 8 Q 6 2, 12 8 T 24 8 T 36 8 T 48 8 T 60 8 T 72 8 T 84 8 T 96 8';

  return (
    <div
      className="relative w-full overflow-hidden rounded-full flex items-center"
      style={{
        height: Math.max(16, height),
        backgroundColor: 'var(--md-surface-container-highest)',
      }}
      role="progressbar"
      aria-valuenow={indeterminate ? undefined : value ?? undefined}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full overflow-hidden rounded-full flex items-center transition-[width] duration-500"
        style={{
          width: `${clamped}%`,
          backgroundColor: 'var(--md-primary-container)',
        }}
      >
        <svg
          viewBox="0 0 96 16"
          preserveAspectRatio="none"
          className="h-full w-[192px] shrink-0 m3e-wave-animate"
          style={{ width: '200%' }}
        >
          <path
            d={`${wavePath} T 108 8 T 120 8 T 132 8 T 144 8 T 156 8 T 168 8 T 180 8 T 192 8`}
            fill="none"
            stroke="var(--md-primary)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

export function ProgressBar({
  value,
  height = 12,
  tone = 'primary',
}: {
  value: number;
  height?: number;
  tone?: 'primary' | 'warning' | 'error';
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const fill =
    tone === 'error'
      ? 'var(--status-error)'
      : tone === 'warning'
        ? 'var(--status-warning)'
        : 'var(--md-primary)';

  return (
    <div
      className="w-full overflow-hidden rounded-full"
      style={{
        height,
        backgroundColor: 'var(--md-surface-container-highest)',
      }}
    >
      <div
        className="h-full rounded-full transition-[width] duration-500"
        style={{
          width: `${clamped}%`,
          backgroundColor: fill,
        }}
      />
    </div>
  );
}

export function Skeleton({
  className = '',
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`animate-pulse rounded-full ${className}`}
      style={{
        backgroundColor: 'var(--md-surface-container-highest)',
        ...style,
      }}
      aria-hidden="true"
    />
  );
}
