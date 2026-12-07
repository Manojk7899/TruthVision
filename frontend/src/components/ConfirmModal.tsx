import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './ui/Button';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title={title}
      maxWidthClass="max-w-md"
      footer={
        <>
          <Button variant="text" size="sm" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            variant="filled"
            size="sm"
            onClick={onConfirm}
            style={
              destructive
                ? {
                    backgroundColor: 'var(--status-error)',
                    color: '#FFFFFF',
                  }
                : undefined
            }
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-3.5 text-sm">
        {destructive && (
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: 'var(--status-error-bg)',
              color: 'var(--status-error)',
            }}
          >
            <AlertTriangle size={18} />
          </span>
        )}
        <p
          className="leading-relaxed"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          {message}
        </p>
      </div>
    </Modal>
  );
}
