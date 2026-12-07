import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { ConfirmModal } from '../components/ConfirmModal';
import { LoadingAnimation } from '../components/LoadingAnimation';
import { VideoPreview } from '../components/VideoPreview';
import { VideoUpload } from '../components/VideoUpload';
import { Button, useToast } from '../components/ui';
import { analyzeVideo, PROCESSING_STAGES } from '../services/api';
import type {
  AnalysisResult,
  ProcessingState,
  VideoFileMetadata,
} from '../types/analysis';
import { readVideoMetadata, validateVideoFile } from '../utils/videoValidation';

interface DetectProps {
  onAnalysisComplete: (result: AnalysisResult) => void;
}

export function Detect({ onAnalysisComplete }: DetectProps) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<VideoFileMetadata | null>(null);
  const [readingMetadata, setReadingMetadata] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [selectionNotice, setSelectionNotice] = useState<string | null>(null);

  const [removeModalOpen, setRemoveModalOpen] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [processingState, setProcessingState] = useState<ProcessingState>({
    stage: 'preparing',
    stageIndex: 0,
    statusMessage: PROCESSING_STAGES[0].message,
    progressPercent: null,
    supportsProgress: false,
    supportsCancel: true,
  });

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileAccepted = async (file: File) => {
    setValidationError(null);
    setSelectionNotice(null);

    const validation = validateVideoFile(file);
    if (!validation.valid) {
      const msg = validation.error ?? 'Invalid video file.';
      setValidationError(msg);
      showToast({
        type: 'error',
        title: 'File validation failed',
        description: msg,
      });
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(objectUrl);
    setMetadata(null);
    setReadingMetadata(true);

    const meta = await readVideoMetadata(file, objectUrl);
    setMetadata(meta);
    setReadingMetadata(false);
    setSelectionNotice(`"${file.name}" validated and ready for analysis.`);
    showToast({
      type: 'success',
      title: 'Video ready for analysis',
      description: file.name,
    });
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileAccepted(file);
    }
    e.target.value = '';
  };

  const handleConfirmRemove = () => {
    setRemoveModalOpen(false);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setMetadata(null);
    setValidationError(null);
    setSelectionNotice(null);
  };

  const canStartAnalysis = Boolean(selectedFile && metadata);

  const startPipeline = async () => {
    if (!selectedFile || !metadata || !previewUrl) return;

    setIsAnalyzing(true);
    setAnalysisError(null);
    setProcessingState({
      stage: 'preparing',
      stageIndex: 0,
      statusMessage: PROCESSING_STAGES[0].message,
      progressPercent: 0,
      supportsProgress: true,
      supportsCancel: true,
    });

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const result = await analyzeVideo({
        file: selectedFile,
        objectUrl: previewUrl,
        metadata,
        signal: controller.signal,
        onProgress: (nextState) => setProcessingState(nextState),
      });

      onAnalysisComplete(result);
      navigate('/dashboard', { state: { analysisResult: result } });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setIsAnalyzing(false);
        setAnalysisError(null);
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred during video analysis.';
      setAnalysisError(message);
    } finally {
      abortRef.current = null;
    }
  };

  const handleCancelAnalysis = () => {
    abortRef.current?.abort();
    setIsAnalyzing(false);
    setAnalysisError(null);
  };

  if (isAnalyzing && selectedFile && metadata) {
    return (
      <LoadingAnimation
        filename={metadata.filename}
        fileSizeBytes={metadata.fileSizeBytes}
        durationSeconds={metadata.durationSeconds}
        previewUrl={previewUrl}
        processingState={processingState}
        errorMessage={analysisError}
        onCancel={handleCancelAnalysis}
        onRetry={startPipeline}
        onBackToUpload={() => {
          setIsAnalyzing(false);
          setAnalysisError(null);
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <nav aria-label="Breadcrumb" className="text-xs font-mono">
        <ol className="flex items-center gap-2 list-none p-0 m-0">
          <li>
            <Link
              to="/"
              className="no-underline transition-colors hover:text-[var(--md-primary)]"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              Home
            </Link>
          </li>
          <li aria-hidden="true" style={{ color: 'var(--md-outline)' }}>
            /
          </li>
          <li aria-current="page" className="font-semibold" style={{ color: 'var(--md-primary)' }}>
            Detect Video
          </li>
        </ol>
      </nav>

      <div className="space-y-2">
        <h1 className="font-display text-4xl font-extrabold sm:text-5xl">
          Analyze Your Video
        </h1>
        <p className="text-sm sm:text-base" style={{ color: 'var(--md-on-surface-variant)' }}>
          Upload a video to examine it for potential deepfake manipulation or AI-generated content.
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".mp4,.mov,.avi,.webm,video/mp4,video/quicktime,video/x-msvideo,video/webm"
        onChange={handleFileInputChange}
        className="sr-only"
        aria-label="Select video file"
      />

      {validationError && (
        <div
          role="alert"
          className="rounded-[24px] p-4 flex items-start gap-3 text-sm"
          style={{
            backgroundColor: 'var(--status-error-bg)',
            color: 'var(--md-on-surface)',
          }}
        >
          <AlertCircle
            size={18}
            className="shrink-0 mt-0.5"
            style={{ color: 'var(--status-error)' }}
          />
          <span>{validationError}</span>
        </div>
      )}

      {selectionNotice && !validationError && (
        <div
          role="status"
          className="rounded-[24px] p-4 flex items-center gap-3 text-sm"
          style={{
            backgroundColor: 'var(--status-success-bg)',
            color: 'var(--md-on-surface)',
          }}
        >
          <CheckCircle2
            size={18}
            className="shrink-0"
            style={{ color: 'var(--status-success)' }}
          />
          <span className="font-medium">{selectionNotice}</span>
        </div>
      )}

      {!selectedFile || !previewUrl ? (
        <VideoUpload
          onChooseClick={() => fileInputRef.current?.click()}
          onFileDrop={handleFileAccepted}
          hasError={Boolean(validationError)}
        />
      ) : (
        <VideoPreview
          filename={selectedFile.name}
          previewUrl={previewUrl}
          metadata={metadata}
          readingMetadata={readingMetadata}
          onReplace={() => fileInputRef.current?.click()}
          onRemove={() => setRemoveModalOpen(true)}
        />
      )}

      <div
        className="p-5 sm:px-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        style={{
          backgroundColor: 'var(--md-surface-container)',
          borderRadius: '28px',
        }}
      >
        <p className="text-xs leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
          Videos are analyzed transiently and are never stored permanently in browser storage.
        </p>

        <Button
          variant="filled"
          size="lg"
          disabled={!canStartAnalysis}
          onClick={startPipeline}
          className="w-full sm:w-auto sm:min-w-[210px]"
          rightIcon={<ArrowRight size={17} />}
        >
          Start Analysis
        </Button>
      </div>

      <ConfirmModal
        isOpen={removeModalOpen}
        title="Remove Selected Video?"
        message="This will clear the currently loaded video preview and its metadata from this upload session."
        confirmLabel="Remove Video"
        destructive
        onConfirm={handleConfirmRemove}
        onCancel={() => setRemoveModalOpen(false)}
      />
    </div>
  );
}
