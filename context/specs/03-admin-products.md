# Unit 03: Admin Product Management

## Goal
Build the Admin Product Management workspace at `/admin` backed by Cloud Firestore `products/{productId}`, allowing admins to create, edit, adjust stock, and delete products with full schema validation and accessible UI primitives.

## Design
Follow `ui-context.md` and `code-standards.md`:
- Admin layout: sidebar + tables, no decorative motion.
- Status badges always use color + icon + text label (In Stock / Low Stock / Out of Stock).
- Because the Firebase project is on the Spark plan (no Blaze Storage), products store validated `imageUrl` values (HTTPS or `/...` local asset paths) with a live preview.

## Implementation
### UI Primitives (`src/components/ui/`)
- `Modal.tsx`: native `<dialog>` modal with `showModal()`, Escape/backdrop dismiss, and visible Close button.
- `Toast.tsx`: accessible `aria-live="polite"` status notification banner.
- `EmptyState.tsx`: friendly empty-state card with icon, title, description, and optional action.
- `Skeleton.tsx`: neutral loading placeholder blocks.
- `Select.tsx`: accessible labeled `<select>` matching `Input.tsx` styling.

### Product Service (`src/services/productService.ts`)
- `listProducts()`: fetches all products from Firestore `products` ordered by `createdAt` desc.
- `getProductById(productId)`: fetches single product document.
- `createProduct(input)`: creates product in `products` enforcing schema bounds matching `firestore.rules`.
- `updateProduct(productId, input)`: updates product preserving `createdAt`.
- `deleteProduct(productId)`: deletes product from Firestore.

### Admin Feature & Page (`src/features/products/`, `src/pages/admin/`)
- `src/features/products/productConstants.ts`: category/care/sunlight/water options and Plant Doctor disease tag suggestions (`Powdery`, `Rust`) for `remedyFor`.
- `src/features/products/ProductFormModal.tsx`: add/edit product form modal with live image preview, stock integer validation, and `remedyFor` tag management.
- `src/pages/admin/AdminPage.tsx`: sidebar navigation (`Products`, plus placeholders for Unit 07 `Orders` and `Users`), search/category filter, semantic product `<table>` (`<caption>`, `<th scope="col">`), quick stock adjustments, edit modal, and delete confirmation modal.

## Verify when done
- [x] `npm run build` and `npm run lint` pass
- [x] Admin can create, edit, adjust stock, and delete a product in Firestore via `/admin` (verified in Chrome with a temporary admin user, since removed)
- [x] Created product persists across page reloads and matches `firestore.rules` schema (writes accepted)
- [x] Non-admin user remains blocked from `/admin` (verified in Unit 02 rules test and route guard)
- [x] Success toast after save: verified visible in Chrome immediately upon dialog close (`durationMs = 8000`, fired after table refresh right as modal closes).
