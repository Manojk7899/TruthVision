import { API_BASE_URL } from '../config/constants';
import {
  buildFallbackResultForUpload,
  buildGroundedExplanation,
} from '../data/sampleResult';
import type {
  AnalysisResult,
  PredictionLabel,
  ProcessingStageId,
  ProcessingState,
  VideoFileMetadata,
} from '../types/analysis';
import { extractBrowserPreviewFrames } from '../utils/videoValidation';

export interface AnalyzeRequestOptions {
  file: File;
  objectUrl: string;
  metadata: VideoFileMetadata;
  signal?: AbortSignal;
  onProgress: (state: ProcessingState) => void;
}

export const PROCESSING_STAGES: {
  id: ProcessingStageId;
  label: string;
  message: string;
}[] = [
  {
    id: 'preparing',
    label: 'Preparing video',
    message: 'Preparing your video...',
  },
  {
    id: 'extracting',
    label: 'Sampling frames',
    message: 'Sampling frames from the uploaded video...',
  },
  {
    id: 'features',
    label: 'Detecting faces',
    message: 'Detecting facial regions across sampled frames...',
  },
  {
    id: 'detection',
    label: 'Running classification',
    message: 'Evaluating video authenticity...',
  },
  {
    id: 'explanation',
    label: 'Generating AI explanation',
    message: 'Summarizing model findings...',
  },
  {
    id: 'finalizing',
    label: 'Preparing results',
    message: 'Preparing your analysis dashboard...',
  },
];

function buildStageState(
  stageIndex: number,
  progressPercent: number | null,
  supportsProgress: boolean,
  supportsCancel: boolean
): ProcessingState {
  const stage = PROCESSING_STAGES[stageIndex] ?? PROCESSING_STAGES[0];
  return {
    stage: stage.id,
    stageIndex,
    statusMessage: stage.message,
    progressPercent,
    supportsProgress,
    supportsCancel,
  };
}

export function getAnalyzeEndpoint(): string {
  return API_BASE_URL ? `${API_BASE_URL}/api/analyze` : '/api/analyze';
}

export async function checkBackendHealth(signal?: AbortSignal): Promise<boolean> {
  const endpoint = API_BASE_URL ? `${API_BASE_URL}/api/health` : '/api/health';
  try {
    const res = await fetch(endpoint, { method: 'GET', signal });
    return res.ok;
  } catch {
    return false;
  }
}

export async function analyzeVideo(
  options: AnalyzeRequestOptions
): Promise<AnalysisResult> {
  const { file, objectUrl, metadata, signal, onProgress } = options;

  const healthy = await checkBackendHealth(signal);
  if (!healthy) {
    return runLocalPreviewAnalysis(objectUrl, metadata, signal, onProgress);
  }

  return runBackendAnalysis(file, metadata, signal, onProgress);
}

async function runLocalPreviewAnalysis(
  objectUrl: string,
  metadata: VideoFileMetadata,
  signal: AbortSignal | undefined,
  onProgress: (state: ProcessingState) => void
): Promise<AnalysisResult> {
  const wait = (ms: number) =>
    new Promise<void>((resolve, reject) => {
      if (signal?.aborted) {
        reject(new DOMException('Analysis cancelled by user.', 'AbortError'));
        return;
      }
      const timer = window.setTimeout(() => {
        signal?.removeEventListener('abort', onAbort);
        resolve();
      }, ms);
      const onAbort = () => {
        window.clearTimeout(timer);
        reject(new DOMException('Analysis cancelled by user.', 'AbortError'));
      };
      signal?.addEventListener('abort', onAbort, { once: true });
    });

  onProgress(buildStageState(0, null, false, true));
  await wait(400);

  onProgress(buildStageState(1, null, false, true));
  await extractBrowserPreviewFrames(objectUrl, 6);
  await wait(500);

  onProgress(buildStageState(2, null, false, true));
  await wait(550);

  onProgress(buildStageState(3, null, false, true));
  await wait(600);

  onProgress(buildStageState(4, null, false, true));
  await wait(450);

  onProgress(buildStageState(5, null, false, true));
  await wait(300);

  return buildFallbackResultForUpload(metadata);
}

function runBackendAnalysis(
  file: File,
  metadata: VideoFileMetadata,
  signal: AbortSignal | undefined,
  onProgress: (state: ProcessingState) => void
): Promise<AnalysisResult> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('video', file);

    const xhr = new XMLHttpRequest();
    let stageTimer: number | null = null;

    const cleanup = () => {
      if (stageTimer !== null) {
        window.clearInterval(stageTimer);
        stageTimer = null;
      }
      signal?.removeEventListener('abort', handleAbort);
    };

    const handleAbort = () => {
      xhr.abort();
      cleanup();
      reject(new DOMException('Analysis cancelled by user.', 'AbortError'));
    };

    if (signal?.aborted) {
      reject(new DOMException('Analysis cancelled by user.', 'AbortError'));
      return;
    }

    signal?.addEventListener('abort', handleAbort, { once: true });

    onProgress(buildStageState(0, 0, true, true));

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
        onProgress(buildStageState(0, pct, true, true));
      }
    };

    xhr.upload.onload = () => {
      let currentStage = 1;
      onProgress(buildStageState(currentStage, null, false, true));
      stageTimer = window.setInterval(() => {
        if (currentStage < 4) {
          currentStage += 1;
          onProgress(buildStageState(currentStage, null, false, true));
        }
      }, 2400);
    };

    xhr.onerror = () => {
      cleanup();
      reject(
        new Error(
          `Could not reach the analysis backend at ${getAnalyzeEndpoint()}.`
        )
      );
    };

    xhr.onload = () => {
      cleanup();
      if (xhr.status < 200 || xhr.status >= 300) {
        let message = `Server returned status ${xhr.status}.`;
        try {
          const errPayload = JSON.parse(xhr.responseText);
          if (typeof errPayload?.detail === 'string') {
            message = errPayload.detail;
          } else if (typeof errPayload?.message === 'string') {
            message = errPayload.message;
          }
        } catch {
          // Use generic HTTP status message
        }
        reject(new Error(message));
        return;
      }

      try {
        onProgress(buildStageState(5, null, false, false));
        const parsed = JSON.parse(xhr.responseText);
        resolve(normalizeBackendResponse(parsed, metadata));
      } catch {
        reject(
          new Error(
            'Received an invalid response format from the analysis backend.'
          )
        );
      }
    };

    xhr.open('POST', getAnalyzeEndpoint(), true);
    xhr.send(formData);
  });
}

function normalizePrediction(raw: unknown): PredictionLabel {
  if (typeof raw !== 'string') return 'FAKE';
  const normalized = raw.trim().toUpperCase();
  if (normalized === 'REAL' || normalized.includes('AUTHENTIC')) {
    return 'REAL';
  }
  return 'FAKE';
}

function normalizeUnitProb(raw: unknown, fallback = 0): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return fallback;
  const val = raw > 1 ? raw / 100 : raw;
  return Math.max(0, Math.min(1, Number(val.toFixed(4))));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeBackendResponse(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  raw: Record<string, any>,
  fallbackMetadata: VideoFileMetadata
): AnalysisResult {
  const prediction = normalizePrediction(raw.prediction ?? raw.classification);
  const rawProbs = raw.probabilities ?? {};
  const fakeProb = normalizeUnitProb(
    rawProbs.fake,
    prediction === 'FAKE' ? normalizeUnitProb(raw.confidence, 0.5) : 0
  );
  const realProb = normalizeUnitProb(
    rawProbs.real,
    Number((1 - fakeProb).toFixed(4))
  );
  const confidence = normalizeUnitProb(
    raw.confidence ?? raw.confidence_score,
    prediction === 'FAKE' ? fakeProb : realProb
  );

  const model_version =
    typeof raw.model_version === 'string' && raw.model_version.trim()
      ? raw.model_version.trim()
      : 'truthvision_genconvit_ed_v1';

  const rawDiag = raw.diagnostics ?? {};
  const sampled_frames =
    typeof rawDiag.sampled_frames === 'number' && Number.isFinite(rawDiag.sampled_frames)
      ? Math.max(0, Math.round(rawDiag.sampled_frames))
      : 0;
  const faces_detected =
    typeof rawDiag.faces_detected === 'number' && Number.isFinite(rawDiag.faces_detected)
      ? Math.max(0, Math.round(rawDiag.faces_detected))
      : 0;

  const rawExp =
    raw.ai_explanation ??
    raw.aiExplanation ??
    raw.gemini_explanation ??
    raw.explanation;

  let summary = '';
  let details: string[] = [];

  if (typeof rawExp === 'string' && rawExp.trim().length > 0) {
    const paragraphs = rawExp
      .trim()
      .split(/\n{2,}|\n/)
      .map((line) => line.replace(/^[-*•]\s*/, '').trim())
      .filter(Boolean);
    summary = paragraphs[0] ?? '';
    details = paragraphs.slice(1);
  } else if (rawExp && typeof rawExp === 'object') {
    const rawText =
      typeof rawExp.summary === 'string'
        ? rawExp.summary
        : typeof rawExp.text === 'string'
          ? rawExp.text
          : typeof rawExp.explanation === 'string'
            ? rawExp.explanation
            : '';

    const paragraphs = rawText
      .trim()
      .split(/\n{2,}|\n/)
      .map((line: string) => line.replace(/^[-*•]\s*/, '').trim())
      .filter(Boolean);

    summary = paragraphs[0] ?? '';

    const rawDetails = rawExp.details ?? rawExp.points ?? rawExp.highlights ?? rawExp.paragraphs;
    const arrayDetails = Array.isArray(rawDetails)
      ? rawDetails.map(String).map((s) => s.trim()).filter(Boolean)
      : [];

    details = [...paragraphs.slice(1), ...arrayDetails];
  }

  if (!summary) {
    const fallback = buildGroundedExplanation(
      prediction,
      confidence,
      { fake: fakeProb, real: realProb },
      model_version,
      { sampled_frames, faces_detected }
    );
    summary = fallback.summary;
    details = fallback.details;
  }

  return {
    prediction,
    confidence,
    probabilities: {
      fake: fakeProb,
      real: realProb,
    },
    model_version,
    diagnostics: {
      sampled_frames,
      faces_detected,
    },
    videoMetadata: fallbackMetadata,
    aiExplanation: {
      available: true,
      summary,
      details,
    },
  };
}
