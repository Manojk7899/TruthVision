import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Eye, Gauge, Sparkles } from 'lucide-react';
import { HeroPreview } from '../components/HeroPreview';
import { ButtonLink } from '../components/ui/Button';
import { CloverContainer, ScallopBadge } from '../components/ui/ExpressiveShapes';
import { StatusBadge } from '../components/ui/StatusBadge';

const CAPABILITIES = [
  {
    index: '01',
    title: 'Video Analysis',
    summary: 'Frame-by-frame spatial and temporal inspection',
    description:
      'Examine uploaded MP4, MOV, AVI, and WebM videos across sampled frames to detect facial manipulation and synthetic generation artifacts.',
    icon: Eye,
    shape: 'scallop' as const,
    containerBg: 'var(--md-primary-container)',
    containerFg: 'var(--md-on-primary-container)',
  },
  {
    index: '02',
    title: 'Detection Confidence',
    summary: 'Calibrated score and class probabilities',
    description:
      'Review model confidence scores alongside fake and real probability distributions so predictions are evaluated clearly.',
    icon: Gauge,
    shape: 'clover' as const,
    containerBg: 'var(--md-secondary-container)',
    containerFg: 'var(--md-on-secondary-container)',
  },
  {
    index: '03',
    title: 'AI Explanation',
    summary: 'Structured summary grounded in model outputs',
    description:
      'Read a clear, copyable AI explanation summarizing the classification, confidence score, and diagnostic frame counts.',
    icon: Sparkles,
    shape: 'scallop' as const,
    containerBg: 'var(--md-tertiary-container)',
    containerFg: 'var(--md-on-tertiary-container)',
  },
];

export function Home() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div>
      {/* Expressive Hero Section */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-18 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="lg:col-span-6 space-y-6"
          >
            <StatusBadge tone="tertiary" size="md" showDot>
              TruthVision · Deepfake &amp; Synthetic Media Forensics
            </StatusBadge>

            <div className="space-y-3">
              <h1 className="font-display text-5xl font-extrabold tracking-tight sm:text-6xl">
                Know What&apos;s Real.
              </h1>
              <p
                className="font-display text-2xl font-bold sm:text-4xl"
                style={{ color: 'var(--md-primary)' }}
              >
                Look Beyond the Frame.
              </p>
            </div>

            <p
              className="text-base sm:text-lg leading-relaxed max-w-xl"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              Analyze videos for signs of manipulation and AI-generated content. Review model predictions, class probabilities, and AI explanations in one place.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <ButtonLink
                to="/detect"
                variant="filled"
                size="lg"
                rightIcon={<ArrowRight size={17} />}
              >
                Detect a Video
              </ButtonLink>
              <ButtonLink
                to="/dashboard"
                variant="tonal"
                size="lg"
              >
                Explore Dashboard
              </ButtonLink>
            </div>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <HeroPreview />
          </motion.div>
        </div>
      </section>

      {/* Expressive Tonal Bento Capabilities */}
      <section aria-labelledby="capabilities-heading" className="px-4 py-12 sm:px-6 lg:px-8">
        <div
          className="mx-auto max-w-6xl p-6 sm:p-10 lg:p-12 space-y-8"
          style={{
            backgroundColor: 'var(--md-surface-container-low)',
            borderRadius: '36px',
          }}
        >
          <div className="max-w-2xl space-y-2">
            <StatusBadge tone="accent" size="sm">
              Structured Verification
            </StatusBadge>
            <h2
              id="capabilities-heading"
              className="font-display text-3xl font-bold sm:text-4xl pt-1"
            >
              Built to present forensic evidence clearly
            </h2>
            <p
              className="text-sm sm:text-base leading-relaxed"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              From initial upload through classification probabilities and grounded AI explanation.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.index}
                  className="p-6 sm:p-7 flex flex-col justify-between gap-6 transition-transform duration-200 hover:-translate-y-1"
                  style={{
                    backgroundColor: 'var(--md-surface-container-lowest)',
                    borderRadius: '28px',
                    boxShadow: 'var(--md-shadow-sm)',
                  }}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      {cap.shape === 'scallop' ? (
                        <ScallopBadge
                          size={56}
                          fill={cap.containerBg}
                          color={cap.containerFg}
                        >
                          <Icon size={22} />
                        </ScallopBadge>
                      ) : (
                        <CloverContainer
                          size={56}
                          fill={cap.containerBg}
                          color={cap.containerFg}
                        >
                          <Icon size={22} />
                        </CloverContainer>
                      )}
                      <span
                        className="font-mono text-xs font-bold rounded-full px-3 py-1"
                        style={{
                          backgroundColor: 'var(--md-surface-container)',
                          color: 'var(--md-on-surface-variant)',
                        }}
                      >
                        {cap.index}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-xl font-bold">{cap.title}</h3>
                      <p
                        className="mt-1 text-xs font-semibold"
                        style={{ color: 'var(--md-primary)' }}
                      >
                        {cap.summary}
                      </p>
                    </div>

                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: 'var(--md-on-surface-variant)' }}
                    >
                      {cap.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
