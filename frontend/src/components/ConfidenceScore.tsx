import type { ClassProbabilities, PredictionLabel } from '../types/analysis';
import { formatProbabilityPercent, toPercentValue } from '../utils/formatters';
import { CircularProgress, ProgressBar, WavyProgressBar } from './ui/ProgressIndicator';
import { StatusBadge } from './ui/StatusBadge';

interface ConfidenceScoreProps {
  prediction: PredictionLabel;
  confidence: number;
  probabilities: ClassProbabilities;
}

export function ConfidenceScore({
  prediction,
  confidence,
  probabilities,
}: ConfidenceScoreProps) {
  const confidencePct = toPercentValue(confidence);
  const fakePct = toPercentValue(probabilities.fake);
  const realPct = toPercentValue(probabilities.real);

  return (
    <section
      aria-labelledby="confidence-heading"
      className="m3e-card-elevated p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="confidence-heading" className="font-display text-2xl font-bold">
            {formatProbabilityPercent(confidence)} Model Confidence
          </h2>
          <p
            className="mt-1 text-sm"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            Calibrated model confidence and class probability distribution.
          </p>
        </div>

        <StatusBadge
          tone={prediction === 'REAL' ? 'success' : 'error'}
          size="md"
          showDot
        >
          Prediction: {prediction}
        </StatusBadge>
      </div>

      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div
          className="flex items-center justify-center rounded-[28px] p-5 shrink-0"
          style={{ backgroundColor: 'var(--md-surface-container)' }}
        >
          <CircularProgress
            value={confidencePct}
            size={140}
            strokeWidth={11}
            tone="primary"
            centerLabel={formatProbabilityPercent(confidence)}
            subLabel="Confidence"
          />
        </div>

        <div className="flex-1 space-y-4 min-w-0">
          <WavyProgressBar value={confidencePct} height={16} />

          {/* Fake vs Real Probability Breakdown */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div
              className="rounded-[20px] p-4 space-y-2.5"
              style={{ backgroundColor: 'var(--md-surface-container)' }}
            >
              <div className="flex items-center justify-between text-xs font-semibold">
                <span style={{ color: 'var(--md-on-surface-variant)' }}>
                  Fake Probability
                </span>
                <span className="font-mono font-bold" style={{ color: 'var(--status-error)' }}>
                  {formatProbabilityPercent(probabilities.fake)}
                </span>
              </div>
              <ProgressBar value={fakePct} height={10} tone="error" />
            </div>

            <div
              className="rounded-[20px] p-4 space-y-2.5"
              style={{ backgroundColor: 'var(--md-surface-container)' }}
            >
              <div className="flex items-center justify-between text-xs font-semibold">
                <span style={{ color: 'var(--md-on-surface-variant)' }}>
                  Real Probability
                </span>
                <span className="font-mono font-bold" style={{ color: 'var(--status-success)' }}>
                  {formatProbabilityPercent(probabilities.real)}
                </span>
              </div>
              <ProgressBar value={realPct} height={10} tone="primary" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
