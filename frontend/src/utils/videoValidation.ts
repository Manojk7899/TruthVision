import {
  MAX_VIDEO_SIZE_BYTES,
  MAX_VIDEO_SIZE_MB,
  SUPPORTED_FORMATS_LABEL,
  SUPPORTED_VIDEO_EXTENSIONS,
  SUPPORTED_VIDEO_MIME_TYPES,
} from '../config/constants';
import type { VideoFileMetadata } from '../types/analysis';
import { formatTimestamp } from './formatters';

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateVideoFile(file: File): ValidationResult {
  const lowerName = file.name.toLowerCase();
  const hasSupportedExt = SUPPORTED_VIDEO_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  const hasSupportedMime = SUPPORTED_VIDEO_MIME_TYPES.includes(
    file.type as (typeof SUPPORTED_VIDEO_MIME_TYPES)[number]
  );

  if (!hasSupportedExt && !hasSupportedMime) {
    return {
      valid: false,
      error: `Unsupported file format. Please select a ${SUPPORTED_FORMATS_LABEL} video.`,
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'The selected file is empty (0 bytes). Please choose a valid video file.',
    };
  }

  if (file.size > MAX_VIDEO_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size exceeds the ${MAX_VIDEO_SIZE_MB} MB limit. Please select a smaller video.`,
    };
  }

  return { valid: true };
}

export function readVideoMetadata(
  file: File,
  objectUrl: string
): Promise<VideoFileMetadata> {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.preload = 'metadata';

    const cleanup = () => {
      video.removeAttribute('src');
      video.load();
    };

    video.onloadedmetadata = () => {
      const duration =
        Number.isFinite(video.duration) && video.duration > 0
          ? video.duration
          : null;
      const width = video.videoWidth > 0 ? video.videoWidth : null;
      const height = video.videoHeight > 0 ? video.videoHeight : null;
      cleanup();
      resolve({
        filename: file.name,
        fileSizeBytes: file.size,
        mimeType: file.type || 'video/unknown',
        durationSeconds: duration,
        width,
        height,
      });
    };

    video.onerror = () => {
      cleanup();
      resolve({
        filename: file.name,
        fileSizeBytes: file.size,
        mimeType: file.type || 'video/unknown',
        durationSeconds: null,
        width: null,
        height: null,
      });
    };

    video.src = objectUrl;
  });
}

export interface ExtractedBrowserFrame {
  frameNumber: number;
  timestampSeconds: number;
  timestampFormatted: string;
  thumbnailUrl: string;
}

/**
 * Extracts a few real preview frames from a local video file in browser memory
 * during the loading scan stage.
 */
export async function extractBrowserPreviewFrames(
  objectUrl: string,
  count = 6
): Promise<ExtractedBrowserFrame[]> {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;

    const frames: ExtractedBrowserFrame[] = [];

    const finish = () => {
      video.removeAttribute('src');
      video.load();
      resolve(frames);
    };

    video.onerror = () => finish();

    video.onloadeddata = async () => {
      const duration =
        Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 4;
      const canvas = document.createElement('canvas');
      const targetWidth = 480;
      const ratio =
        video.videoWidth > 0 && video.videoHeight > 0
          ? video.videoHeight / video.videoWidth
          : 9 / 16;
      canvas.width = targetWidth;
      canvas.height = Math.round(targetWidth * ratio);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        finish();
        return;
      }

      const timestamps: number[] = [];
      for (let i = 0; i < count; i++) {
        const fraction = (i + 0.5) / count;
        timestamps.push(Math.min(duration * fraction, Math.max(0, duration - 0.05)));
      }

      for (let i = 0; i < timestamps.length; i++) {
        const ts = timestamps[i];
        try {
          await seekTo(video, ts);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
          frames.push({
            frameNumber: Math.max(1, Math.round(ts * 24) + 1),
            timestampSeconds: Number(ts.toFixed(2)),
            timestampFormatted: formatTimestamp(ts),
            thumbnailUrl: dataUrl,
          });
        } catch {
          // Ignore individual frame seek errors
        }
      }
      finish();
    };

    video.src = objectUrl;
  });
}

function seekTo(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error('Seek timeout'));
    }, 1500);

    const onSeeked = () => {
      window.clearTimeout(timer);
      video.removeEventListener('seeked', onSeeked);
      resolve();
    };

    video.addEventListener('seeked', onSeeked, { once: true });
    video.currentTime = time;
  });
}
