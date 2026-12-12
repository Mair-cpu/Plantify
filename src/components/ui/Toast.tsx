import { useEffect, useRef } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastTone = 'success' | 'error' | 'info';

export interface ToastProps {
  message: string | null;
  tone?: ToastTone;
  onDismiss: () => void;
  durationMs?: number;
  toastKey?: number;
}

const toneStyles: Record<ToastTone, string> = {
  success: 'border-state-success/30 bg-state-success-bg text-state-success',
  error: 'border-state-error/30 bg-state-error-bg text-state-error',
  info: 'border-border-default bg-bg-surface text-text-primary',
};

/**
 * Accessible transient status notification using polite/assertive live region semantics.
 */
export function Toast({
  message,
  tone = 'info',
  onDismiss,
  durationMs = 8000,
  toastKey = 0,
}: ToastProps) {
  const dismissRef = useRef(onDismiss);
  useEffect(() => {
    dismissRef.current = onDismiss;
  });

  useEffect(() => {
    if (!message || durationMs <= 0) return;
    const timer = window.setTimeout(() => dismissRef.current(), durationMs);
    return () => window.clearTimeout(timer);
  }, [message, durationMs, toastKey]);

  if (!message) return null;

  const Icon =
    tone === 'success' ? CheckCircle2 : tone === 'error' ? AlertCircle : Info;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      aria-live={tone === 'error' ? 'assertive' : 'polite'}
      className={[
        'fixed bottom-5 right-5 z-50 flex max-w-md items-center gap-3 rounded-2xl border px-4 py-3 shadow-lg',
        toneStyles[tone],
      ].join(' ')}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      <p className="text-sm font-medium">{message}</p>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={onDismiss}
        className="ml-auto inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full hover:bg-bg-base/60 cursor-pointer"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
