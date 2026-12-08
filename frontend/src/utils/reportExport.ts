import type { AnalysisResult } from '../types/analysis';
import { formatDuration, formatFileSize, formatProbabilityPercent } from './formatters';

export function buildReportSummaryText(result: AnalysisResult): string {
  const lines: string[] = [
    'TruthVision Video Analysis Report',
    '==================================',
    `Prediction: ${result.prediction}`,
    `Confidence: ${formatProbabilityPercent(result.confidence)}`,
    `Fake Probability: ${formatProbabilityPercent(result.probabilities.fake)}`,
    `Real Probability: ${formatProbabilityPercent(result.probabilities.real)}`,
    `Model Version: ${result.model_version}`,
    `Sampled Frames: ${result.diagnostics.sampled_frames}`,
    `Faces Detected: ${result.diagnostics.faces_detected}`,
  ];

  if (result.videoMetadata) {
    lines.push(
      '',
      'Video Metadata',
      '--------------',
      `Filename: ${result.videoMetadata.filename}`,
      `File Size: ${formatFileSize(result.videoMetadata.fileSizeBytes)}`,
      `Duration: ${formatDuration(result.videoMetadata.durationSeconds)}`
    );
  }

  if (result.aiExplanation.available && result.aiExplanation.summary) {
    lines.push(
      '',
      'AI Explanation',
      '--------------',
      result.aiExplanation.summary,
      ...(result.aiExplanation.details ?? []).map((p) => `\n${p}`)
    );
  }

  return lines.join('\n');
}

export function downloadAnalysisReport(result: AnalysisResult): void {
  const payload = {
    prediction: result.prediction,
    confidence: result.confidence,
    probabilities: result.probabilities,
    model_version: result.model_version,
    diagnostics: result.diagnostics,
    ai_explanation: {
      summary: result.aiExplanation.summary,
      details: result.aiExplanation.details ?? [],
    },
    video_metadata: result.videoMetadata ?? null,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `truthvision-report-${result.prediction.toLowerCase()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
