import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useScrollProgress } from '../hooks/useScrollProgress';
import type { ExpressivePalette, ThemeMode } from '../hooks/useTheme';
import { FloatingUtilities } from './FloatingUtilities';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

interface LayoutProps {
  children: ReactNode;
  theme: ThemeMode;
  onToggleTheme: () => void;
  palette: ExpressivePalette;
  onChangePalette: (palette: ExpressivePalette) => void;
}

export function Layout({
  children,
  theme,
  onToggleTheme,
  palette,
  onChangePalette,
}: LayoutProps) {
  const { progress, showBackToTop } = useScrollProgress();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Navbar
        theme={theme}
        onToggleTheme={onToggleTheme}
        palette={palette}
        onChangePalette={onChangePalette}
        scrollProgress={progress}
      />

      <main id="main-content" className="flex-1">
        <motion.div
          key={location.pathname}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            type: 'spring',
            stiffness: 380,
            damping: 32,
            duration: prefersReducedMotion ? 0 : undefined,
          }}
        >
          {children}
        </motion.div>
      </main>

      <Footer />
      <FloatingUtilities showBackToTop={showBackToTop} />
    </div>
  );
}
