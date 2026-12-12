# Unit 07: Admin Orders and Read-Only User Directory

## Goal
Extend `/admin` so administrators can view all customer orders, filter by status, update order statuses (`pending` → `confirmed` → `shipped` → `delivered`), and view the read-only directory of registered users (`users/{uid}`) without accessing user carts.

## Design
Follow `ui-context.md`, `architecture.md`, and v1 decisions:
- Admin layout: sidebar (`Products`, `Orders`, `Users`) + clean semantic tables (`<table>`, `<caption>`, `<th scope="col">`), no decorative motion.
- Order status always shown with `Badge` (color + icon + text label) plus an accessible status `<select>` per order that updates only `orders/{orderId}.status` (enforced by `firestore.rules` `isValidOrderStatusUpdate()`).
- Read-only user table lists `displayName`, `email`, `uid`, and `createdAt` from `users/{uid}`. Admins never query or display `users/{uid}/cart/*`.

## Implementation
- `src/services/userService.ts`:
  - `listAllUsers()`: queries `users` ordered by `createdAt` desc and parses `UserProfile` documents.
- `src/features/orders/AdminOrdersPanel.tsx`:
  - Loads all orders via `listAllOrders()`, supports status filter (`all | pending | confirmed | shipped | delivered`), renders order items, customer shipping details (`name`, `phone`, `line`, `city`), total amount, COD label, and status update dropdown (`updateOrderStatus(orderId, nextStatus)`), triggering toast feedback.
- `src/features/auth/AdminUsersPanel.tsx`:
  - Loads registered users via `listAllUsers()` and renders a read-only semantic table with search filter.
- `src/pages/admin/AdminPage.tsx`:
  - Integrates `AdminOrdersPanel` on the `Orders` tab and `AdminUsersPanel` on the `Users` tab.

## Verify when done
- [x] `npm run build` and `npm run lint` pass
- [x] Admin sees customer orders in `/admin` → `Orders` and can update an order's status, persisting across reload and reflecting on customer `/account`
- [x] Admin sees registered users in `/admin` → `Users` (read-only, no cart data)
- [x] Admin product-save success toast is visibly displayed after saving a product
