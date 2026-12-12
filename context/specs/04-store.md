# Unit 04: Store Listing, Filters, Product Page

## Goal
Public store at `/store` with filters (sunlight, water, price, care level, category, search) and a product page at `/store/:productId` showing care guide and stock status.

## Design
- Grid 2 / 3 / 4 columns. Filter sidebar on desktop (lg+), bottom-sheet style modal on mobile.
- Stock status always badge with icon + text. Out-of-stock products are shown but marked.
- Warm empty states. Skeletons while loading.
- Category can be preselected with `?category=indoor`.

## Implementation
- Data comes from `listProducts()` / `getProductById()` in `src/services/productService.ts` (public read per rules). No mock data.
- `src/features/products/productFilters.ts`: filter state type, defaults, pure `applyFilters()`.
- `src/features/products/ProductCard.tsx`, `ProductFilters.tsx`.
- `src/pages/store/StorePage.tsx`, `ProductDetailPage.tsx`.
- Add-to-cart is NOT part of this unit; it is added in Unit 05 (cart). The product page shows stock and care info only.

## Verify when done
- [x] build and lint pass
- [x] Listing shows real Firestore products, filters narrow results
- [x] Product page shows care guide and stock badge; unknown id shows friendly not-found
- [~] 360px: filter sheet opens (keyboard-verified); numeric overflow check not run
