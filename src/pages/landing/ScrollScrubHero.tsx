import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ChevronDown, Sparkles, Stethoscope } from 'lucide-react';

export interface ScrollScrubHeroProps {
  videoSrc: string;
  prefersReducedMotion: boolean;
  onVideoReady: () => void;
}

/**
 * Full-viewport sticky scroll-scrubbed hero using native CSS `position: sticky`
 * (preventing `.pin-spacer` fixed-positioning left-edge/scrollbar shifts) paired with
 * GSAP ScrollTrigger (`scrub: 1.2`) + `gsap.quickTo` across 180% mobile / 220% desktop scroll.
 */
export function ScrollScrubHero({
  videoSrc,
  prefersReducedMotion,
  onVideoReady,
}: ScrollScrubHeroProps) {
  const trackRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const climaxRef = useRef<HTMLDivElement>(null);
  const triggerEndRef = useRef<number | null>(null);
  const readyNotifiedRef = useRef(false);
  const iosUnlockedRef = useRef(false);
  const ctaEnabledRef = useRef(prefersReducedMotion);
  const onVideoReadyRef = useRef(onVideoReady);

  const [ctaInteractive, setCtaInteractive] = useState(false);
  const isCtaInteractive = prefersReducedMotion || ctaInteractive;

  useEffect(() => {
    onVideoReadyRef.current = onVideoReady;
  });

  // Unlock iOS Safari hardware frame-decoding (`play().then(() => pause())`) and notify parent when buffered.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    function unlockIosDecoder(vid: HTMLVideoElement) {
      if (iosUnlockedRef.current || prefersReducedMotion) return;
      iosUnlockedRef.current = true;
      const savedTime = vid.currentTime;
      const playPromise = vid.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            vid.pause();
            if (window.scrollY < 10) {
              vid.currentTime = savedTime || 0;
            }
          })
          .catch(() => {
            iosUnlockedRef.current = false;
          });
      }
    }

    function markReady() {
      const vid = videoRef.current;
      if (!vid) return;

      if (prefersReducedMotion) {
        if (Number.isFinite(vid.duration) && vid.duration > 0) {
          vid.currentTime = Math.max(0, vid.duration - 0.05);
        }
      } else {
        if (vid.currentTime !== 0 && window.scrollY < 10) {
          vid.currentTime = 0;
        }
        unlockIosDecoder(vid);
      }

      if (!readyNotifiedRef.current) {
        readyNotifiedRef.current = true;
        onVideoReadyRef.current();
      }
    }

    const handleLoadedMetadata = () => {
      if (prefersReducedMotion && Number.isFinite(video.duration) && video.duration > 0) {
        video.currentTime = Math.max(0, video.duration - 0.05);
      }
      if (video.readyState >= 4) {
        markReady();
      }
    };

    const handleCanPlayThrough = () => {
      markReady();
    };

    const handleFirstTouch = () => {
      if (videoRef.current) {
        unlockIosDecoder(videoRef.current);
      }
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('canplaythrough', handleCanPlayThrough);
    video.addEventListener('loadeddata', handleCanPlayThrough);
    window.addEventListener('touchstart', handleFirstTouch, {
      once: true,
      passive: true,
    });

    if (video.readyState >= 3) {
      markReady();
    }

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('canplaythrough', handleCanPlayThrough);
      video.removeEventListener('loadeddata', handleCanPlayThrough);
      window.removeEventListener('touchstart', handleFirstTouch);
    };
  }, [videoSrc, prefersReducedMotion]);

  // Sticky ScrollTrigger timeline (`scrub: 1.2`) + `gsap.quickTo` frame interpolation.
  useEffect(() => {
    if (prefersReducedMotion) {
      ctaEnabledRef.current = true;
      triggerEndRef.current = null;
      return;
    }
    ctaEnabledRef.current = false;

    const track = trackRef.current;
    const video = videoRef.current;
    const intro = introRef.current;
    const climax = climaxRef.current;
    if (!track || !video || !intro || !climax) return;

    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const timelinePlayhead = { progress: 0 };
    const videoPlayhead = { smoothed: 0 };
    const smoothToProgress = gsap.quickTo(videoPlayhead, 'smoothed', {
      duration: 0.14,
      ease: 'power2.out',
    });

    const syncVideoFrame = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      const maxTime = Math.max(0, video.duration - 0.04);
      const targetTime = Math.min(
        maxTime,
        Math.max(0, videoPlayhead.smoothed * maxTime),
      );
      if (!video.seeking && Math.abs(video.currentTime - targetTime) > 0.006) {
        video.currentTime = targetTime;
      }
    };

    video.addEventListener('seeked', syncVideoFrame);
    gsap.ticker.add(syncVideoFrame);

    const ctx = gsap.context(() => {
      gsap.set(intro, { opacity: 1, y: 0 });
      gsap.set(climax, { opacity: 0, y: 32 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top 65px',
          end: 'bottom bottom',
          scrub: 1.2,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            triggerEndRef.current = self.end;
          },
          onUpdate: (self) => {
            triggerEndRef.current = self.end;
            const enable = self.progress >= 0.75;
            if (ctaEnabledRef.current !== enable) {
              ctaEnabledRef.current = enable;
              setCtaInteractive(enable);
            }
          },
        },
      });

      tl.to(
        timelinePlayhead,
        {
          progress: 1,
          duration: 1,
          ease: 'none',
          onUpdate: () => {
            smoothToProgress(timelinePlayhead.progress);
          },
        },
        0,
      );

      // 0% -> 25%: glassmorphic opening headline & scroll cue fade upward and out.
      tl.to(
        intro,
        {
          opacity: 0,
          y: -26,
          duration: 0.2,
          ease: 'power2.out',
        },
        0.05,
      );

      // 78% -> 100%: glassmorphism sanctuary climax card rises and fades in.
      tl.to(
        climax,
        {
          opacity: 1,
          y: 0,
          duration: 0.19,
          ease: 'power2.out',
        },
        0.78,
      );
    }, track);

    return () => {
      gsap.ticker.remove(syncVideoFrame);
      video.removeEventListener('seeked', syncVideoFrame);
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  function handleClimaxFocus() {
    if (
      !prefersReducedMotion &&
      !ctaEnabledRef.current &&
      triggerEndRef.current !== null
    ) {
      window.scrollTo({ top: triggerEndRef.current, behavior: 'auto' });
    }
  }

  return (
    <section
      ref={trackRef}
      aria-label="Plantify greenhouse sanctuary hero"
      className={
        prefersReducedMotion
          ? 'hero-viewport relative w-full'
          : 'relative h-[280dvh] w-full md:h-[320dvh]'
      }
    >
      <div className="hero-viewport sticky top-[65px] left-0 w-full overflow-hidden bg-text-primary">
        <video
          ref={videoRef}
          src={videoSrc}
          poster={
            prefersReducedMotion
              ? '/videos/hero-poster-end.webp'
              : '/videos/hero-poster-start.webp'
          }
          muted
          playsInline
          preload="auto"
          width={1280}
          height={720}
          aria-hidden="true"
          className="absolute inset-0 block h-full w-full object-cover object-center"
        />

        {/* Soft botanical contrast veil */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-text-primary/40 via-text-primary/15 to-text-primary/60"
        />

        {/* Opening Glassmorphic Hero Card & Scroll Cue (0% - 25% scroll) */}
        {!prefersReducedMotion ? (
          <div
            ref={introRef}
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between px-4 py-6 text-center text-bg-surface sm:px-6 sm:py-10"
          >
            <div className="glass-hero-top my-auto w-full max-w-2xl space-y-4 rounded-3xl px-6 py-7 sm:px-10 sm:py-10">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-bg-surface/30 bg-bg-surface/15 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-bg-surface backdrop-blur-md sm:px-4 sm:text-xs sm:tracking-[0.2em]">
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Living Botanical Experience</span>
              </span>
              <p className="font-display text-[clamp(1.75rem,5vw,3.75rem)] leading-[1.1] font-semibold tracking-tight text-bg-surface">
                Every Drop Nurtures Life
              </p>
              <p className="mx-auto max-w-lg text-sm text-bg-surface/85 sm:text-base">
                Scroll gently through the rain-kissed canopy into your sunlit botanical greenhouse.
              </p>
            </div>

            <div className="glass-hero-top inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-bg-surface sm:text-xs">
              <span>Scroll to explore</span>
              <ChevronDown className="h-4 w-4 animate-bounce" aria-hidden="true" />
            </div>
          </div>
        ) : null}

        {/* Climax Glassmorphism Sanctuary CTA Overlay (78% - 100% scroll; immediate under reduced motion) */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 py-6 sm:px-6 sm:py-8">
          <div
            ref={climaxRef}
            onFocusCapture={handleClimaxFocus}
            className={[
              'glass-panel w-full max-w-2xl rounded-3xl p-6 text-center sm:p-10',
              isCtaInteractive ? 'pointer-events-auto' : 'pointer-events-none',
            ].join(' ')}
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent-primary sm:text-xs sm:tracking-[0.22em]">
              YOUR BOTANICAL SANCTUARY
            </p>

            <h1 className="mt-2.5 text-[clamp(1.75rem,5vw,3.75rem)] leading-[1.12] font-semibold text-text-primary sm:mt-3">
              A Sanctuary Built For Every Plant
            </h1>

            <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-text-muted sm:mt-4 sm:text-lg">
              Diagnose leaf health instantly with AI, shop curated botanicals, and nurture your indoor jungle.
            </p>

            <div className="mt-5 flex w-full flex-col items-stretch justify-center gap-3 sm:mt-7 sm:w-auto sm:flex-row sm:items-center">
              <Link
                to="/store"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-accent-primary px-6 py-3 text-base font-semibold text-bg-surface transition-colors duration-200 hover:bg-accent-hover sm:w-auto sm:px-7"
              >
                <span>Shop the Collection</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>

              <Link
                to="/detect"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-border-default bg-bg-surface/85 px-6 py-3 text-base font-semibold text-text-primary backdrop-blur-sm transition-colors duration-200 hover:border-accent-hover hover:bg-bg-surface sm:w-auto sm:px-7"
              >
                <Stethoscope className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Consult Plant Doctor</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
