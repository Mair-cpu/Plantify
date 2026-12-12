import type { ReactNode } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Leaf } from 'lucide-react';

export type BadgeTone = 'success' | 'warning' | 'error' | 'neutral';

export interface BadgeProps {
  tone?: BadgeTone;
  label: string;
  icon?: ReactNode;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  success: 'bg-state-success-bg text-state-success border-state-success/25',
  warning: 'bg-state-warning-bg text-state-warning border-state-warning/25',
  error: 'bg-state-error-bg text-state-error border-state-error/25',
  neutral: 'bg-bg-base text-text-primary border-border-default',
};

const defaultIcons: Record<BadgeTone, ReactNode> = {
  success: <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />,
  warning: <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />,
  error: <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />,
  neutral: <Leaf className="h-4 w-4 shrink-0" aria-hidden="true" />,
};

/**
 * Status pill that always pairs semantic color with an icon and text label.
 */
export function Badge({
  tone = 'neutral',
  label,
  icon,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium leading-none',
        toneClasses[tone],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {icon ?? defaultIcons[tone]}
      <span>{label}</span>
    </span>
  );
}
