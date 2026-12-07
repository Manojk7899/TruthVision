import { Link } from 'react-router-dom';
import { CONTACT_EMAIL } from '../config/constants';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer className="no-print mt-16 px-4 pb-10 sm:px-6 lg:px-8">
      <div
        className="mx-auto max-w-6xl px-6 py-10 sm:px-10 sm:py-12"
        style={{
          backgroundColor: 'var(--md-surface-container-low)',
          borderRadius: '32px',
        }}
      >
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo size={30} />
            <p
              className="text-sm leading-relaxed"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              TruthVision is a digital forensics and video authenticity platform built to help reviewers evaluate deepfake indicators, inspect frames, and read grounded AI explanations.
            </p>
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm list-none p-0 m-0">
              {[
                { to: '/', label: 'Home' },
                { to: '/detect', label: 'Detect Video' },
                { to: '/dashboard', label: 'Results Dashboard' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="no-underline font-medium transition-colors hover:text-[var(--md-primary)]"
                    style={{ color: 'var(--md-on-surface-variant)' }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider">
              Privacy &amp; Data Handling
            </h3>
            <p
              className="mt-4 text-sm leading-relaxed"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              Uploaded videos are processed transiently and are never stored permanently in browser storage.
            </p>
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider">
              Contact
            </h3>
            <div
              className="mt-4 space-y-2.5 text-sm"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              <p>
                Support:{' '}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="no-underline font-medium hover:underline"
                  style={{ color: 'var(--md-primary)' }}
                >
                  {CONTACT_EMAIL}
                </a>
              </p>
            </div>
          </div>
        </div>

        <div
          className="mt-10 pt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs"
          style={{
            borderTop:
              '1px solid color-mix(in srgb, var(--md-outline-variant) 50%, transparent)',
            color: 'var(--md-on-surface-variant)',
          }}
        >
          <span>TruthVision Video Verification Platform</span>
          <span>
            Automated detection supports human review and does not constitute standalone proof.
          </span>
        </div>
      </div>
    </footer>
  );
}
