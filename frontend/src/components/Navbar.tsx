import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Menu, Moon, Palette, Sun, X } from 'lucide-react';
import {
  EXPRESSIVE_PALETTES,
  type ExpressivePalette,
  type ThemeMode,
} from '../hooks/useTheme';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  palette: ExpressivePalette;
  onChangePalette: (palette: ExpressivePalette) => void;
  scrollProgress: number;
}

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/detect', label: 'Detect Video' },
  { to: '/dashboard', label: 'Dashboard' },
];

export function Navbar({
  theme,
  onToggleTheme,
  palette,
  onChangePalette,
  scrollProgress,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const paletteRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!paletteOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (!paletteRef.current?.contains(e.target as Node)) {
        setPaletteOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPaletteOpen(false);
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [paletteOpen]);

  return (
    <header className="no-print sticky top-0 z-40 pt-3 px-3 sm:px-6 pointer-events-none">
      <div className="mx-auto max-w-6xl pointer-events-auto">
        <div
          className="relative flex h-16 items-center justify-between gap-3 px-4 sm:px-5 backdrop-blur-xl transition-colors"
          style={{
            backgroundColor:
              'color-mix(in srgb, var(--md-surface-container-low) 88%, transparent)',
            borderRadius: '9999px',
            border:
              '1px solid color-mix(in srgb, var(--md-outline-variant) 55%, transparent)',
            boxShadow: 'var(--md-shadow-md)',
          }}
        >
          {/* Expressive scroll progress indicator */}
          <div
            className="tv-scroll-progress pointer-events-none absolute bottom-0 left-8 right-8 h-[3px] overflow-hidden rounded-full"
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full transition-[width] duration-75"
              style={{
                width: `${scrollProgress}%`,
                backgroundColor: 'var(--md-primary)',
              }}
            />
          </div>

          <Link
            to="/"
            className="no-underline shrink-0 focus-visible:rounded-full"
            aria-label="TruthVision Home"
          >
            <BrandLogo />
          </Link>

          {/* Centered M3 Expressive Segmented Pill Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-1 p-1 rounded-full"
            style={{
              backgroundColor: 'var(--md-surface-container)',
            }}
          >
            {NAV_LINKS.map((item) => {
              const isActive =
                item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to);

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className="relative rounded-full px-4 py-2 text-sm font-semibold no-underline whitespace-nowrap transition-colors"
                  style={{
                    color: isActive
                      ? 'var(--md-on-primary-container)'
                      : 'var(--md-on-surface-variant)',
                  }}
                >
                  {isActive && (
                    <motion.span
                      layoutId="v7-m3e-active-nav"
                      transition={{
                        type: 'spring',
                        stiffness: 480,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-full"
                      style={{
                        backgroundColor: 'var(--md-primary-container)',
                      }}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Right action cluster */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Dynamic Color Palette Switcher */}
            <div ref={paletteRef} className="relative">
              <button
                type="button"
                onClick={() => setPaletteOpen((prev) => !prev)}
                aria-expanded={paletteOpen}
                aria-label="Change Material Expressive color seed"
                title="Dynamic Color Seed"
                className="m3e-morph-pill inline-flex h-10 items-center gap-1.5 px-3 text-xs font-semibold cursor-pointer border-0 transition-colors hover:brightness-95"
                style={{
                  backgroundColor: 'var(--md-tertiary-container)',
                  color: 'var(--md-on-tertiary-container)',
                }}
              >
                <Palette size={15} />
                <span className="hidden lg:inline">Theme</span>
              </button>

              {paletteOpen && (
                <div
                  className="absolute right-0 top-[calc(100%+10px)] z-50 w-60 p-3 space-y-2.5"
                  style={{
                    backgroundColor: 'var(--md-surface-container-high)',
                    borderRadius: '24px',
                    boxShadow: 'var(--md-shadow-lg)',
                    border:
                      '1px solid color-mix(in srgb, var(--md-outline-variant) 60%, transparent)',
                  }}
                >
                  <div className="px-1">
                    <p className="font-display text-xs font-bold uppercase tracking-wider">
                      Dynamic Color Seed
                    </p>
                    <p
                      className="text-[11px] mt-0.5"
                      style={{ color: 'var(--md-on-surface-variant)' }}
                    >
                      M3 Expressive tonal palettes
                    </p>
                  </div>

                  <div className="space-y-1">
                    {EXPRESSIVE_PALETTES.map((opt) => {
                      const active = palette === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            onChangePalette(opt.id);
                            setPaletteOpen(false);
                          }}
                          className="flex w-full items-center justify-between gap-2.5 rounded-[16px] px-3 py-2 text-left text-xs font-semibold cursor-pointer border-0 transition-colors hover:bg-[var(--md-surface-container-highest)]"
                          style={{
                            backgroundColor: active
                              ? 'var(--md-primary-container)'
                              : 'transparent',
                            color: active
                              ? 'var(--md-on-primary-container)'
                              : 'var(--md-on-surface)',
                          }}
                        >
                          <span className="flex items-center gap-2.5">
                            <span
                              className="h-4 w-4 rounded-full shrink-0 border border-black/15"
                              style={{
                                background: `linear-gradient(135deg, ${opt.swatch} 50%, ${opt.secondarySwatch} 50%)`,
                              }}
                            />
                            <span>{opt.name}</span>
                          </span>
                          {active && <Check size={14} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
              }
              title={
                theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
              }
              className="m3e-morph-pill inline-flex h-10 w-10 items-center justify-center cursor-pointer border-0 transition-colors hover:bg-[var(--md-surface-container-high)]"
              style={{
                backgroundColor: 'var(--md-surface-container)',
                color: 'var(--md-on-surface)',
              }}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="md:hidden m3e-morph-pill inline-flex h-10 w-10 items-center justify-center cursor-pointer border-0"
              style={{
                backgroundColor: 'var(--md-secondary-container)',
                color: 'var(--md-on-secondary-container)',
              }}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Expressive Pill Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden mt-2 p-2.5 space-y-1"
            style={{
              backgroundColor: 'var(--md-surface-container-high)',
              borderRadius: '24px',
              boxShadow: 'var(--md-shadow-lg)',
              border:
                '1px solid color-mix(in srgb, var(--md-outline-variant) 55%, transparent)',
            }}
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-11 items-center rounded-full px-4 text-sm font-semibold no-underline transition-colors"
                style={({ isActive }) => ({
                  color: isActive
                    ? 'var(--md-on-primary-container)'
                    : 'var(--md-on-surface)',
                  backgroundColor: isActive
                    ? 'var(--md-primary-container)'
                    : 'transparent',
                })}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
