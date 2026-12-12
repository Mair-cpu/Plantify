# Progress Tracker

## Current Phase
- Completed all 11 units (`01`–`11`) in `context/specs/00-build-plan.md`

## Current Goal
- v1 build complete and verified; ready for live Firebase Hosting deployment upon user approval

## Completed
- Unit 01: setup, Tailwind v4 tokens, base UI, layout, lazy routes (`specs/01-setup-design-system.md`). Verified in Chrome (1280px, 360px no overflow, menu, focus rings, no console errors).
- Unit 02: Firebase Auth, `ProtectedRoute`/`AdminRoute`, sign-in, account, `firestore.rules` deployed to Firebase, `set_admin.py` (`specs/02-auth-routes-rules.md`). Verified live with REST tests (owner writes, non-admin 403, admin claim, admin user list 200, admin cart read 403). Google popup sign-in UI wired (interactive OAuth login not automated). `storage.rules` written (not deployed on Spark plan).
- Unit 03: admin product CRUD (service, form modal, table, stock +/-, delete, and 8s post-save success toast) (`specs/03-admin-products.md`). Verified in Chrome including visible `role="status"` toast after product save.
- Unit 04: store listing, filters, product page (`specs/04-store.md`). Verified in Chrome (zero HTTP 400s across 127 requests on `/store`).
- Unit 05: persistent guest + Firestore cart with automatic guest-to-server merge on sign-in, stock limits, and right-side `CartDrawer` (`specs/05-cart.md`). Verified end-to-end in Chrome.
- Unit 06: Cash on Delivery checkout (`/checkout`), transactional FastAPI `POST /orders`, deployed `firestore.indexes.json`, and `/account` order history (`specs/06-checkout-orders.md`). Verified in Chrome and via 12 FastAPI security/validation checks.
- Unit 07: Admin Orders management (`AdminOrdersPanel` with live status updates reflected on customer `/account`) and read-only Users directory (`AdminUsersPanel`, excluding user carts) (`specs/07-admin-orders.md`). Verified end-to-end in Chrome.
- Unit 08 & Unit 09: pre-trained PyTorch ResNet18 (`server/model/plant_disease_model.pth`, classes `Healthy`, `Powdery`, `Rust`) served via FastAPI `POST /predict` and owner-authenticated `GET /scans/{id}/image`, connected to `/detect` and `/account` scan history with confidence-gated (`>= 0.60`) `remedyFor` product recommendations and one-click Add to Cart (`specs/08-disease-detection.md`, `specs/09-plant-doctor-ui.md`). Verified via 10 API checks and live Chrome checks.
- Unit 10: animated 4-section landing page upgraded with `BotanicalPreloader` (`0%–100%` counter + 4.5s safety timeout + `Lenis.stop()`/`Lenis.start()`) and `ScrollScrubHero` (`100vh`/`100dvh` GSAP ScrollTrigger-pinned scroll-scrubbed `/videos/hero-plant.mp4`, `scrub: 1.2` + `gsap.quickTo`, `+=220%` desktop / `+=180%` mobile, `Lenis` `lerp: 0.08` / `smoothWheel: true` / `syncTouch: false`, iOS decoder unlock, fluid `clamp()` headlines, stacked mobile CTAs, and `prefers-reduced-motion` instant final-frame fallback) (`specs/10-landing-animations.md`). Verified in Chrome across `1280×800`, `768×1024`, `390×844`, and `360×800` with zero overflow or console errors.
- Unit 11: final end-to-end invariant audit, production `dist/` preview verification (`vite preview`), Firebase Hosting SPA configuration (`firebase.json`), and complete developer/deployment documentation (`README.md`) (`specs/11-testing-deployment.md`).

## In Progress
- None (all v1 units complete).

## Next Up
- Optional (upon user approval): deploy `dist/` to Firebase Hosting (`npx firebase-tools deploy --only hosting` or preview channel `npx firebase-tools hosting:channel:deploy preview`).

## Open Questions
- None (v1 decisions resolved).

## Architecture Decisions
- Vite SPA over Next.js: simpler
- Orders created by FastAPI: prices cannot be tampered with
- Admin via custom claim: users cannot promote themselves
- `remedyFor` tags link diagnoses to products
- Payment (v1): cash on delivery (`cod`)
- Disease detection (v1): SUPERSEDES the earlier "PlantVillage crops only" decision. The user supplied a pre-trained ResNet18 checkpoint (`server/model/plant_disease_model.pth`, 224px, classes `Healthy` / `Powdery` / `Rust`) so no training is done. The model cannot identify species and only knows these 3 classes; the UI says so. `remedyFor` tags are `Powdery` and `Rust`. Severity is a fixed per-disease default (the model does not output severity); `plantType` is stored as `"Not identified"`.
- Admin access & Guest-first Storefront (v1): customer sign-in requirement removed so visitors shop, place COD orders (`POST /orders`), and scan leaves (`POST /predict` + token-gated `/scans/{id}/image`) directly as guests; dedicated Admin Portal authentication (`/admin/login` + `AdminRoute` verifying `admin: true` claim) protects full Product CRUD and COD Orders management in `/admin`.
- Hosting (v1): FastAPI backend runs locally for now; Firebase Hosting SPA configured in `firebase.json`
- Image storage (v1): Firebase project is on Spark plan (no Blaze card), so product images use `imageUrl` (HTTPS or app asset URLs) and leaf scan images are stored locally by FastAPI under `server/uploads/scans/`

## Session Notes
- Renamed from "Algorithm Garden" to Plantify.
- Temporary verification users, products, orders, and scans were cleaned up after browser and API verification.
- Production catalog seeded via `server/seed_products.py` (30 products across all 5 categories, 6 per category, 30 visually & HTTP-200 verified Unsplash URLs, 3 low-stock items, 1 out-of-stock item, and 5 `Powdery`/`Rust` treatments). Verified live in Chrome across `/` and `/store`.
- UI & Architecture Polish: applied glassmorphism across Navbar (`.glass-nav`), Landing Hero opening/climax cards (`.glass-hero-top`, `.glass-panel`), and sections; eliminated the 10–14px left-side scroll cutout by replacing GSAP `.pin-spacer` fixed pinning and `html` `overflow: hidden` toggling with native CSS `position: sticky` + `overflow-x: clip`; added `Home`, `Privacy` (`/privacy`), `Contact Us` (`/contact`), and `Shop Now` top CTA to Navbar; redesigned `/store` with a sticky left filter sidebar and larger 4-per-row botanical cards (`4×2 = 8` cards visible per `1280×800` screen); removed customer sign-in gates across Cart, Checkout, and Plant Doctor while enforcing dedicated Admin authentication (`/admin/login`) and verifying full Admin CRUD (`/admin`).
- Plant Doctor API, Full-Bleed Layout & Footer Admin Login Polish: bound FastAPI CORS to all `localhost`/`127.0.0.1` ports (`allow_origin_regex`) and updated `apiClient.ts` to resolve `VITE_API_BASE_URL`/`VITE_API_URL` (`http://127.0.0.1:8000`) with automatic `127.0.0.1`/`localhost` fallback and expired-token guest retry; removed top-left watermark from `public/videos/hero-plant.mp4` and posters; aligned left-column containers (`max-w-[1480px] px-4 sm:px-6 lg:px-8`) and hero viewport (`calc(100dvh - 65px)` below sticky Navbar), enforced `overflow-x: clip` on `html`/`body`/`#root`, and cleared Chrome DevTools viewport emulation override so pages span 100% of native window width; added dedicated subtle `Admin Login` button in `Footer.tsx` and granted `admin: true` claim via `server/set_admin.py`. Verified live in Chrome with 0 console errors and 0 HTTP >= 400 responses.
- Core Web Vitals, Session Caching & Bundle Optimization: implemented two-tier in-memory + `sessionStorage` stale-while-revalidate product caching (`plantify.session.products.v1`) with in-flight request deduplication and instant mutation sync across `/store`, `/store/:id`, `/`, `/detect`, `CartProvider`, and `/admin` (plus session-aware hero preloader skip `plantify.session.heroBuffered.v1`); added `<ResponsiveImage>` (`<picture>` AVIF -> WebP -> JPEG with `srcSet`, `sizes`, explicit `width`/`height`, and LCP `fetchPriority="high"` vs below-the-fold `loading="lazy"`), converted local hero posters and sample leaf to WebP, and compressed `hero-plant.mp4` to `2.75 MB`; configured Vite vendor code-splitting (`vite.config.ts`, shrinking entry JS from `904.65 kB` to `45.08 kB` / `12.53 kB` gzip with zero >500 kB warnings), non-render-blocking `display=swap` font loading + `font-size-adjust` + `content-visibility: auto` on below-the-fold sections, `firebase.json` `Cache-Control` headers, and FastAPI `GZipMiddleware` + immutable scan thumbnail caching. Verified live in Chrome (`fm=avif` negotiation, 0ms instant `/store` & `/` transitions, verified admin sign-in, 0 console/network errors).
