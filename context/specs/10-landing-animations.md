# Unit 10: Landing Page Animations (Botanical Preloader & Pinned Scroll-Scrubbed Hero Video)

## Goal
Deliver a luxury dark-botanical preloader screen that buffers `/videos/hero-plant.mp4` (optimized with `ffmpeg` to `< 3 MB` with `-g 10` frequent keyframes) and unlocks into a `100vh`/`100dvh` GSAP ScrollTrigger-pinned scroll-scrubbed video hero (`scrub: 1.2` + `gsap.quickTo`, `end: "+=220%"` on desktop `>= 768px` and `end: "+=180%"` on mobile `< 768px`, synced with Lenis `lerp: 0.08`, `smoothWheel: true`, `syncTouch: false`) transitioning from the opening droplet cue (`0%–25%`) to the glassmorphism sanctuary CTA climax (`78%–100%`), followed by Categories, Featured Greenhouse products, and the Plant Doctor walkthrough.

## Design & Implementation
- **Video Optimization (`public/videos/hero-plant.mp4`)**:
  - Re-encoded via `ffmpeg` (`-c:v libx264 -pix_fmt yuv420p -crf 26 -g 10 -movflags +faststart -an`) to `2.9 MB` with `24` keyframes (`0.41s` GOP) for jitter-free forward and reverse scrubbing, plus start/end poster frames (`hero-poster-start.jpg`, `hero-poster-end.jpg`) and backup at `server/uploads/hero-plant.original.mp4`.
- **`src/services/mediaPreloadService.ts`**:
  - Streams `/videos/hero-plant.mp4` into an in-memory `Blob` URL with byte progress callbacks and a **4.5-second maximum safety timeout** (`AbortController`), revoking the `Blob` URL on unmount.
- **`src/pages/landing/BotanicalPreloader.tsx`**:
  - Full-screen (`z-50`) dark-botanical preloader (`bg-text-primary text-bg-surface`) displaying the Plantify wordmark, animated leaf mark, progress bar, and smooth `0%–100%` counter; slides/fades away with GSAP once buffered (or on timeout) before starting `Lenis`.
- **`src/pages/landing/ScrollScrubHero.tsx`**:
  - Uses `.hero-viewport` (`height: 100vh; height: 100dvh`) with `object-cover object-center`, `muted`, `playsInline`, `preload="auto"`, and iOS Safari hardware frame-decoding unlock (`play().then(() => pause())`).
  - Pins hero via `gsap.matchMedia()` (`end: "+=220%"` on `>= 768px`, `end: "+=180%"` on `< 768px`, `scrub: 1.2`, `ignoreMobileResize: true`) and interpolates `video.currentTime` via `gsap.quickTo` (`0.14s` `power2.out`) + `gsap.ticker` (`!video.seeking` guard + `seeked` catch-up).
  - Fluid overlay typography (`text-[clamp(1.75rem,5vw,3.75rem)]`), safe horizontal padding (`px-4 sm:px-6`), and responsive CTAs (`flex-col w-full` on `< 640px`, `sm:flex-row sm:w-auto` on `>= 640px`).
  - `0%–25%`: *"Every Drop Nurtures Life"* + *"Scroll to explore"* cue fades out.
  - `78%–100%`: Glassmorphism sanctuary overlay (`YOUR BOTANICAL SANCTUARY`, *"A Sanctuary Built For Every Plant"*, subheadline, **"Shop the Collection"** `/store`, **"Consult Plant Doctor"** `/detect`) slides and fades in.
  - `prefers-reduced-motion: reduce`: skips preloader delay, disables Lenis/pinning/reveals, and displays the final greenhouse frame with CTAs visible immediately.
- **`src/pages/landing/LandingPage.tsx`**:
  - Coordinates preloader scroll lock (`Lenis.stop()` -> `Lenis.start()`), shared `gsap.ticker` loop, and `600ms` `once: true` reveals on Categories, Featured Plants, and Plant Doctor Demo sections.

## Verify when done
- [x] `npm run build` and `npm run lint` pass with zero errors
- [x] Preloader counts up (`0%–100%`) while `/videos/hero-plant.mp4` buffers and dismisses smoothly, unlocking Lenis scroll
- [x] Forward and reverse scrolling scrub `video.currentTime` smoothly across the pinned hero (`1280px` and `360px`)
- [x] Opening cue (`0%–25%`) fades out and climax sanctuary CTAs (`78%–100%`) appear and navigate to `/store` and `/detect`
- [x] `prefers-reduced-motion: reduce` skips preloader delay and displays the final frame + CTAs immediately
- [x] Zero console errors across desktop and mobile viewports
