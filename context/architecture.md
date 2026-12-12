# Architecture Context

## Stack
| Layer | Technology | Role |
| --- | --- | --- |
| Frontend | React + Vite + TypeScript | SPA |
| Styling | Tailwind CSS v4 | Design tokens |
| Routing | React Router | Public, protected, admin |
| State | React Context | Auth, Cart |
| Motion | GSAP ScrollTrigger, Lenis | Landing page preloader, pinned scroll-scrubbed hero video & reveals |
| Icons | Lucide React | Icons |
| Auth | Firebase Auth | Admin sign-in & `admin: true` custom claim (no customer login required) |
| Database | Cloud Firestore | App data |
| Files | Product image URLs + local FastAPI disk (Spark plan) | Images (v1 without Blaze Storage) |
| API | FastAPI + Firebase Admin SDK | Orders, prediction (runs locally for v1) |
| Model | PyTorch ResNet18 (user-provided checkpoint) | 3 leaf classes: Healthy, Powdery, Rust |

## System Boundaries
- `src/pages/` — route screens (landing, store, detect, account, admin)
- `src/components/` — presentational UI
- `src/features/` — auth, cart, products, orders, scans logic
- `src/services/` — only place that talks to Firebase and the API
- `src/routes/` — ProtectedRoute, AdminRoute
- `src/types/` — domain types
- `src/styles/theme.css` — design tokens
- `server/` — FastAPI app, model, admin-claim script

## Storage Model (Firestore)
- `users/{uid}`: email, displayName, createdAt
- `users/{uid}/cart/{productId}`: quantity, updatedAt
- `products/{productId}`: name, botanicalName, category, price, stock,
  careLevel (`easy|moderate|expert`), sunlight, water, imageUrl,
  description, remedyFor (string[] of disease ids), createdAt
- `orders/{orderId}`: userId, items [{productId, name, price, quantity}],
  totalAmount, paymentMethod (`cod`), status (`pending|confirmed|shipped|delivered`),
  shippingAddress {name, phone, line, city}, createdAt
- `scans/{scanId}`: userId, imagePath, plantType, diseaseId, diseaseName,
  confidence (0–1), severity (`none|low|moderate|critical`),
  symptoms[], treatments[], prevention[], createdAt

Image storage (Spark plan v1): product `imageUrl` uses HTTPS or app asset URLs; FastAPI saves scan images locally under `server/uploads/scans/{uid}/{scanId}.jpg`.

## API
- `POST /orders` — body: items [{productId, quantity}], shippingAddress (open to guest shoppers; optional Bearer token).
  Server reads prices, checks stock, creates the order, and reduces stock in one transaction.
- `POST /predict` — multipart image (open to guest shoppers). Server validates, runs the ResNet18 model,
  stores the image locally, writes the scan and returns it.

## Auth and Access Model
- Customer shopping, cart, COD checkout, and Plant Doctor require no customer sign-in (persistent guest cart & local scan/order history).
- Admin = Firebase Auth user with custom claim `admin: true`, set only by `server/set_admin.py`.
- Products are public to read, admin-only to create, update, or delete (`firestore.rules`).
- Admins read all orders and update order status in `/admin`.

## Invariants
1. The browser never sets prices, totals, stock on orders or roles.
2. Every access rule is enforced in security rules or the API, not just UI.
3. No service account key in the client or in git.
4. Components never call Firebase or fetch directly.
5. Confidence below 0.60 shows no diagnosis-based remedy products.
6. Landing motion (GSAP ScrollTrigger, Lenis, and `/videos/hero-plant.mp4`) is lazy-loaded and used only on the landing page.
