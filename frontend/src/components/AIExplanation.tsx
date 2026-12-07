import { Sparkles } from 'lucide-react';
import type { AIExplanationData } from '../types/analysis';
import { CopyButton } from './CopyButton';
import { CloverContainer } from './ui/ExpressiveShapes';

interface AIExplanationProps {
  explanation: AIExplanationData;
}

export function AIExplanation({ explanation }: AIExplanationProps) {
  const details = explanation.details ?? [];
  const fullCopyText = [explanation.summary, ...details]
    .filter(Boolean)
    .join('\n\n');

  return (
    <section
      aria-labelledby="ai-explanation-heading"
      className="m3e-card-elevated p-6 sm:p-8 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3.5">
          <CloverContainer
            size={46}
            fill="var(--md-primary-container)"
            color="var(--md-on-primary-container)"
          >
            <Sparkles size={20} />
          </CloverContainer>
          <div className="space-y-1">
            <h2 id="ai-explanation-heading" className="font-display text-2xl font-bold">
              AI Explanation
            </h2>
            <p
              className="text-sm"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              Gemini interpretation grounded in the detection model&apos;s outputs.
            </p>
          </div>
        </div>

        {explanation.available && fullCopyText && (
          <CopyButton
            text={fullCopyText}
            label="Copy Explanation"
            copiedLabel="Copied"
            toastMessage="AI explanation copied"
          />
        )}
      </div>

      {!explanation.available || !explanation.summary ? (
        <div
          className="rounded-[24px] p-5 text-sm"
          style={{
            backgroundColor: 'var(--md-surface-container)',
            color: 'var(--md-on-surface-variant)',
          }}
        >
          <p className="font-semibold m-0" style={{ color: 'var(--md-on-surface)' }}>
            Explanation unavailable
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div
            className="rounded-[24px] p-5"
            style={{
              backgroundColor: 'var(--md-primary-container)',
              color: 'var(--md-on-primary-container)',
            }}
          >
            <p className="text-sm sm:text-base leading-relaxed font-semibold m-0">
              {explanation.summary}
            </p>
          </div>

          {details.length > 0 && (
            <div
              className="rounded-[24px] p-5 space-y-3"
              style={{
                backgroundColor: 'var(--md-surface-container)',
                color: 'var(--md-on-surface)',
              }}
            >
              {details.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-sm leading-relaxed m-0"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  {paragraph}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
