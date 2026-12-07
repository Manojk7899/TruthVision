import { ShieldCheck } from 'lucide-react';
import { StatusBadge } from './ui/StatusBadge';

interface Point {
  x: number;
  y: number;
  group: 'a' | 'b' | 'c';
}

const LANDMARKS: Point[] = [
  { x: 280, y: 72, group: 'a' },
  { x: 280, y: 108, group: 'a' },
  { x: 234, y: 114, group: 'a' },
  { x: 326, y: 114, group: 'a' },
  { x: 228, y: 148, group: 'a' },
  { x: 266, y: 146, group: 'a' },
  { x: 294, y: 146, group: 'a' },
  { x: 332, y: 148, group: 'a' },

  { x: 248, y: 161, group: 'b' },
  { x: 312, y: 161, group: 'b' },
  { x: 208, y: 168, group: 'b' },
  { x: 352, y: 168, group: 'b' },
  { x: 280, y: 164, group: 'b' },
  { x: 280, y: 198, group: 'b' },
  { x: 236, y: 192, group: 'b' },
  { x: 324, y: 192, group: 'b' },
  { x: 266, y: 202, group: 'b' },
  { x: 294, y: 202, group: 'b' },

  { x: 222, y: 226, group: 'c' },
  { x: 338, y: 226, group: 'c' },
  { x: 256, y: 230, group: 'c' },
  { x: 304, y: 230, group: 'c' },
  { x: 280, y: 234, group: 'c' },
  { x: 250, y: 258, group: 'c' },
  { x: 310, y: 258, group: 'c' },
  { x: 280, y: 276, group: 'c' },
];

const MESH_EDGES: [number, number][] = [
  [0, 2], [0, 1], [0, 3],
  [2, 1], [1, 3],
  [2, 4], [2, 5], [1, 5], [1, 6], [3, 6], [3, 7],
  [4, 5], [5, 12], [6, 12], [6, 7],

  [4, 10], [4, 8], [5, 8], [8, 10], [8, 14], [5, 12],
  [7, 11], [7, 9], [6, 9], [9, 11], [9, 15],
  [10, 14], [11, 15],

  [12, 13], [12, 16], [12, 17],
  [8, 16], [9, 17],
  [14, 16], [15, 17], [16, 13], [17, 13],

  [10, 18], [14, 18], [14, 20], [16, 20], [13, 22], [16, 22], [17, 22],
  [11, 19], [15, 19], [15, 21], [17, 21],
  [18, 20], [20, 22], [22, 21], [21, 19],
  [18, 23], [20, 23], [22, 23], [22, 24], [21, 24], [19, 24],
  [23, 25], [22, 25], [24, 25],
];

export function HeroPreview() {
  const landmarksA = LANDMARKS.filter((p) => p.group === 'a');
  const landmarksB = LANDMARKS.filter((p) => p.group === 'b');
  const landmarksC = LANDMARKS.filter((p) => p.group === 'c');

  return (
    <div
      className="relative p-3 sm:p-4"
      style={{
        backgroundColor: 'var(--md-surface-container)',
        borderRadius: '36px',
        boxShadow: 'var(--md-shadow-md)',
      }}
      aria-label="Facial landmark and mesh analysis visualization"
    >
      {/* Viewport */}
      <div
        className="relative overflow-hidden rounded-[26px] aspect-[14/9] w-full flex items-center justify-center"
        style={{
          backgroundColor: '#0A100E',
        }}
      >
        <svg
          className="h-full w-full block"
          viewBox="0 0 560 360"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="Abstract human facial silhouette with progressive landmark detection and mesh triangulation"
        >
          <defs>
            <linearGradient id="tv-m3e-sweep-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--md-primary)" stopOpacity="0" />
              <stop offset="75%" stopColor="var(--md-primary)" stopOpacity="0.18" />
              <stop offset="100%" stopColor="var(--md-primary-container)" stopOpacity="0.65" />
            </linearGradient>
          </defs>

          <g stroke="rgba(255,255,255,0.06)" strokeWidth="0.75">
            <line x1="140" y1="0" x2="140" y2="360" />
            <line x1="280" y1="0" x2="280" y2="360" />
            <line x1="420" y1="0" x2="420" y2="360" />
            <line x1="0" y1="90" x2="560" y2="90" />
            <line x1="0" y1="180" x2="560" y2="180" />
            <line x1="0" y1="270" x2="560" y2="270" />
          </g>

          <path
            d="M24 38 V24 H38 M522 24 H536 V38 M24 322 V336 H38 M522 336 H536 V322"
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1.2"
          />

          <g className="tv-face-silhouette" fill="none">
            <path
              d="M 280 72 C 322 72 346 92 350 132 C 352 152 353 164 352 174 C 349 196 344 214 338 226 C 328 244 316 256 302 266 C 292 273 286 276 280 276 C 274 276 268 273 258 266 C 244 256 232 244 222 226 C 216 214 211 196 208 174 C 207 164 208 152 210 132 C 214 92 238 72 280 72 Z"
              fill="rgba(255,255,255,0.04)"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.2"
            />
            <path
              d="M 228 148 Q 247 139 266 146 M 294 146 Q 313 139 332 148"
              stroke="rgba(255,255,255,0.34)"
              strokeWidth="1"
              strokeLinecap="round"
            />
            <path
              d="M 232 162 Q 248 154 264 162 Q 248 168 232 162 Z M 296 162 Q 312 154 328 162 Q 312 168 296 162 Z"
              stroke="rgba(255,255,255,0.34)"
              strokeWidth="0.95"
            />
            <path
              d="M 280 144 L 280 198 M 266 202 Q 280 207 294 202"
              stroke="rgba(255,255,255,0.34)"
              strokeWidth="0.95"
              strokeLinecap="round"
            />
            <path
              d="M 256 230 Q 280 226 304 230 M 260 232 Q 280 240 300 232"
              stroke="rgba(255,255,255,0.34)"
              strokeWidth="0.95"
              strokeLinecap="round"
            />
          </g>

          <g className="tv-face-region-a">
            <polygon
              points="228,148 266,146 280,164 236,192 208,168"
              fill="var(--md-primary-container)"
              fillOpacity="0.18"
              stroke="var(--md-primary-container)"
              strokeOpacity="0.65"
              strokeWidth="1"
            />
            <polygon
              points="294,146 332,148 352,168 324,192 280,164"
              fill="var(--md-primary-container)"
              fillOpacity="0.18"
              stroke="var(--md-primary-container)"
              strokeOpacity="0.65"
              strokeWidth="1"
            />
          </g>

          <g className="tv-face-region-b">
            <polygon
              points="236,192 266,202 280,198 294,202 324,192 304,230 280,234 256,230"
              fill="var(--md-tertiary-container)"
              fillOpacity="0.2"
              stroke="var(--md-tertiary-container)"
              strokeOpacity="0.7"
              strokeWidth="1"
            />
          </g>

          <g className="tv-face-region-c">
            <polygon
              points="222,226 256,230 280,234 304,230 338,226 310,258 280,276 250,258"
              fill="var(--md-primary-container)"
              fillOpacity="0.18"
              stroke="var(--md-primary-container)"
              strokeOpacity="0.65"
              strokeWidth="1"
            />
          </g>

          <g
            className="tv-face-mesh"
            stroke="var(--md-primary-container)"
            strokeWidth="0.8"
            fill="none"
          >
            {MESH_EDGES.map(([a, b], idx) => (
              <line
                key={idx}
                x1={LANDMARKS[a].x}
                y1={LANDMARKS[a].y}
                x2={LANDMARKS[b].x}
                y2={LANDMARKS[b].y}
              />
            ))}
          </g>

          <g className="tv-face-landmarks-a" fill="var(--md-primary-container)">
            {landmarksA.map((pt, idx) => (
              <circle key={`a-${idx}`} cx={pt.x} cy={pt.y} r="2.2" />
            ))}
          </g>
          <g className="tv-face-landmarks-b" fill="var(--md-tertiary-container)">
            {landmarksB.map((pt, idx) => (
              <circle key={`b-${idx}`} cx={pt.x} cy={pt.y} r="2.2" />
            ))}
          </g>
          <g className="tv-face-landmarks-c" fill="var(--md-primary-container)">
            {landmarksC.map((pt, idx) => (
              <circle key={`c-${idx}`} cx={pt.x} cy={pt.y} r="2.2" />
            ))}
          </g>

          <g className="tv-face-sweep">
            <rect
              x="164"
              y="-18"
              width="232"
              height="18"
              fill="url(#tv-m3e-sweep-grad)"
            />
            <line
              x1="164"
              y1="0"
              x2="396"
              y2="0"
              stroke="var(--md-primary-container)"
              strokeOpacity="0.85"
              strokeWidth="1.2"
            />
          </g>
        </svg>

        <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-2 pointer-events-none">
          <StatusBadge tone="accent" size="sm" showDot>
            Temporal-Spatial Scan
          </StatusBadge>
        </div>
      </div>

      {/* Expressive Summary Strip below preview */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-2 py-1">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <ShieldCheck size={16} style={{ color: 'var(--md-primary)' }} />
          <span>Ephemeral Client-Side Frame Preview</span>
        </div>
        <span
          className="font-mono text-xs"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          MP4 · MOV · AVI · WebM
        </span>
      </div>
    </div>
  );
}
