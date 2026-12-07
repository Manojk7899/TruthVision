import type { PredictionLabel } from '../types/analysis';

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return 'Unavailable';
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, index);
  return `${value.toFixed(index === 0 ? 0 : 2)} ${units[index]}`;
}

export function formatDuration(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) {
    return 'Unavailable';
  }
  const totalSeconds = Math.round(seconds);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatTimestamp(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00.0';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds % 1) * 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

export function formatProbabilityPercent(prob: number): string {
  if (!Number.isFinite(prob)) return '0.00%';
  const normalized = prob <= 1 ? prob * 100 : prob;
  const clamped = Math.max(0, Math.min(100, normalized));
  return `${clamped.toFixed(2)}%`;
}

export function toPercentValue(prob: number): number {
  if (!Number.isFinite(prob)) return 0;
  const normalized = prob <= 1 ? prob * 100 : prob;
  return Math.max(0, Math.min(100, Number(normalized.toFixed(2))));
}

export interface PredictionTone {
  colorVar: string;
  bgVar: string;
  badgeLabel: string;
  headline: string;
}

export function getPredictionTone(prediction: PredictionLabel): PredictionTone {
  if (prediction === 'REAL') {
    return {
      colorVar: 'var(--status-success)',
      bgVar: 'var(--status-success-bg)',
      badgeLabel: 'Authentic Pattern',
      headline: 'REAL',
    };
  }
  return {
    colorVar: 'var(--status-error)',
    bgVar: 'var(--status-error-bg)',
    badgeLabel: 'Manipulation Detected',
    headline: 'FAKE',
  };
}
