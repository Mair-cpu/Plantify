import type { ReactNode } from 'react';
import { Sprout } from 'lucide-react';
import { Card } from './Card';

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
}

/**
 * Friendly empty state card with icon, clear message, and optional action button.
 */
export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <Card padding="lg" className="flex flex-col items-center gap-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-bg-base text-accent-primary">
        {icon ?? <Sprout className="h-6 w-6" aria-hidden="true" />}
      </div>
      <div className="max-w-md space-y-1">
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="text-sm text-text-muted">{description}</p>
      </div>
      {action ? <div>{action}</div> : null}
    </Card>
  );
}
