import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Leaf } from 'lucide-react';

export interface BotanicalPreloaderProps {
  /** Target loading progress in 0..100. */
  progress: number;
  /** True once video buffer is ready (or safety timeout fired). */
  ready: boolean;
  /** Invoked after the preloader exit animation completes. */
  onExited: () => void;
}

/**
 * Full-screen dark-botanical preloader overlay that smoothly counts 0% -> 100%
 * while buffering the hero video, then slides and fades away via GSAP.
 */
export function BotanicalPreloader({
  progress,
  ready,
  onExited,
}: BotanicalPreloaderProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const exitedRef = useRef(false);
  const onExitedRef = useRef(onExited);
  const [displayPercent, setDisplayPercent] = useState(0);
  const counterProxyRef = useRef({ value: 0 });

  useEffect(() => {
    onExitedRef.current = onExited;
  });

  // Smoothly tween displayed percentage toward the latest target progress.
  useEffect(() => {
    const target = ready ? 100 : Math.max(displayPercent, Math.min(99, Math.round(progress)));
    const tween = gsap.to(counterProxyRef.current, {
      value: target,
      duration: ready ? 0.42 : 0.35,
      ease: 'power2.out',
      onUpdate: () => {
        setDisplayPercent(Math.round(counterProxyRef.current.value));
      },
      onComplete: () => {
        if (!ready || exitedRef.current) return;
        exitedRef.current = true;

        const overlay = overlayRef.current;
        const inner = contentRef.current;
        if (!overlay) {
          onExitedRef.current();
          return;
        }

        const tl = gsap.timeline({
          onComplete: () => onExitedRef.current(),
        });
        if (inner) {
          tl.to(inner, {
            opacity: 0,
            y: -18,
            duration: 0.3,
            ease: 'power2.in',
          });
        }
        tl.to(
          overlay,
          {
            yPercent: -100,
            opacity: 0.96,
            duration: 0.65,
            ease: 'power3.inOut',
          },
          '-=0.12',
        );
      },
    });

    return () => {
      tween.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, ready]);

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-live="polite"
      aria-label={`Loading Plantify experience ${displayPercent}%`}
      onWheel={(event) => event.preventDefault()}
      className="fixed inset-0 z-50 flex touch-none flex-col items-center justify-center bg-text-primary px-6 text-bg-surface select-none"
    >
      <div
        ref={contentRef}
        className="flex w-full max-w-sm flex-col items-center gap-6 text-center"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-border-default/35 bg-accent-primary text-border-default">
            <Leaf className="h-5 w-5 animate-pulse" aria-hidden="true" />
          </span>
          <span className="font-display text-3xl font-semibold tracking-tight text-bg-surface sm:text-4xl">
            Plantify
          </span>
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-border-default">
          Preparing Botanical Sanctuary
        </p>

        <div className="w-full space-y-2.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-accent-primary">
            <div
              className="h-full rounded-full bg-accent-leaf transition-[width] duration-150 ease-out"
              style={{ width: `${displayPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs font-medium text-border-default">
            <span>Buffering greenhouse scene</span>
            <span className="font-mono text-sm font-semibold text-bg-surface tabular-nums">
              {displayPercent}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
