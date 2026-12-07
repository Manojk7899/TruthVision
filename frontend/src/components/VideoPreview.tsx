import { CheckCircle2, RefreshCw, Trash2 } from 'lucide-react';
import type { VideoFileMetadata } from '../types/analysis';
import { formatDuration, formatFileSize } from '../utils/formatters';
import { Button } from './ui/Button';
import { Skeleton } from './ui/ProgressIndicator';
import { StatusBadge } from './ui/StatusBadge';

interface VideoPreviewProps {
  filename: string;
  previewUrl: string;
  metadata: VideoFileMetadata | null;
  readingMetadata: boolean;
  onReplace: () => void;
  onRemove: () => void;
}

export function VideoPreview({
  filename,
  previewUrl,
  metadata,
  readingMetadata,
  onReplace,
  onRemove,
}: VideoPreviewProps) {
  return (
    <div className="m3e-card-elevated overflow-hidden">
      <div
        className="flex flex-wrap items-center justify-between gap-3 px-6 py-4"
        style={{
          backgroundColor: 'var(--md-surface-container)',
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display font-bold text-base truncate">
            {metadata?.filename ?? filename}
          </span>
          {readingMetadata ? (
            <StatusBadge tone="loading" size="sm" showDot>
              Reading Metadata
            </StatusBadge>
          ) : (
            <StatusBadge
              tone="success"
              size="sm"
              icon={<CheckCircle2 size={12} />}
            >
              Valid Video
            </StatusBadge>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="tonal"
            size="sm"
            onClick={onReplace}
            leftIcon={<RefreshCw size={13} />}
          >
            Replace
          </Button>
          <Button
            variant="text"
            size="sm"
            onClick={onRemove}
            style={{ color: 'var(--status-error)' }}
            leftIcon={<Trash2 size={13} />}
          >
            Remove
          </Button>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        <div
          className="overflow-hidden rounded-[24px] aspect-video"
          style={{
            backgroundColor: '#0A100E',
          }}
        >
          <video
            src={previewUrl}
            controls
            className="h-full w-full object-contain"
            aria-label={`Preview of ${metadata?.filename ?? filename}`}
          />
        </div>

        {readingMetadata || !metadata ? (
          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-3"
            aria-label="Loading video metadata"
          >
            {[0, 1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="rounded-[20px] p-4 space-y-2"
                style={{
                  backgroundColor: 'var(--md-surface-container)',
                }}
              >
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-4 w-24" />
              </div>
            ))}
          </div>
        ) : (
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 m-0">
            {[
              { label: 'File Name', value: metadata.filename },
              { label: 'File Size', value: formatFileSize(metadata.fileSizeBytes) },
              { label: 'Duration', value: formatDuration(metadata.durationSeconds) },
              {
                label: 'Resolution',
                value:
                  metadata.width && metadata.height
                    ? `${metadata.width} × ${metadata.height}`
                    : 'Unavailable',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-[20px] p-4"
                style={{
                  backgroundColor: 'var(--md-surface-container)',
                }}
              >
                <dt
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  {item.label}
                </dt>
                <dd
                  className="mt-1 font-mono text-sm font-semibold truncate m-0"
                  title={item.value}
                >
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}
