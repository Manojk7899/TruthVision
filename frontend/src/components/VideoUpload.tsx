import { useState, type DragEvent } from 'react';
import { Film, Upload } from 'lucide-react';
import { MAX_VIDEO_SIZE_MB, SUPPORTED_FORMATS_LABEL } from '../config/constants';
import { Button } from './ui/Button';
import { ScallopBadge } from './ui/ExpressiveShapes';

interface VideoUploadProps {
  onChooseClick: () => void;
  onFileDrop: (file: File) => void;
  hasError?: boolean;
  disabled?: boolean;
}

export function VideoUpload({
  onChooseClick,
  onFileDrop,
  hasError = false,
  disabled = false,
}: VideoUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileDrop(file);
    }
  };

  const borderColor = hasError
    ? 'var(--status-error)'
    : isDragging
      ? 'var(--md-primary)'
      : 'var(--md-outline-variant)';

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`p-10 sm:p-14 text-center transition-all duration-200 ${
        disabled ? 'opacity-50 pointer-events-none' : ''
      } ${isDragging ? 'scale-[1.01]' : ''}`}
      style={{
        borderRadius: '32px',
        backgroundColor: isDragging
          ? 'var(--md-primary-container)'
          : hasError
            ? 'var(--status-error-bg)'
            : 'var(--md-surface-container-low)',
        border: `2px dashed ${borderColor}`,
      }}
    >
      <div className="mx-auto flex max-w-md flex-col items-center">
        <ScallopBadge
          size={76}
          fill={isDragging ? 'var(--md-primary)' : 'var(--md-primary-container)'}
          color={isDragging ? 'var(--md-on-primary)' : 'var(--md-on-primary-container)'}
          spin={isDragging}
        >
          <Upload size={26} />
        </ScallopBadge>

        <h2 className="mt-5 font-display text-2xl font-bold">
          {isDragging ? 'Release to inspect video' : 'Drop your video here'}
        </h2>

        <p
          className="mt-2 text-sm"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          Drag and drop a clip, or choose a file directly from your device
        </p>

        <div className="mt-6">
          <Button
            variant="filled"
            size="lg"
            onClick={onChooseClick}
            disabled={disabled}
            leftIcon={<Film size={17} />}
          >
            Choose Video File
          </Button>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <span
            className="rounded-full px-3 py-1 text-xs font-medium"
            style={{
              backgroundColor: 'var(--md-surface-container-high)',
              color: 'var(--md-on-surface-variant)',
            }}
          >
            Formats: {SUPPORTED_FORMATS_LABEL}
          </span>
          <span
            className="rounded-full px-3 py-1 text-xs font-medium"
            style={{
              backgroundColor: 'var(--md-surface-container-high)',
              color: 'var(--md-on-surface-variant)',
            }}
          >
            Max size: {MAX_VIDEO_SIZE_MB} MB
          </span>
        </div>
      </div>
    </div>
  );
}
