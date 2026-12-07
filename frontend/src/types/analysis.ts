export type PredictionLabel = 'FAKE' | 'REAL';

export interface ClassProbabilities {
  fake: number;
  real: number;
}

export interface AnalysisDiagnostics {
  sampled_frames: number;
  faces_detected: number;
}

export interface VideoFileMetadata {
  filename: string;
  fileSizeBytes: number;
  mimeType: string;
  durationSeconds: number | null;
  width: number | null;
  height: number | null;
}

export interface AIExplanationData {
  available: boolean;
  summary: string;
  details?: string[];
}

export interface AnalysisResult {
  prediction: PredictionLabel;
  confidence: number;
  probabilities: ClassProbabilities;
  model_version: string;
  diagnostics: AnalysisDiagnostics;
  videoMetadata?: VideoFileMetadata;
  aiExplanation: AIExplanationData;
}

export type ProcessingStageId =
  | 'preparing'
  | 'extracting'
  | 'features'
  | 'detection'
  | 'explanation'
  | 'finalizing';

export interface ProcessingState {
  stage: ProcessingStageId;
  stageIndex: number;
  statusMessage: string;
  progressPercent: number | null;
  supportsProgress: boolean;
  supportsCancel: boolean;
}
