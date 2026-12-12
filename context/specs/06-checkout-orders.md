# Unit 06: Checkout, `POST /orders`, and Order History

## Goal
End-to-end Cash on Delivery (`cod`) checkout backed by a server-authoritative FastAPI `POST /orders` transaction that verifies prices and stock, creates `orders/{orderId}`, decrements `products/{productId}.stock`, clears ordered items from `users/{uid}/cart/*`, and shows order history on `/account`.

## Design
Follow `architecture.md` invariants and `code-standards.md`:
- Invariant #1: The browser never sets prices, totals, or stock on orders.
- FastAPI verifies the Firebase ID token (`Authorization: Bearer <idToken>`) on `POST /orders`, validates input with Pydantic, and returns consistent errors `{ "error": { "code", "message" } }`.
- Composite Firestore index on `orders` (`userId` ASC, `createdAt` DESC) in `firestore.indexes.json`.

## Implementation
### Backend (`server/app/`)
- `config.py`, `errors.py`, `firebase_app.py`, `orders.py`, `main.py`:
  - `POST /orders`: validates `items` (`[{ productId, quantity }]`) and `shippingAddress` (`{ name, phone, line, city }`), merges duplicate lines, runs a `@firestore.transactional` read-check-write that snapshots prices/names from `products/{productId}`, rejects out-of-stock or missing items (`409`), writes `orders/{orderId}` with `paymentMethod: "cod"` and `status: "pending"`, decrements product stock, and deletes purchased cart docs.

### Frontend (`src/`)
- `src/services/apiClient.ts`: attaches Firebase ID token and parses `{ error: { code, message } }`.
- `src/services/orderService.ts`: `placeOrder()`, `listMyOrders(uid)`, `listAllOrders()`, `updateOrderStatus()`.
- `src/pages/checkout/CheckoutPage.tsx` (protected `/checkout`): shipping address form, COD notice, server-verified order summary, confirmation screen, and cart/stock refresh after submission.
- `src/features/orders/OrderHistory.tsx` & `orderStatus.ts`: displays user's order history with semantic status badges on `/account`.

## Verify when done
- [x] `npm run build` and `npm run lint` pass
- [x] Firestore composite indexes deployed (`firestore.indexes.json`)
- [x] `POST /orders` rejects unauthenticated (`401`), invalid address/qty (`422`), and out-of-stock (`409`) requests, and ignores tampered client `price`/`totalAmount` fields
- [x] Signed-in user can place a COD order in `/checkout`, stock decrements, cart clears, and order appears in `/account` order history
