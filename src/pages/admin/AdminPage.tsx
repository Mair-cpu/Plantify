import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  LogOut,
  Minus,
  Package,
  Pencil,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  ResponsiveImage,
  Select,
  Skeleton,
  Toast,
  type ToastTone,
} from '../../components/ui';
import { useAuth } from '../../features/auth/useAuth';
import { AdminOrdersPanel } from '../../features/orders/AdminOrdersPanel';
import {
  CATEGORY_LABELS,
  CATEGORY_OPTIONS,
  formatCurrency,
  getStockBadge,
} from '../../features/products/productConstants';
import { ProductFormModal } from '../../features/products/ProductFormModal';
import { useDocumentTitle } from '../../routes/useDocumentTitle';
import {
  createProduct,
  deleteProduct,
  listProducts,
  peekCachedProducts,
  updateProduct,
  updateProductStock,
  type ProductInput,
} from '../../services/productService';
import type { Product, ProductCategory } from '../../types';

type AdminTab = 'products' | 'orders';

export default function AdminPage() {
  useDocumentTitle('Admin Workspace');
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [products, setProducts] = useState<Product[]>(() => peekCachedProducts() ?? []);
  const [loading, setLoading] = useState<boolean>(() => peekCachedProducts() === null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ProductCategory>('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [stockBusyId, setStockBusyId] = useState<string | null>(null);

  const [toast, setToast] = useState<{
    message: string;
    tone: ToastTone;
    key: number;
  } | null>(null);

  const showToast = useCallback((message: string, tone: ToastTone) => {
    setToast((prev) => ({ message, tone, key: (prev?.key ?? 0) + 1 }));
  }, []);

  const loadAllProducts = useCallback(async () => {
    try {
      const items = await listProducts({ forceRefresh: true });
      setProducts(items);
      setLoadError(null);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : 'Unable to load products.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void listProducts()
      .then((items) => {
        if (active) setProducts(items);
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(
            error instanceof Error ? error.message : 'Unable to load products.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.botanicalName.toLowerCase().includes(q) ||
        item.remedyFor.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [products, searchQuery, categoryFilter]);

  const lowOrOutCount = useMemo(
    () => products.filter((item) => item.stock <= 5).length,
    [products],
  );
  const remedyCount = useMemo(
    () => products.filter((item) => item.remedyFor.length > 0).length,
    [products],
  );

  async function handleSaveProduct(input: ProductInput) {
    if (editingProduct) {
      await updateProduct(editingProduct.id, input);
      await loadAllProducts();
      showToast(`Updated "${input.name}".`, 'success');
    } else {
      await createProduct(input);
      await loadAllProducts();
      showToast(`Added "${input.name}" to the catalog.`, 'success');
    }
  }

  async function handleStockDelta(product: Product, delta: number) {
    const nextStock = Math.max(0, product.stock + delta);
    if (nextStock === product.stock) return;
    setStockBusyId(product.id);
    try {
      await updateProductStock(product.id, nextStock);
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, stock: nextStock } : p)),
      );
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Failed to update stock.',
        'error',
      );
    } finally {
      setStockBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingProduct) return;
    setDeletingBusy(true);
    try {
      const deletedName = deletingProduct.name;
      await deleteProduct(deletingProduct.id);
      setDeletingProduct(null);
      await loadAllProducts();
      showToast(`Deleted "${deletedName}".`, 'success');
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Failed to delete product.',
        'error',
      );
    } finally {
      setDeletingBusy(false);
    }
  }

  async function handleAdminSignOut() {
    await signOut();
    navigate('/admin/login', { replace: true });
  }

  const modalKey = `${formOpen ? 'open' : 'closed'}-${editingProduct?.id ?? 'new'}`;

  return (
    <div className="mx-auto w-full max-w-[1480px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="glass-panel space-y-4 rounded-2xl p-4 lg:sticky lg:top-20">
            <div className="space-y-1 border-b border-border-default/70 pb-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-primary">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Verified Admin</span>
              </div>
              <h1 className="text-xl font-semibold">Admin Workspace</h1>
              {user?.email ? (
                <p className="truncate text-xs text-text-muted">{user.email}</p>
              ) : null}
            </div>

            <nav aria-label="Admin sections" className="flex flex-col gap-1.5">
              <button
                type="button"
                aria-current={activeTab === 'products' ? 'page' : undefined}
                onClick={() => setActiveTab('products')}
                className={[
                  'flex min-h-[44px] items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium cursor-pointer transition-colors duration-200',
                  activeTab === 'products'
                    ? 'bg-accent-primary text-bg-surface font-semibold'
                    : 'text-text-primary hover:bg-bg-base',
                ].join(' ')}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Package className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Products CRUD</span>
                </span>
                <span className="rounded-full bg-bg-surface/20 px-2 py-0.5 text-xs font-bold">
                  {products.length}
                </span>
              </button>

              <button
                type="button"
                aria-current={activeTab === 'orders' ? 'page' : undefined}
                onClick={() => setActiveTab('orders')}
                className={[
                  'flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium cursor-pointer transition-colors duration-200',
                  activeTab === 'orders'
                    ? 'bg-accent-primary text-bg-surface font-semibold'
                    : 'text-text-primary hover:bg-bg-base',
                ].join(' ')}
              >
                <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>COD Orders</span>
              </button>
            </nav>

            <div className="border-t border-border-default/70 pt-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => void handleAdminSignOut()}
                className="w-full justify-start text-state-error hover:bg-state-error-bg"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out</span>
              </Button>
            </div>
          </div>
        </aside>

        <section className="space-y-6 lg:col-span-9">
          {activeTab === 'products' ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold sm:text-3xl">Products Catalog (CRUD)</h2>
                  <p className="text-sm text-text-muted">
                    Create, update, adjust stock, or delete plants, seeds, tools, and Plant Doctor remedies.
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => {
                    setEditingProduct(null);
                    setFormOpen(true);
                  }}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Product</span>
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="glass-panel rounded-2xl p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                    Total Products
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold text-text-primary">
                    {products.length}
                  </p>
                </div>
                <div className="glass-panel rounded-2xl p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                    Low / Out of Stock
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold text-state-warning">
                    {lowOrOutCount}
                  </p>
                </div>
                <div className="glass-panel rounded-2xl p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                    Plant Doctor Remedies
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold text-accent-primary">
                    {remedyCount}
                  </p>
                </div>
              </div>

              <Card padding="sm">
                <div className="grid gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-7">
                    <Input
                      label="Search products"
                      name="adminProductSearch"
                      type="search"
                      placeholder="Search by name, botanical name, or disease tag..."
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <Select
                      label="Filter category"
                      name="adminCategoryFilter"
                      options={[
                        { value: 'all', label: 'All categories' },
                        ...CATEGORY_OPTIONS,
                      ]}
                      value={categoryFilter}
                      onChange={(event) =>
                        setCategoryFilter(
                          event.target.value as 'all' | ProductCategory,
                        )
                      }
                    />
                  </div>
                </div>
              </Card>

              {loadError ? (
                <Card className="border-state-error/30 bg-state-error-bg/40">
                  <p role="alert" className="text-sm font-medium text-state-error">
                    {loadError}
                  </p>
                </Card>
              ) : null}

              {loading ? (
                <Card className="space-y-3">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </Card>
              ) : filteredProducts.length === 0 ? (
                <EmptyState
                  title="No products match yet"
                  description={
                    products.length === 0
                      ? 'Add your first plant or garden remedy to populate the Plantify store.'
                      : 'Try clearing your search or choosing another category filter.'
                  }
                  action={
                    products.length === 0 ? (
                      <Button
                        variant="primary"
                        onClick={() => {
                          setEditingProduct(null);
                          setFormOpen(true);
                        }}
                      >
                        Add First Product
                      </Button>
                    ) : undefined
                  }
                />
              ) : (
                <Card padding="none" className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                      <caption className="visually-hidden">
                        Plantify product catalog management table
                      </caption>
                      <thead className="border-b border-border-default bg-bg-base/70 text-xs uppercase tracking-wide text-text-muted">
                        <tr>
                          <th scope="col" className="px-4 py-3 font-semibold">
                            Product
                          </th>
                          <th scope="col" className="px-4 py-3 font-semibold">
                            Category
                          </th>
                          <th scope="col" className="px-4 py-3 font-semibold">
                            Price
                          </th>
                          <th scope="col" className="px-4 py-3 font-semibold">
                            Stock
                          </th>
                          <th scope="col" className="px-4 py-3 text-right font-semibold">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-default/60">
                        {filteredProducts.map((product) => {
                          const stockBadge = getStockBadge(product.stock);
                          const isBusy = stockBusyId === product.id;

                          return (
                            <tr key={product.id} className="hover:bg-bg-base/35">
                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-3">
                                  {product.imageUrl ? (
                                    <ResponsiveImage
                                      src={product.imageUrl}
                                      alt={product.name}
                                      width={48}
                                      height={48}
                                      sizes="48px"
                                      widths={[64, 128]}
                                      className="h-12 w-12 shrink-0 rounded-xl border border-border-default object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border-default bg-bg-base text-accent-primary">
                                      <Sprout className="h-5 w-5" aria-hidden="true" />
                                    </div>
                                  )}
                                  <div className="min-w-0">
                                    <p className="font-semibold text-text-primary">
                                      {product.name}
                                    </p>
                                    {product.botanicalName ? (
                                      <p className="text-xs italic text-text-muted">
                                        {product.botanicalName}
                                      </p>
                                    ) : null}
                                    {product.remedyFor.length > 0 ? (
                                      <p className="mt-0.5 text-xs text-accent-hover">
                                        Remedy tags: {product.remedyFor.join(', ')}
                                      </p>
                                    ) : null}
                                  </div>
                                </div>
                              </td>

                              <td className="px-4 py-3.5 text-text-muted">
                                {CATEGORY_LABELS[product.category]}
                              </td>

                              <td className="px-4 py-3.5 font-semibold text-text-primary">
                                {formatCurrency(product.price)}
                              </td>

                              <td className="px-4 py-3.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <Badge
                                    tone={stockBadge.tone}
                                    label={stockBadge.label}
                                  />
                                  <div className="inline-flex items-center gap-1">
                                    <button
                                      type="button"
                                      disabled={isBusy || product.stock <= 0}
                                      aria-label={`Decrease stock for ${product.name}`}
                                      onClick={() => void handleStockDelta(product, -1)}
                                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border border-border-default bg-bg-surface text-text-primary hover:bg-bg-base disabled:opacity-40 cursor-pointer"
                                    >
                                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      aria-label={`Increase stock for ${product.name}`}
                                      onClick={() => void handleStockDelta(product, 1)}
                                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border border-border-default bg-bg-surface text-text-primary hover:bg-bg-base disabled:opacity-40 cursor-pointer"
                                    >
                                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                    </button>
                                  </div>
                                </div>
                              </td>

                              <td className="px-4 py-3.5 text-right">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    aria-label={`Edit ${product.name}`}
                                    onClick={() => {
                                      setEditingProduct(product);
                                      setFormOpen(true);
                                    }}
                                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-border-default bg-bg-surface text-text-primary hover:border-accent-hover hover:bg-bg-base cursor-pointer"
                                  >
                                    <Pencil className="h-4 w-4" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`Delete ${product.name}`}
                                    onClick={() => setDeletingProduct(product)}
                                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-border-default bg-bg-surface text-state-error hover:bg-state-error-bg cursor-pointer"
                                  >
                                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}
            </>
          ) : (
            <AdminOrdersPanel onNotify={showToast} />
          )}
        </section>
      </div>

      <ProductFormModal
        key={modalKey}
        open={formOpen}
        editingProduct={editingProduct}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSaveProduct}
      />

      <Modal
        open={Boolean(deletingProduct)}
        onClose={() => setDeletingProduct(null)}
        title="Delete product?"
        description="This permanently removes the product from the Plantify store catalog."
        maxWidthClassName="max-w-md"
      >
        <div className="space-y-5">
          <p className="text-sm text-text-muted">
            Are you sure you want to delete{' '}
            <strong className="text-text-primary">{deletingProduct?.name}</strong>?
          </p>
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setDeletingProduct(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              isLoading={deletingBusy}
              onClick={() => void handleConfirmDelete()}
            >
              Delete Product
            </Button>
          </div>
        </div>
      </Modal>

      <Toast
        message={toast?.message ?? null}
        tone={toast?.tone ?? 'info'}
        toastKey={toast?.key ?? 0}
        onDismiss={() => setToast(null)}
      />
    </div>
  );
}
