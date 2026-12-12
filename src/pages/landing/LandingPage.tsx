import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  ArrowRight,
  Camera,
  Flower2,
  Leaf,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sprout,
  Stethoscope,
  Sun,
  Wrench,
} from 'lucide-react';
import { Badge, Card, Skeleton } from '../../components/ui';
import { ProductCard } from '../../features/products/ProductCard';
import { useDocumentTitle } from '../../routes/useDocumentTitle';
import { isFirebaseConfigured } from '../../services/firebase';
import { preloadVideoAsset } from '../../services/mediaPreloadService';
import { listProducts, peekCachedProducts } from '../../services/productService';
import type { Product, ProductCategory } from '../../types';
import { BotanicalPreloader } from './BotanicalPreloader';
import { ScrollScrubHero } from './ScrollScrubHero';
import { usePrefersReducedMotion } from './useLandingCapabilities';

const HERO_VIDEO_URL = '/videos/hero-plant.mp4';
const PRELOADER_MAX_TIMEOUT_MS = 4500;
const HERO_BUFFERED_SESSION_KEY = 'plantify.session.heroBuffered.v1';

function isHeroAlreadyBufferedInSession(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(HERO_BUFFERED_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markHeroBufferedInSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(HERO_BUFFERED_SESSION_KEY, '1');
  } catch {
    // Ignore storage restrictions.
  }
}

interface CategoryTile {
  category: ProductCategory;
  title: string;
  blurb: string;
  icon: typeof Leaf;
}

const CATEGORY_TILES: CategoryTile[] = [
  {
    category: 'indoor',
    title: 'Indoor Plants',
    blurb: 'Lush foliage that thrives in living rooms and bright studies.',
    icon: Leaf,
  },
  {
    category: 'outdoor',
    title: 'Outdoor Plants',
    blurb: 'Sun-loving perennials, herbs, and patio greenery.',
    icon: Sun,
  },
  {
    category: 'succulents',
    title: 'Succulents',
    blurb: 'Low-water sculptural varieties built for busy schedules.',
    icon: Flower2,
  },
  {
    category: 'seeds',
    title: 'Seeds',
    blurb: 'Start heirloom flowers, greens, and kitchen herbs from scratch.',
    icon: Sprout,
  },
  {
    category: 'tools',
    title: 'Tools & Remedies',
    blurb: 'Targeted fungicides, shears, and care gear linked to Plant Doctor.',
    icon: Wrench,
  },
];

export default function LandingPage() {
  useDocumentTitle('Home');
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const [videoSrc, setVideoSrc] = useState<string>(HERO_VIDEO_URL);
  const [preloadPercent, setPreloadPercent] = useState<number>(() =>
    isHeroAlreadyBufferedInSession() ? 100 : 0,
  );
  const [preloadReady, setPreloadReady] = useState<boolean>(
    () => prefersReducedMotion || isHeroAlreadyBufferedInSession(),
  );
  const [preloaderActive, setPreloaderActive] = useState<boolean>(
    () => !prefersReducedMotion && !isHeroAlreadyBufferedInSession(),
  );

  const [featured, setFeatured] = useState<Product[]>(() =>
    (peekCachedProducts() ?? []).slice(0, 4),
  );
  const [loadingFeatured, setLoadingFeatured] = useState<boolean>(
    () => isFirebaseConfigured && peekCachedProducts() === null,
  );

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    let active = true;
    void listProducts()
      .then((items) => {
        if (active) setFeatured(items.slice(0, 4));
      })
      .catch(() => {
        if (active) setFeatured([]);
      })
      .finally(() => {
        if (active) setLoadingFeatured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Preload `/videos/hero-plant.mp4` into memory with byte progress and a 4.5s max safety timeout.
  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    let active = true;
    let revokeBlob: (() => void) | null = null;
    const abortController = new AbortController();

    const safetyTimer = window.setTimeout(() => {
      if (!active) return;
      setPreloadPercent(100);
      setPreloadReady(true);
    }, PRELOADER_MAX_TIMEOUT_MS);

    void preloadVideoAsset(
      HERO_VIDEO_URL,
      (ratio) => {
        if (!active) return;
        setPreloadPercent(Math.round(ratio * 92));
      },
      PRELOADER_MAX_TIMEOUT_MS,
      abortController.signal,
    ).then((result) => {
      if (!active) {
        result.revoke();
        return;
      }
      revokeBlob = result.revoke;
      setVideoSrc(result.src);
      setPreloadPercent((prev) => Math.max(prev, 95));
      if (result.timedOut) {
        setPreloadPercent(100);
        setPreloadReady(true);
      }
    });

    return () => {
      active = false;
      window.clearTimeout(safetyTimer);
      abortController.abort();
      if (revokeBlob) {
        revokeBlob();
      }
    };
  }, [prefersReducedMotion]);

  // Lock Lenis smooth scrolling while the preloader is active (without toggling html overflow, avoiding 14px scrollbar width shifts).
  const shouldShowPreloader = preloaderActive && !prefersReducedMotion;

  useEffect(() => {
    if (!shouldShowPreloader) {
      lenisRef.current?.start();
      return;
    }
    window.scrollTo(0, 0);
    lenisRef.current?.stop();
  }, [shouldShowPreloader]);

  // Shared Lenis + GSAP ScrollTrigger animation loop (disabled under prefers-reduced-motion).
  useEffect(() => {
    if (prefersReducedMotion) {
      lenisRef.current = null;
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      autoRaf: false,
      allowNestedScroll: true,
      lerp: 0.08,
      smoothWheel: true,
      syncTouch: false,
    });
    lenisRef.current = lenis;

    if (shouldShowPreloader) {
      lenis.stop();
    }

    lenis.on('scroll', ScrollTrigger.update);

    const onLenisTick = (timeSeconds: number) => {
      lenis.raf(timeSeconds * 1000);
    };

    gsap.ticker.add(onLenisTick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>('[data-reveal]');
      targets.forEach((element) => {
        gsap.from(element, {
          opacity: 0,
          y: 26,
          duration: 0.6,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: element,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => {
      gsap.ticker.remove(onLenisTick);
      ctx.revert();
      lenis.destroy();
      lenisRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReducedMotion]);

  const handleVideoElementReady = useCallback(() => {
    markHeroBufferedInSession();
    setPreloadPercent(100);
    setPreloadReady(true);
  }, []);

  const handlePreloaderExited = useCallback(() => {
    markHeroBufferedInSession();
    setPreloaderActive(false);
    lenisRef.current?.start();
    ScrollTrigger.refresh();
  }, []);

  return (
    <div ref={rootRef} className="relative w-full overflow-x-clip">
      {/* Subtle botanical ambient glows strictly clipped inside page bounds */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute top-[110dvh] -left-24 h-80 w-80 rounded-full bg-border-default/45 blur-3xl" />
        <div className="absolute top-[175dvh] -right-24 h-96 w-96 rounded-full bg-accent-leaf/25 blur-3xl" />
      </div>
      {shouldShowPreloader ? (
        <BotanicalPreloader
          progress={preloadPercent}
          ready={preloadReady}
          onExited={handlePreloaderExited}
        />
      ) : null}

      {/* 1. Pinned 100vh Scroll-Scrubbed Greenhouse Hero Video */}
      <ScrollScrubHero
        videoSrc={videoSrc}
        prefersReducedMotion={prefersReducedMotion}
        onVideoReady={handleVideoElementReady}
      />

      {/* 2. Shop by Category */}
      <section
        data-reveal
        aria-labelledby="categories-heading"
        className="below-fold-section mx-auto w-full max-w-[1480px] space-y-6 px-4 pt-14 pb-10 sm:px-6 sm:pt-20 sm:pb-14 lg:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="categories-heading"
              className="text-2xl font-semibold sm:text-3xl"
            >
              Explore by garden corner
            </h2>
            <p className="mt-1 text-text-muted">
              Jump straight into the plants, seeds, or remedies your space needs.
            </p>
          </div>
          <Link
            to="/store"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-accent-primary hover:text-accent-hover"
          >
            <span>View full catalog</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORY_TILES.map((tile) => {
            const Icon = tile.icon;
            return (
              <li key={tile.category}>
                <Link
                  to={`/store?category=${tile.category}`}
                  className="glass-panel group flex h-full flex-col justify-between gap-4 rounded-2xl p-5 transition-colors duration-200 hover:border-accent-hover"
                >
                  <div className="space-y-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-bg-base text-accent-primary transition-colors duration-200 group-hover:bg-accent-primary group-hover:text-bg-surface">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-lg font-semibold text-text-primary">
                      {tile.title}
                    </h3>
                    <p className="text-sm text-text-muted">{tile.blurb}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-primary group-hover:text-accent-hover">
                    <span>Browse</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 3. Featured Plants (real Firestore catalog) */}
      <section
        data-reveal
        aria-labelledby="featured-heading"
        className="below-fold-section mx-auto w-full max-w-[1480px] space-y-6 px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="featured-heading"
              className="text-2xl font-semibold sm:text-3xl"
            >
              Fresh from the greenhouse
            </h2>
            <p className="mt-1 text-text-muted">
              Live stock and honest care ratings, ready for cash on delivery.
            </p>
          </div>
          <Link
            to="/store"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-accent-primary hover:text-accent-hover"
          >
            <span>All plants &amp; tools</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loadingFeatured ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, idx) => (
              <Skeleton key={idx} className="aspect-[4/5] w-full" />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <Card
            padding="lg"
            className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <h3 className="text-xl font-semibold">
                Greenhouse shelves are ready for your first plants
              </h3>
              <p className="text-sm text-text-muted">
                Add products in the Admin Workspace and they will appear here and in the store automatically.
              </p>
            </div>
            <Link
              to="/store"
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-full bg-accent-primary px-6 py-2.5 text-sm font-medium text-bg-surface hover:bg-accent-hover"
            >
              Visit Store
            </Link>
          </Card>
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 4. Plant Doctor Demo / Walkthrough */}
      <section
        data-reveal
        aria-labelledby="doctor-demo-heading"
        className="below-fold-section mx-auto w-full max-w-[1480px] px-4 pt-10 pb-16 sm:px-6 sm:pt-14 sm:pb-24 lg:px-8"
      >
        <div className="glass-panel space-y-6 rounded-3xl p-5 sm:space-y-8 sm:p-8">
          <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:flex-wrap sm:items-start">
            <div className="max-w-2xl space-y-2">
              <Badge tone="warning" label="Checks Healthy, Powdery Mildew & Leaf Rust" />
              <h2
                id="doctor-demo-heading"
                className="text-2xl font-semibold sm:text-3xl"
              >
                Spot leaf trouble early with Plant Doctor
              </h2>
              <p className="text-sm text-text-muted sm:text-base">
                Our ResNet18 leaf classifier inspects close-up leaf photos for powdery mildew and rust — and only recommends store remedies when confidence is at least 60%.
              </p>
            </div>

            <Link
              to="/detect"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-accent-primary px-6 py-3 text-sm font-medium text-bg-surface transition-colors duration-200 hover:bg-accent-hover sm:w-auto"
            >
              <Stethoscope className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Scan a Leaf Now</span>
            </Link>
          </div>

          <ol className="grid gap-4 md:grid-cols-3">
            <li className="rounded-2xl border border-border-default bg-bg-base/65 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-bg-surface text-accent-primary">
                  <Camera className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Step 1
                </span>
              </div>
              <h3 className="text-lg font-semibold">Upload a single leaf</h3>
              <p className="text-sm text-text-muted">
                Snap a clear photo in natural daylight so spots or powdery coatings stand out cleanly.
              </p>
            </li>

            <li className="rounded-2xl border border-border-default bg-bg-base/65 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-bg-surface text-accent-primary">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Step 2
                </span>
              </div>
              <h3 className="text-lg font-semibold">Read diagnosis &amp; care</h3>
              <p className="text-sm text-text-muted">
                See confidence percentage, symptoms, practical treatment steps, and prevention tips saved to your scan history.
              </p>
            </li>

            <li className="rounded-2xl border border-border-default bg-bg-base/65 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-bg-surface text-accent-primary">
                  <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Step 3
                </span>
              </div>
              <h3 className="text-lg font-semibold">Add remedy in one click</h3>
              <p className="text-sm text-text-muted">
                When confidence is 60% or higher, matching store treatments appear right below the diagnosis for instant cart checkout.
              </p>
            </li>
          </ol>

          <div className="flex flex-wrap items-center gap-2 border-t border-border-default/70 pt-4 text-xs text-text-muted">
            <ShieldCheck className="h-4 w-4 text-accent-hover" aria-hidden="true" />
            <span>
              Note: Plant Doctor checks only for Healthy, Powdery mildew, and Leaf rust classes and does not identify plant species.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
