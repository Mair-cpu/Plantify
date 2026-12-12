export interface SkeletonProps {
  className?: string;
}

/**
 * Neutral loading placeholder that reserves space and avoids layout shift.
 */
export function Skeleton({ className = 'h-5 w-full' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={[
        'animate-pulse rounded-xl bg-border-default/40 motion-safe-only',
        className,
      ].join(' ')}
    />
  );
}
