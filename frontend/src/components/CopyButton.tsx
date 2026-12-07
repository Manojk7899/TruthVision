import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from './ui/Button';
import { useToast } from './ui/Toast';

interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  toastMessage?: string;
}

export function CopyButton({
  text,
  label = 'Copy',
  copiedLabel = 'Copied',
  toastMessage = 'Copied to clipboard',
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      showToast({
        type: 'success',
        title: toastMessage,
        durationMs: 2200,
      });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast({
        type: 'error',
        title: 'Clipboard access blocked',
        description: 'Copy manually from the report view.',
      });
    }
  };

  return (
    <Button
      variant={copied ? 'tonal' : 'outlined'}
      size="sm"
      onClick={handleCopy}
      leftIcon={copied ? <Check size={13} /> : <Copy size={13} />}
    >
      {copied ? copiedLabel : label}
    </Button>
  );
}
