import { AlertCircle, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { PROCESSING_STAGES } from '../services/api';
import type { ProcessingState } from '../types/analysis';
import { formatDuration, formatFileSize } from '../utils/formatters';
import { Button } from './ui/Button';
import { CircularProgress, WavyProgressBar } from './ui/ProgressIndicator';
import { StatusBadge } from './ui/StatusBadge';

interface LoadingAnimationProps {
  filename: string;
  fileSizeBytes: number;
  durationSeconds: number | null;
  previewUrl: string | null;
  processingState: ProcessingState;
  errorMessage: string | null;
  onCancel: () => void;
  onRetry: () => void;
  onBackToUpload: () => void;
}

export function LoadingAnimation({
  filename,
  fileSizeBytes,
  durationSeconds,
  previewUrl,
  processingState,
  errorMessage,
  onCancel,
  onRetry,
  onBackToUpload,
}: LoadingAnimationProps) {
  const { stageIndex, statusMessage, progressPercent, supportsProgress, supportsCancel } =
    processingState;

  const overallPercent =
    supportsProgress && progressPercent !== null
      ? progressPercent
      : Math.round(((stageIndex + 1) / PROCESSING_STAGES.length) * 100);

  return (
    <section
      aria-label="Video analysis in progress"
      className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="m3e-card-elevated p-6 sm:p-8 space-y-6">
        <div
          className="flex flex-wrap items-center justify-between gap-3 pb-5"
          style={{
            borderBottom:
              '1px solid color-mix(in srgb, var(--md-outline-variant) 50%, transparent)',
          }}
        >
          <div className="space-y-1">
            <StatusBadge tone="accent" size="sm" showDot>
              TruthVision Analysis Pipeline
            </StatusBadge>
            <h2 className="font-display text-2xl font-bold pt-1">
              {errorMessage ? 'Analysis Interrupted' : 'Analyzing Video Stream'}
            </h2>
          </div>

          <span
            className="rounded-full px-3.5 py-1.5 text-xs font-mono font-medium"
            style={{
              backgroundColor: 'var(--md-surface-container)',
              color: 'var(--md-on-surface-variant)',
            }}
          >
            {filename} · {formatFileSize(fileSizeBytes)} · {formatDuration(durationSeconds)}
          </span>
        </div>

        {errorMessage ? (
          <div className="py-6 space-y-6">
            <div
              className="rounded-[24px] p-5 flex items-start gap-3.5"
              style={{
                backgroundColor: 'var(--status-error-bg)',
                color: 'var(--md-on-surface)',
              }}
              role="alert"
            >
              <AlertCircle
                size={20}
                className="shrink-0 mt-0.5"
                style={{ color: 'var(--status-error)' }}
              />
              <div className="space-y-1">
                <p className="text-sm font-bold">
                  Unable to complete video analysis
                </p>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  {errorMessage}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="filled"
                onClick={onRetry}
                leftIcon={<RotateCcw size={15} />}
              >
                Retry
              </Button>
              <Button variant="text" onClick={onBackToUpload}>
                Back to Upload
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            {/* Left: Video scanner + M3 Expressive Wavy Progress */}
            <div className="lg:col-span-6 space-y-4">
              <div
                className="relative overflow-hidden rounded-[24px] aspect-video flex items-center justify-center"
                style={{
                  backgroundColor: '#0A100E',
                }}
              >
                {previewUrl ? (
                  <video
                    src={previewUrl}
                    muted
                    playsInline
                    className="h-full w-full object-contain opacity-85"
                    aria-label="Uploaded video scanning preview"
                  />
                ) : (
                  <span className="text-xs font-mono text-white/70">
                    VIDEO FRAME BUFFER
                  </span>
                )}

                <div
                  className="tv-scan-line pointer-events-none absolute left-0 right-0 h-[3px]"
                  style={{
                    backgroundColor: 'var(--md-primary-container)',
                    boxShadow: '0 0 14px var(--md-primary)',
                  }}
                />

                <div
                  className="absolute top-3 left-3 rounded-full px-3 py-1 text-[11px] font-mono font-semibold backdrop-blur-md"
                  style={{
                    backgroundColor: 'var(--md-primary-container)',
                    color: 'var(--md-on-primary-container)',
                  }}
                >
                  STAGE {stageIndex + 1} / {PROCESSING_STAGES.length}
                </div>
              </div>

              <div
                className="rounded-[24px] p-5 space-y-4"
                style={{
                  backgroundColor: 'var(--md-surface-container)',
                }}
              >
                <div className="flex items-center gap-4">
                  <CircularProgress
                    value={supportsProgress && progressPercent !== null ? progressPercent : null}
                    size={78}
                    strokeWidth={6}
                    tone="primary"
                    centerLabel={
                      supportsProgress && progressPercent !== null
                        ? `${progressPercent}%`
                        : `${overallPercent}%`
                    }
                  />

                  <div className="min-w-0 space-y-1">
                    <p className="font-display text-base font-bold">
                      {PROCESSING_STAGES[stageIndex]?.label ?? 'Processing'}
                    </p>
                    <p
                      className="text-xs leading-relaxed"
                      style={{ color: 'var(--md-on-surface-variant)' }}
                      aria-live="polite"
                    >
                      {statusMessage}
                    </p>
                  </div>
                </div>

                <WavyProgressBar
                  value={overallPercent}
                  indeterminate={false}
                />
              </div>
            </div>

            {/* Right: 6 expressive pill stage rows */}
            <div className="lg:col-span-6 space-y-3">
              <p
                className="text-xs font-bold uppercase tracking-wider px-1"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                Processing Stages
              </p>

              <ol className="space-y-2.5 list-none p-0 m-0">
                {PROCESSING_STAGES.map((stage, idx) => {
                  const isDone = idx < stageIndex;
                  const isCurrent = idx === stageIndex;
                  return (
                    <li
                      key={stage.id}
                      className="flex items-center justify-between gap-3 px-4 py-3 text-sm transition-all"
                      style={{
                        borderRadius: isCurrent ? '24px' : '16px',
                        backgroundColor: isCurrent
                          ? 'var(--md-primary-container)'
                          : isDone
                            ? 'var(--md-surface-container)'
                            : 'var(--md-surface-container-low)',
                        color: isCurrent
                          ? 'var(--md-on-primary-container)'
                          : isDone
                            ? 'var(--md-on-surface)'
                            : 'var(--md-on-surface-variant)',
                      }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-xs font-bold w-6 shrink-0">
                          0{idx + 1}
                        </span>
                        <span className="font-semibold truncate">{stage.label}</span>
                      </div>

                      {isDone ? (
                        <StatusBadge
                          tone="success"
                          size="sm"
                          icon={<CheckCircle2 size={12} />}
                        >
                          Done
                        </StatusBadge>
                      ) : isCurrent ? (
                        <StatusBadge tone="tertiary" size="sm" showDot>
                          Active
                        </StatusBadge>
                      ) : (
                        <StatusBadge tone="neutral" size="sm">
                          Queued
                        </StatusBadge>
                      )}
                    </li>
                  );
                })}
              </ol>

              {supportsCancel && (
                <div className="pt-3 flex justify-end">
                  <Button
                    variant="tonal"
                    onClick={onCancel}
                    leftIcon={<XCircle size={15} />}
                  >
                    Cancel Analysis
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
