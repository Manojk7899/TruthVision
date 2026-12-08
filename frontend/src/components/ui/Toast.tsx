import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastInput {
  type?: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
  durationMs?: number;
}

interface ToastItem extends ToastInput {
  id: string;
}

interface ToastContextValue {
  showToast: (toast: ToastInput) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (input: ToastInput) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const item: ToastItem = { ...input, id };
      setToasts((prev) => [...prev.slice(-2), item]);

      window.setTimeout(() => {
        dismissToast(id);
      }, input.durationMs ?? 3600);
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      <div
        className="no-print fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2.5 px-4 pointer-events-none w-full max-w-md"
        aria-live="polite"
      >
        <AnimatePresence>
          {toasts.map((toast) => {
            const Icon =
              toast.type === 'success'
                ? CheckCircle2
                : toast.type === 'error'
                  ? AlertCircle
                  : Info;

            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 24, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 14, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                className="pointer-events-auto flex w-full items-center justify-between gap-3 px-4 py-3"
                style={{
                  backgroundColor: 'var(--md-inverse-surface)',
                  color: 'var(--md-inverse-on-surface)',
                  borderRadius: '20px',
                  boxShadow: 'var(--md-shadow-lg)',
                }}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <Icon
                    size={18}
                    className="shrink-0 mt-0.5"
                    style={{ color: 'var(--md-inverse-primary)' }}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-snug">{toast.title}</p>
                    {toast.description && (
                      <p className="text-xs opacity-80 truncate mt-0.5">
                        {toast.description}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  className="p-1.5 rounded-full cursor-pointer opacity-75 hover:opacity-100 transition-opacity"
                  style={{
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: 'inherit',
                  }}
                  aria-label="Dismiss notification"
                >
                  <X size={15} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
