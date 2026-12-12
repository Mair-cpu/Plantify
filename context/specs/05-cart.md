# Unit 05: Cart with Guest Merge

## Goal
Persistent shopping cart supporting both guests (`localStorage`) and signed-in users (`users/{uid}/cart/{productId}`), automatic guest-to-server merge upon sign-in, stock clamping, and a right-side cart drawer accessible from the navbar.

## Design
Follow `ui-context.md` and `architecture.md`:
- Right-side drawer (`Drawer.tsx` using native `<dialog>` with `showModal()`, Escape dismiss, backdrop click, and visible close button).
- Empty state wording: `"Your cart is empty."` / `"Let's find you a plant."`.
- Quantity controls (`-` / `+` / remove) with `>= 44px` tap targets and stock limits.
- Navbar cart button shows live item count and opens the drawer.

## Implementation
- `src/services/cartService.ts`:
  - `readGuestCart()` / `writeGuestCart()` backed by `localStorage` (`plantify.guestCart`) with runtime schema validation (`1..99`).
  - `fetchServerCart(uid)`, `saveServerLine(uid, productId, quantity)`, `removeServerLine(uid, productId)` on `users/{uid}/cart/{productId}`.
  - `mergeGuestCartIntoServer(uid)`: sums guest + server quantities (capped at `99`), writes in a Firestore `writeBatch`, and clears `localStorage`.
- `src/features/cart/cartContextValue.ts`, `CartProvider.tsx`, `useCart.ts`, `CartDrawer.tsx`:
  - Resolves cart lines against live Firestore `products`, computing `purchasable` quantities, `unavailable` flags, `itemCount`, and `subtotal`.
  - Exposes `refresh()` so checkout can re-sync cart and product stock after an order transaction.
- `src/pages/store/ProductDetailPage.tsx`:
  - Adds `"Add to cart"` action (disabled as `"Out of stock"` when `stock <= 0`) that opens the cart drawer on add.

## Verify when done
- [x] `npm run build` and `npm run lint` pass
- [x] Guest can add items, adjust quantities, remove items, and see persistence across reloads
- [x] Out-of-stock products disable Add to cart
- [x] Signing in merges guest cart quantities with existing Firestore `users/{uid}/cart/*` items and clears guest cart
- [x] Signing out leaves guest cart empty while preserving server cart
