import { useId } from 'react';

interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
  showBadge?: boolean;
}

export function BrandLogo({
  size = 42,
  showWordmark = true,
  showBadge = false,
}: BrandLogoProps) {
  const maskId = useId();
  const width = Math.round(size * 1.2);

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className="inline-flex items-center justify-center rounded-[14px] px-1.5 py-1 transition-transform duration-200 hover:scale-105"
        style={{
          backgroundColor: 'var(--md-surface-container)',
        }}
      >
        <svg
          width={width}
          height={size}
          viewBox="0 0 120 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <mask id={maskId}>
              <rect width="120" height="100" fill="white" />
              <path
                d="M66 53 L56 71 L74 79 C84 82 95 75 95 63 C95 55 88 49 81 51 L75 56 Z"
                fill="black"
                stroke="black"
                strokeWidth="6.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </mask>
          </defs>

          <g mask={`url(#${maskId})`}>
            {/* Closed almond eye contour */}
            <path
              d="M11 51 C27 21, 75 21, 95 51 C75 81, 27 81, 11 51 Z"
              stroke="var(--tv-logo-structure)"
              strokeWidth="5.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Tangential orbital circuit antenna + terminal node */}
            <path
              d="M53 28.5 C74 25, 93 29, 107.5 41.5"
              stroke="var(--tv-logo-structure)"
              strokeWidth="5.2"
              strokeLinecap="round"
            />
            <circle cx="108.5" cy="42.5" r="4" fill="var(--tv-logo-structure)" />

            {/* 4 structural aperture blades */}
            <path
              d="M62.8 47.8 L72.4 64.6 A23.5 23.5 0 0 1 48.3 72.8 Z"
              fill="var(--tv-logo-structure)"
            />
            <path
              d="M51.5 58.7 L32.2 58.7 A23.5 23.5 0 0 1 37.1 33.7 Z"
              fill="var(--tv-logo-structure)"
            />
            <path
              d="M45.2 52.2 L35.6 35.4 A23.5 23.5 0 0 1 59.7 27.2 Z"
              fill="var(--tv-logo-structure)"
            />
            <path
              d="M56.5 41.3 L75.8 41.3 A23.5 23.5 0 0 1 70.9 66.3 Z"
              fill="var(--tv-logo-structure)"
            />

            {/* 2 highlighted Material Expressive accent aperture blades */}
            <path
              d="M47.7 43.5 L57.4 26.7 A23.5 23.5 0 0 1 76.6 43.5 Z"
              fill="var(--tv-logo-accent)"
            />
            <path
              d="M60.3 56.5 L50.6 73.3 A23.5 23.5 0 0 1 31.4 56.5 Z"
              fill="var(--tv-logo-accent)"
            />
          </g>

          {/* Verification shield badge with checkmark */}
          <path
            d="M66 53 L56 71 L74 79 C84 82 95 75 95 63 C95 55 88 49 81 51 L75 56 Z"
            fill="var(--tv-logo-accent)"
          />
          <path
            d="M68.5 66.2 L74.5 72.2 L86.5 58.8"
            stroke="var(--tv-logo-check)"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      {showWordmark && (
        <span className="inline-flex items-center gap-2">
          <span
            className="font-display font-bold tracking-tight"
            style={{
              fontSize: '1.125rem',
              color: 'var(--md-on-surface)',
            }}
          >
            TruthVision
          </span>
          {showBadge && (
            <span
              className="hidden sm:inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--md-tertiary-container)',
                color: 'var(--md-on-tertiary-container)',
              }}
            >
              M3 Expressive
            </span>
          )}
        </span>
      )}
    </span>
  );
}
