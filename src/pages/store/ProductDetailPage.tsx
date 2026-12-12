import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, Droplets, Gauge, ShoppingBag, Sprout, Sun } from 'lucide-react';
import { Badge, Button, Card, ResponsiveImage, Skeleton } from '../../components/ui';
import { useCart } from '../../features/cart/useCart';
import {
  CARE_LABELS,
  CATEGORY_LABELS,
  SUNLIGHT_LABELS,
  WATER_LABELS,
  formatCurrency,
  getStockBadge,
} from '../../features/products/productConstants';
import { useDocumentTitle } from '../../routes/useDocumentTitle';
import { isFirebaseConfigured } from '../../services/firebase';
import {
  getProductById,
  peekCachedProductById,
} from '../../services/productService';
import type { Product } from '../../types';

export default function ProductDetailPage() {
  const { productId } = useParams();
  const [product, setProduct] = useState<Product | null>(() =>
    productId ? peekCachedProductById(productId) : null,
  );
  const [loading, setLoading] = useState<boolean>(() =>
    Boolean(
      isFirebaseConfigured && productId && !peekCachedProductById(productId),
    ),
  );
  const [error, setError] = useState<string | null>(null);
  const [cartMessage, setCartMessage] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const { addItem, openCart } = useCart();

  useDocumentTitle(product ? product.name : 'Product');

  useEffect(() => {
    if (!isFirebaseConfigured || !productId) return;
    let active = true;
    const cached = peekCachedProductById(productId);
    void getProductById(productId)
      .then((p) => {
        if (active) {
          setProduct(p);
          setError(null);
        }
      })
      .catch(() => {
        if (active && !cached) {
          setError('We could not load this plant right now. Please try again.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productId]);

  const back = (
    <Link
      to="/store"
      className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-accent-primary hover:text-accent-hover"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Back to store
    </Link>
  );

  if (loading) {
    return (
      <div className="mx-auto grid w-full max-w-[1480px] gap-8 px-4 py-10 sm:px-6 md:grid-cols-2 lg:px-8">
        <Skeleton className="aspect-square w-full" />
        <div className="space-y-3">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto w-full max-w-xl space-y-4 px-4 py-16 sm:px-6">
        {back}
        <Card padding="lg" className="space-y-2 text-center">
          <h1 className="text-2xl font-semibold">
            {error ? 'Something went wrong' : 'We could not find that plant'}
          </h1>
          <p className="text-text-muted">
            {error ?? 'It may have been removed. Let\u2019s find you another one.'}
          </p>
        </Card>
      </div>
    );
  }

  const stock = getStockBadge(product.stock);

  async function handleAddToCart() {
    if (!product) return;
    setAdding(true);
    setCartMessage(null);
    const problem = await addItem(product, 1);
    setAdding(false);
    if (problem) {
      setCartMessage(problem);
    } else {
      openCart();
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1480px] space-y-4 px-4 py-8 sm:px-6 lg:px-8">
      {back}
      <div className="grid gap-8 md:grid-cols-2">
        <div className="aspect-square w-full overflow-hidden rounded-2xl border border-border-default bg-bg-base">
          {product.imageUrl ? (
            <ResponsiveImage
              src={product.imageUrl}
              alt={product.name}
              width={800}
              height={800}
              sizes="(max-width: 767px) 92vw, 560px"
              widths={[400, 640, 800, 1200]}
              priority
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-accent-leaf">
              <Sprout className="h-20 w-20" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div className="space-y-1">
            <p className="text-sm font-medium text-text-muted">
              {CATEGORY_LABELS[product.category]}
            </p>
            <h1 className="text-3xl font-semibold sm:text-4xl">{product.name}</h1>
            {product.botanicalName ? (
              <p className="italic text-text-muted">{product.botanicalName}</p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-2xl font-bold">{formatCurrency(product.price)}</span>
            <Badge tone={stock.tone} label={stock.label} />
          </div>

          <div className="space-y-2">
            <Button
              size="lg"
              isLoading={adding}
              disabled={product.stock <= 0}
              onClick={() => void handleAddToCart()}
              className="w-full sm:w-auto"
            >
              <ShoppingBag className="mr-1.5 inline h-4 w-4" aria-hidden="true" />
              {product.stock <= 0 ? 'Out of stock' : 'Add to cart'}
            </Button>
            <p role="status" className="text-sm font-medium text-state-warning">
              {cartMessage}
            </p>
          </div>

          {product.description ? (
            <p className="whitespace-pre-line text-text-primary">{product.description}</p>
          ) : null}

          <section aria-labelledby="care-heading">
            <h2 id="care-heading" className="mb-3 text-xl font-semibold">
              Care guide
            </h2>
            <dl className="grid gap-3 sm:grid-cols-3">
              <Card padding="sm" className="space-y-1">
                <dt className="flex items-center gap-1.5 text-sm font-semibold">
                  <Sun className="h-4 w-4 text-accent-hover" aria-hidden="true" />
                  Sunlight
                </dt>
                <dd className="text-sm text-text-muted">{SUNLIGHT_LABELS[product.sunlight]}</dd>
              </Card>
              <Card padding="sm" className="space-y-1">
                <dt className="flex items-center gap-1.5 text-sm font-semibold">
                  <Droplets className="h-4 w-4 text-accent-hover" aria-hidden="true" />
                  Watering
                </dt>
                <dd className="text-sm text-text-muted">{WATER_LABELS[product.water]}</dd>
              </Card>
              <Card padding="sm" className="space-y-1">
                <dt className="flex items-center gap-1.5 text-sm font-semibold">
                  <Gauge className="h-4 w-4 text-accent-hover" aria-hidden="true" />
                  Care level
                </dt>
                <dd className="text-sm text-text-muted">{CARE_LABELS[product.careLevel]}</dd>
              </Card>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
