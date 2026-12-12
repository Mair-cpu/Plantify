# Plantify — Botanical E-Commerce & AI Plant Doctor

Plantify is a full-stack botanical e-commerce storefront and **ResNet18 AI Leaf Disease Diagnosis** platform built with **React 19**, **Vite 8**, **TypeScript**, **Tailwind CSS v4**, **GSAP + Lenis**, **Firebase (Auth & Cloud Firestore)**, and **FastAPI + PyTorch**.

Shoppers can explore a curated catalog of indoor/outdoor plants, succulents, heirloom seeds, tools, and targeted botanical remedies—complete with a sticky filter sidebar, instant `sessionStorage` + in-memory Stale-While-Revalidate (SWR) navigation, guest **Cash on Delivery (COD)** checkout, and **Plant Doctor** leaf scanning with one-click remedy recommendations. Authorized administrators manage inventory CRUD and order fulfillment through a dedicated custom-claim-protected **Admin Workspace**.

---

## Key Features

- **Glassmorphic Scroll-Scrubbed Landing Experience (`/`)**:
  - Sticky full-viewport greenhouse hero video (`/videos/hero-plant.mp4`) driven smoothly by **GSAP ScrollTrigger** (`scrub: 1.2` + `gsap.quickTo`) and **Lenis** inertia, paired with a session-aware `BotanicalPreloader` and full `prefers-reduced-motion` accessibility support.
- **Sticky `4 × 2` Botanical Storefront (`/store`, `/store/:productId`)**:
  - Desktop sticky left filter sidebar (search, category, sunlight, watering frequency, care level, max price) paired with a responsive 4-column card grid showing 8 rich cards per screen with care badges and instant **Add to Cart**.
  - **0ms Instant Navigation**: Two-tier L1 in-memory + L2 `sessionStorage` SWR product cache eliminates repeated Firestore loading spinners when moving between Home, Shop, Product Details, and Plant Doctor.
- **Guest-First Persistent Cart & Transactional COD Checkout (`/checkout`)**:
  - Frictionless guest shopping backed by `localStorage` cart persistence and server-authoritative FastAPI `POST /orders` transactions that verify live Firestore prices, decrement stock atomically, and record Cash on Delivery orders.
- **AI Plant Doctor (`/detect`)**:
  - Instant guest leaf photo upload (plus one-click sample rust leaf testing) powered by a **PyTorch ResNet18** classifier (`Healthy`, `Powdery` mildew, `Rust`), returning confidence scores, symptoms, treatment steps, prevention tips, token-protected scan thumbnails (`GET /scans/{id}/image?token=...`), and confidence-gated (`≥ 60%`) store remedies.
- **Dedicated Admin Authentication & Full CRUD (`/admin/login`, `/admin`)**:
  - Accessible via the **Admin Login** link in the site footer and protected by Firebase Auth custom claims (`admin: true`) in both `AdminRoute` and `firestore.rules`.
  - Complete **Products CRUD** (create, search/filter, edit, instant `+/-` stock adjustments, delete, `Powdery`/`Rust` remedy tagging) and **COD Orders** fulfillment status management.
- **Core Web Vitals & Performance Optimizations**:
  - `<ResponsiveImage>` `<picture>` negotiation (`AVIF` → `WebP` → `JPEG` with `srcset`, `sizes`, explicit CLS-free dimensions, and LCP `fetchpriority="high"` vs below-the-fold `loading="lazy"`).
  - Granular Vite vendor code-splitting (`45 kB` / `12.5 kB` gzip entry JS), non-render-blocking `font-display: swap` fonts with `font-size-adjust`, `content-visibility: auto` on below-the-fold sections, immutable HTTP `Cache-Control` headers, and FastAPI `GZipMiddleware`.

---

## Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| Frontend | React 19 + Vite 8 + TypeScript (`strict: true`) | Single-Page Application |
| Styling | Tailwind CSS v4 + CSS Custom Properties (`src/styles/theme.css`) | Glassmorphism & botanical design tokens |
| Routing | React Router v8 | Code-split lazy routes & `AdminRoute` guard |
| Motion | GSAP ScrollTrigger + Lenis | Scroll-scrubbed greenhouse hero & scroll reveals |
| Auth & Database | Firebase Authentication + Cloud Firestore | Admin custom claims & real-time document store |
| Backend API | FastAPI + Firebase Admin SDK + GZipMiddleware | Server-authoritative `POST /orders` & `POST /predict` |
| ML Inference | PyTorch + Torchvision ResNet18 | Leaf classification (`Healthy`, `Powdery`, `Rust`) |

---

## Complete Project Folder Structure

```text
plantify/
├── .env.example                       # Safe environment variable template (no real keys/secrets)
├── .gitignore                         # Excludes .env, serviceAccountKey.json, .firebase, .venv, model weights & uploads
├── AGENTS.md                          # Agent context reading order & workflow instructions
├── CLAUDE.md                          # Project context pointer mirrors AGENTS.md
├── README.md                          # Setup, folder structure, security invariants & deployment guide
├── eslint.config.js                   # ESLint flat config (TypeScript + React Hooks + React Refresh)
├── firebase.json                      # Firestore rules/indexes, Storage rules & Hosting SPA + Cache-Control config
├── firestore.indexes.json             # Composite Firestore indexes for orders & leaf scans
├── firestore.rules                    # Production Cloud Firestore security rules (custom-claim isAdmin() & schema checks)
├── storage.rules                      # Firebase Storage security rules
├── index.html                         # App shell with critical inline CSS, preconnect hints & async swap fonts
├── package.json                       # Frontend scripts & dependencies
├── tsconfig.json                      # Root TypeScript project references
├── tsconfig.app.json                  # Strict browser TypeScript config
├── tsconfig.node.json                 # Node/Vite TypeScript config
├── vite.config.ts                     # Vite 8 build config with vendor manualChunks & ES2022 minification
│
├── context/                           # Architectural & product specifications
│   ├── project-overview.md            # Product scope, target users & v1 feature set
│   ├── architecture.md                # System boundaries, data models & security invariants
│   ├── ui-context.md                  # Color palette, typography, glassmorphism & layout tokens
│   ├── code-standards.md              # Strict TypeScript, React & service-layer conventions
│   ├── ai-workflow-rules.md           # Scoped development & verification rules
│   ├── progress-tracker.md            # Build log & architectural decision record
│   └── specs/                         # Step-by-step feature unit specifications (Units 00–11)
│       ├── 00-build-plan.md
│       ├── 01-setup-design-system.md
│       ├── 02-auth-routes-rules.md
│       ├── 03-admin-products.md
│       ├── 04-store.md
│       ├── 05-cart.md
│       ├── 06-checkout-orders.md
│       ├── 07-admin-orders.md
│       ├── 08-disease-detection.md
│       ├── 09-plant-doctor-ui.md
│       ├── 10-landing-animations.md
│       └── 11-testing-deployment.md
│
├── public/                            # Static public assets served from root
│   ├── favicon.svg                    # Plantify leaf vector icon
│   ├── icons.svg                      # Shared SVG sprite symbols
│   ├── samples/                       # Sample leaf photos for 1-click live Plant Doctor testing
│   │   ├── rust-leaf-sample.webp
│   │   └── rust-leaf-sample.jpg
│   └── videos/                        # Optimized scroll-scrubbed greenhouse hero video & WebP/JPG posters
│       ├── hero-plant.mp4
│       ├── hero-poster-start.webp
│       ├── hero-poster-start.jpg
│       ├── hero-poster-end.webp
│       └── hero-poster-end.jpg
│
├── src/                               # Frontend application source
│   ├── main.tsx                       # React 19 root mount & theme stylesheet entry
│   ├── App.tsx                        # Lazy-loaded route table, AuthProvider & CartProvider
│   ├── assets/                        # Static bundled illustrations/icons
│   ├── styles/
│   │   └── theme.css                  # CSS variables, Tailwind v4 @theme, glassmorphism & content-visibility utilities
│   ├── types/
│   │   └── index.ts                   # Shared TypeScript interfaces (Product, Order, ScanResult, CartItem, etc.)
│   ├── components/
│   │   ├── layout/                    # Global shell components
│   │   │   ├── AppLayout.tsx          # Main landmark, sticky Navbar, CartDrawer & Footer wrapper
│   │   │   ├── Navbar.tsx             # Glassmorphic sticky navbar (Home, Shop, Plant Doctor, Privacy, Contact, Cart, Shop Now CTA)
│   │   │   ├── Footer.tsx             # Site links, scope disclaimer & subtle Admin Login button
│   │   │   └── index.ts
│   │   └── ui/                        # Accessible design-system primitives
│   │       ├── Badge.tsx
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Drawer.tsx
│   │       ├── EmptyState.tsx
│   │       ├── Input.tsx
│   │       ├── Modal.tsx
│   │       ├── ResponsiveImage.tsx    # <picture> AVIF/WebP/JPEG responsive image with srcset & priority control
│   │       ├── Select.tsx
│   │       ├── Skeleton.tsx
│   │       ├── Toast.tsx
│   │       └── index.ts
│   ├── features/                      # Domain-scoped UI & state modules
│   │   ├── auth/                      # Firebase Auth context, hook & AdminUsersPanel
│   │   │   ├── AuthProvider.tsx
│   │   │   ├── authContextValue.ts
│   │   │   ├── useAuth.ts
│   │   │   └── AdminUsersPanel.tsx
│   │   ├── cart/                      # Persistent localStorage/Firestore cart state & slide-over drawer
│   │   │   ├── CartProvider.tsx
│   │   │   ├── CartDrawer.tsx
│   │   │   ├── cartContextValue.ts
│   │   │   └── useCart.ts
│   │   ├── orders/                    # Admin COD order fulfillment & order history views
│   │   │   ├── AdminOrdersPanel.tsx
│   │   │   ├── OrderHistory.tsx
│   │   │   └── orderStatus.ts
│   │   ├── products/                  # Store cards, sticky sidebar filters & Admin CRUD modal
│   │   │   ├── ProductCard.tsx
│   │   │   ├── ProductFilters.tsx
│   │   │   ├── ProductFormModal.tsx
│   │   │   ├── filterLogic.ts
│   │   │   └── productConstants.ts
│   │   └── scans/                     # Plant Doctor diagnosis card, scan history & token-protected thumbnails
│   │       ├── ScanResultCard.tsx
│   │       ├── ScanHistoryList.tsx
│   │       ├── ScanThumbnail.tsx
│   │       └── scanConstants.ts
│   ├── pages/                         # Route-level lazy-loaded views
│   │   ├── landing/                   # LandingPage, ScrollScrubHero, BotanicalPreloader & capability hooks
│   │   ├── store/                     # StorePage (sticky sidebar + 4x2 grid) & ProductDetailPage
│   │   ├── detect/                    # DetectPage (Plant Doctor leaf upload & live diagnosis)
│   │   ├── checkout/                  # CheckoutPage (Guest Cash on Delivery checkout & local order receipts)
│   │   ├── admin/                     # AdminLoginPage (/admin/login) & AdminPage (/admin CRUD + Orders)
│   │   ├── legal/                     # PrivacyPage (/privacy)
│   │   ├── contact/                   # ContactPage (/contact)
│   │   ├── account/                   # Legacy account views
│   │   └── NotFoundPage.tsx           # 404 fallback page
│   ├── routes/                        # Route guards & document title hook
│   │   ├── AdminRoute.tsx             # Enforces Firebase custom claim `admin === true`
│   │   ├── ProtectedRoute.tsx
│   │   └── useDocumentTitle.ts
│   └── services/                      # Exclusive external I/O layer (Firebase SDK & FastAPI HTTP client)
│       ├── firebase.ts                # Firebase app, Auth & Firestore long-polling auto-detect init
│       ├── apiClient.ts               # Resilient FastAPI HTTP client with localhost/127.0.0.1 fallback
│       ├── authService.ts             # Sign-in helpers & admin custom-claim verification
│       ├── productService.ts          # Firestore CRUD + L1 memory / L2 sessionStorage SWR cache
│       ├── cartService.ts             # Guest localStorage & server cart persistence
│       ├── orderService.ts            # FastAPI POST /orders client & Firestore admin order updates
│       ├── scanService.ts             # FastAPI POST /predict & token-protected scan image fetcher
│       ├── mediaPreloadService.ts     # Streamed hero video preloader with timeout safety
│       └── userService.ts             # Read-only user profile query service
│
└── server/                            # FastAPI + PyTorch backend
    ├── requirements.txt               # Python dependencies (FastAPI, Uvicorn, PyTorch, Torchvision, Pillow, Firebase Admin)
    ├── seed_products.py               # Idempotent Firestore seeder (30 products across 5 categories + Powdery/Rust remedies)
    ├── set_admin.py                   # CLI tool to grant/revoke `admin: true` claim (and optionally set admin password)
    ├── model/                         # Place pre-trained `plant_disease_model.pth` here (git-ignored)
    │   └── .gitkeep
    └── app/
        ├── __init__.py
        ├── main.py                    # FastAPI lifespan, GZipMiddleware, CORS & GET /health
        ├── config.py                  # Environment loader (.env / server/.env)
        ├── errors.py                  # Structured JSON error handlers
        ├── firebase_app.py            # Firebase Admin SDK init & optional/required Bearer token dependencies
        ├── orders.py                  # Transactional POST /orders (server-verified pricing & atomic stock decrement)
        ├── predict.py                 # ResNet18 loader, POST /predict & token/owner GET /scans/{id}/image
        └── disease_info.py            # Symptoms, treatment steps & prevention reference for Healthy, Powdery & Rust
```

> **Security Note — Excluded Sensitive & Large Local Files**:
> `.env`, `server/.env`, `server/serviceAccountKey.json`, `.firebaserc`, `.firebase/`, `server/uploads/`, and `server/model/*.pth` are strictly excluded via `.gitignore` so **zero API keys, private keys, or credentials** are ever committed to Git.

---

## Local Development Setup

### 1. Configure Environment Variables

Copy `.env.example` to `.env` in the project root (never commit `.env` or service account keys):

```bash
cp .env.example .env
```

Fill in your Firebase Web SDK values and local paths in `.env`:

```dotenv
VITE_FIREBASE_API_KEY=<your-firebase-web-api-key>
VITE_FIREBASE_AUTH_DOMAIN=<your-project-id>.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=<your-project-id>
VITE_FIREBASE_STORAGE_BUCKET=<your-project-id>.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=<your-messaging-sender-id>
VITE_FIREBASE_APP_ID=<your-firebase-app-id>

VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_API_URL=http://127.0.0.1:8000

FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
FIREBASE_STORAGE_BUCKET=<your-project-id>.firebasestorage.app
MODEL_PATH=./model/plant_disease_model.pth
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173
```

Place:
1. Your Firebase Admin SDK service account key at `server/serviceAccountKey.json`.
2. Your pre-trained ResNet18 checkpoint at `server/model/plant_disease_model.pth`.

### 2. Start the Frontend (`http://localhost:5173`)

```bash
npm install
npm run dev
```

### 3. Start the FastAPI + PyTorch Backend (`http://127.0.0.1:8000`)

```bash
python3 -m venv server/.venv
server/.venv/bin/pip install -r server/requirements.txt
server/.venv/bin/uvicorn app.main:app --app-dir server --host 127.0.0.1 --port 8000
```

Check backend health at `http://127.0.0.1:8000/health`.

### 4. Seed the 30-Product Botanical Catalog (Optional)

```bash
server/.venv/bin/python server/seed_products.py
```

### 5. Create or Promote an Administrator Account

Grant the `admin: true` custom claim (and optionally create or update the password) for an administrator email:

```bash
server/.venv/bin/python server/set_admin.py --email admin@example.com --password "YourStrongPassword"
```

Sign in via the **Admin Login** link in the footer (`/admin/login`) to access `/admin`.

---

## Build, Lint & Deployment

```bash
# Type-check & build optimized production bundles into dist/
npm run build

# Run ESLint across all TypeScript/React files
npm run lint

# Preview production bundle locally
npm run preview -- --port 4173
```

To link and deploy to your own Firebase project:

```bash
npx firebase-tools use --add
npx firebase-tools deploy --only firestore:rules,firestore:indexes
npx firebase-tools deploy --only hosting
```
