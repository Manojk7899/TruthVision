import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCopy,
  Download,
  Printer,
} from 'lucide-react';
import { AIExplanation } from '../components/AIExplanation';
import { ConfidenceScore } from '../components/ConfidenceScore';
import {
  ButtonLink,
  ScallopBadge,
  SplitButton,
  StatusBadge,
  useToast,
  type StatusTone,
} from '../components/ui';
import { SAMPLE_ANALYSIS_RESULT } from '../data/sampleResult';
import type { AnalysisResult } from '../types/analysis';
import {
  formatDuration,
  formatFileSize,
  formatProbabilityPercent,
  getPredictionTone,
} from '../utils/formatters';
import {
  buildReportSummaryText,
  downloadAnalysisReport,
} from '../utils/reportExport';

interface DashboardProps {
  latestResult: AnalysisResult | null;
}

export function Dashboard({ latestResult }: DashboardProps) {
  const location = useLocation();
  const { showToast } = useToast();
  const stateResult = (
    location.state as { analysisResult?: AnalysisResult } | null
  )?.analysisResult;

  const result: AnalysisResult =
    stateResult ?? latestResult ?? SAMPLE_ANALYSIS_RESULT;

  const tone = getPredictionTone(result.prediction);
  const summaryText = buildReportSummaryText(result);

  const isReal = result.prediction === 'REAL';
  const badgeTone: StatusTone = isReal ? 'success' : 'error';
  const StatusIcon = isReal ? CheckCircle2 : AlertCircle;

  useEffect(() => {
    const root = document.documentElement;
    if (!isReal) {
      root.dataset.analysisAlert = 'fake';
    } else {
      delete root.dataset.analysisAlert;
    }

    return () => {
      delete root.dataset.analysisAlert;
    };
  }, [isReal]);

  const faceCoverage =
    result.diagnostics.sampled_frames > 0
      ? `${result.diagnostics.faces_detected} / ${result.diagnostics.sampled_frames}`
      : String(result.diagnostics.faces_detected);

  const handleDownload = () => {
    downloadAnalysisReport(result);
    showToast({
      type: 'success',
      title: 'Report downloaded',
      description: `Saved truthvision-report-${result.prediction.toLowerCase()}.json`,
    });
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      showToast({
        type: 'success',
        title: 'Report summary copied',
      });
    } catch {
      showToast({
        type: 'error',
        title: 'Clipboard access blocked',
      });
    }
  };

  const diagnosticRows = [
    { label: 'Model Version', value: result.model_version, wrap: true },
    { label: 'Sampled Frames', value: String(result.diagnostics.sampled_frames), wrap: false },
    { label: 'Faces Detected', value: faceCoverage, wrap: false },
    ...(result.videoMetadata
      ? [
          { label: 'Filename', value: result.videoMetadata.filename, wrap: false },
          { label: 'Duration', value: formatDuration(result.videoMetadata.durationSeconds), wrap: false },
          { label: 'File Size', value: formatFileSize(result.videoMetadata.fileSizeBytes), wrap: false },
        ]
      : []),
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      {/* Expressive Dashboard Header */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <h1 className="font-display text-4xl font-extrabold sm:text-5xl">
            Analysis Dashboard
          </h1>
          <p
            className="text-sm sm:text-base max-w-xl"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            Review the model prediction, probability distribution, diagnostics, and AI explanation.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-3 shrink-0">
          <ButtonLink to="/detect" variant="filled" size="md">
            Analyze Another Video
          </ButtonLink>

          <SplitButton
            primaryLabel="Download Report"
            primaryIcon={<Download size={15} />}
            onPrimaryClick={handleDownload}
            menuActions={[
              {
                label: 'Copy Text Summary',
                icon: <ClipboardCopy size={15} />,
                onClick: handleCopySummary,
              },
              {
                label: 'Print Report',
                icon: <Printer size={15} />,
                onClick: () => window.print(),
              },
            ]}
          />
        </div>
      </div>

      {/* Prediction Verdict + Model & Diagnostics */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="detection-result-heading"
          className="m3e-card-elevated p-6 sm:p-8 lg:col-span-7 flex flex-col justify-between gap-6"
          style={{
            backgroundColor: isReal ? 'var(--status-success-bg)' : 'var(--status-error-bg)',
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  id="detection-result-heading"
                  className="font-mono text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Prediction
                </span>
                <StatusBadge
                  tone={badgeTone}
                  icon={<StatusIcon size={13} />}
                >
                  {tone.badgeLabel}
                </StatusBadge>
              </div>

              <h2
                className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight"
                style={{ color: tone.colorVar }}
              >
                {tone.headline}
              </h2>

              <p
                className="text-sm leading-relaxed max-w-lg"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                {isReal
                  ? 'No strong manipulation signals were detected across the evaluated frames.'
                  : 'Strong synthetic or manipulation indicators were detected across the evaluated frames.'}
              </p>
            </div>

            <div className="hidden sm:block shrink-0">
              <ScallopBadge
                size={80}
                fill={isReal ? 'var(--status-success-bg)' : 'var(--status-error-bg)'}
                color={isReal ? 'var(--status-success)' : 'var(--status-error)'}
              >
                <StatusIcon size={30} />
              </ScallopBadge>
            </div>
          </div>

          <div
            className="pt-4 flex flex-wrap items-center justify-between gap-4 text-sm rounded-[20px] px-4 py-3"
            style={{ backgroundColor: 'var(--md-surface-container)' }}
          >
            <div>
              <span style={{ color: 'var(--md-on-surface-variant)' }}>
                Confidence:{' '}
              </span>
              <span className="font-mono font-bold text-base">
                {formatProbabilityPercent(result.confidence)}
              </span>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs">
              <span
                className="rounded-full px-3 py-1 font-semibold"
                style={{
                  backgroundColor: 'var(--status-error-bg)',
                  color: 'var(--status-error)',
                }}
              >
                Fake: {formatProbabilityPercent(result.probabilities.fake)}
              </span>
              <span
                className="rounded-full px-3 py-1 font-semibold"
                style={{
                  backgroundColor: 'var(--status-success-bg)',
                  color: 'var(--status-success)',
                }}
              >
                Real: {formatProbabilityPercent(result.probabilities.real)}
              </span>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="diagnostics-heading"
          className="m3e-card-elevated p-6 sm:p-7 lg:col-span-5"
        >
          <h2 id="diagnostics-heading" className="font-display text-lg font-bold">
            Diagnostics &amp; Model Info
          </h2>
          <dl className="mt-4 space-y-2.5 text-sm m-0">
            {diagnosticRows.map((row) => (
              <div
                key={row.label}
                className={`flex justify-between gap-4 rounded-[14px] px-3.5 py-2.5 ${
                  row.wrap ? 'items-start' : 'items-center'
                }`}
                style={{ backgroundColor: 'var(--md-surface-container)' }}
              >
                <dt
                  className="shrink-0 text-xs font-medium"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  {row.label}
                </dt>
                <dd
                  className={`font-mono min-w-0 text-right m-0 text-xs font-bold ${
                    row.wrap ? 'break-all' : 'truncate'
                  }`}
                  title={row.value}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {/* Confidence & Probabilities Visualization */}
      <ConfidenceScore
        prediction={result.prediction}
        confidence={result.confidence}
        probabilities={result.probabilities}
      />

      {/* AI Explanation (Summary + Copy Explanation only) */}
      <AIExplanation explanation={result.aiExplanation} />
    </div>
  );
}
