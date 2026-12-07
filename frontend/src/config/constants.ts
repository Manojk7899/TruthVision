const rawMaxMb = Number(import.meta.env.VITE_MAX_VIDEO_SIZE_MB);

export const MAX_VIDEO_SIZE_MB =
  Number.isFinite(rawMaxMb) && rawMaxMb > 0 ? rawMaxMb : 100;

export const MAX_VIDEO_SIZE_BYTES = MAX_VIDEO_SIZE_MB * 1024 * 1024;

export const SUPPORTED_VIDEO_EXTENSIONS = ['.mp4', '.mov', '.avi', '.webm'] as const;

export const SUPPORTED_VIDEO_MIME_TYPES = [
  'video/mp4',
  'video/quicktime',
  'video/x-msvideo',
  'video/avi',
  'video/webm',
] as const;

export const SUPPORTED_FORMATS_LABEL = 'MP4, MOV, AVI, WebM';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

export const CONTACT_EMAIL =
  import.meta.env.VITE_CONTACT_EMAIL || 'forensics@truthvision.example';

export const STORAGE_KEYS = {
  theme: 'truthvision_theme_v7',
  palette: 'truthvision_palette_v7',
} as const;
