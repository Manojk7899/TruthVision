import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

interface FloatingUtilitiesProps {
  showBackToTop: boolean;
}

export function FloatingUtilities({ showBackToTop }: FloatingUtilitiesProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {showBackToTop && (
        <motion.div
          initial={{ opacity: 0, scale: 0.7, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.7, y: 16 }}
          transition={{ type: 'spring', stiffness: 420, damping: 26 }}
          className="tv-floating-controls no-print fixed bottom-6 right-6 z-30"
        >
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            title="Back to top"
            className="m3e-fab flex h-14 w-14 items-center justify-center cursor-pointer border-0"
            style={{
              backgroundColor: 'var(--md-primary-container)',
              color: 'var(--md-on-primary-container)',
            }}
          >
            <ArrowUp size={20} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
