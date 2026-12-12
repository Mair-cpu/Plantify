import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { SlidersHorizontal } from 'lucide-react';
import { Button, EmptyState, Modal, Skeleton } from '../../components/ui';
import { ProductCard } from '../../features/products/ProductCard';
import { ProductFilters } from '../../features/products/ProductFilters';
import {
  DEFAULT_FILTERS,
  applyFilters,
  countActiveFilters,
  type ProductFilterState,
} from '../../features/products/filterLogic';
import { useDocumentTitle } from '../../routes/useDocumentTitle';
import { isFirebaseConfigured } from '../../services/firebase';
import { listProducts, peekCachedProducts } from '../../services/productService';
import type { Product, ProductCategory } from '../../types';

const CATEGORIES: ProductCategory[] = ['indoor', 'outdoor', 'succulents', 'seeds', 'tools'];

export default function StorePage() {
  useDocumentTitle('Shop');
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');

  const [products, setProducts] = useState<Product[]>(() => peekCachedProducts() ?? []);
  const [loading, setLoading] = useState<boolean>(
    () => isFirebaseConfigured && peekCachedProducts() === null,
  );
  const [error, setError] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [filters, setFilters] = useState<ProductFilterState>(() => ({
    ...DEFAULT_FILTERS,
    category: CATEGORIES.includes(categoryParam as ProductCategory)
      ? (categoryParam as ProductCategory)
      : 'all',
  }));

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    let active = true;
    void listProducts()
      .then((items) => {
        if (active) setProducts(items);
      })
      .catch(() => {
        if (active) {
          setError('We could not load the store right now. Please try again in a moment.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visible = useMemo(() => applyFilters(products, filters), [products, filters]);
  const activeCount = countActiveFilters(filters);

  return (
    <div className="mx-auto w-full max-w-[1480px] px-4 pt-3.5 pb-12 sm:px-6 lg:px-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-3">
          <h1 className="text-2xl font-semibold sm:text-3xl">Plant Store</h1>
          <p className="text-xs font-medium text-text-muted sm:text-sm">
            {loading
              ? 'Loading greenhouse catalog…'
              : `${visible.length} ${visible.length === 1 ? 'item' : 'items'} • Cash on Delivery`}
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          className="lg:hidden"
          onClick={() => setSheetOpen(true)}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          <span>Filters{activeCount > 0 ? ` (${activeCount})` : ''}</span>
        </Button>
      </div>

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        {/* Fixed/Sticky Left Filter Sidebar on Desktop */}
        <aside
          aria-label="Filters"
          className="hidden lg:sticky lg:top-[76px] lg:block lg:max-h-[calc(100dvh-5.5rem)] lg:w-[256px] lg:shrink-0 lg:self-start lg:overflow-y-auto xl:w-[268px]"
        >
          <div className="glass-panel rounded-2xl p-4">
            <ProductFilters filters={filters} onChange={setFilters} />
          </div>
        </aside>

        {/* Scrollable 4-Cards-Per-Row Product Grid (4x2 = 8 visible per screen) */}
        <section className="min-w-0 flex-1" aria-live="polite">
          {error ? (
            <p
              role="alert"
              className="rounded-xl bg-state-error-bg px-4 py-3 text-sm font-medium text-state-error"
            >
              {error}
            </p>
          ) : loading ? (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }, (_, i) => (
                <Skeleton key={i} className="h-[315px] w-full rounded-2xl" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              title="Our shelves are being stocked"
              description="No plants have been added yet. Please check back soon."
            />
          ) : visible.length === 0 ? (
            <EmptyState
              title="No plants match those filters"
              description="Try loosening a filter or resetting all filters."
              action={
                <Button variant="secondary" onClick={() => setFilters(DEFAULT_FILTERS)}>
                  Reset filters
                </Button>
              }
            />
          ) : (
            <ul className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {visible.map((p, idx) => (
                <li key={p.id}>
                  <ProductCard
                    product={p}
                    priority={idx < 2}
                    eager={idx >= 2 && idx < 8}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <Modal
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Filter Plants"
        maxWidthClassName="max-w-md"
      >
        <ProductFilters filters={filters} onChange={setFilters} />
        <div className="mt-5">
          <Button className="w-full" onClick={() => setSheetOpen(false)}>
            Show {visible.length} {visible.length === 1 ? 'item' : 'items'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
