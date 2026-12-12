import { useState } from 'react';
import { Link } from 'react-router';
import { Check, Droplets, ShoppingBag, Sparkles, Sprout, Sun } from 'lucide-react';
import { Badge, ResponsiveImage } from '../../components/ui';
import { useCart } from '../cart/useCart';
import type { CareLevel, Product, SunlightLevel, WaterLevel } from '../../types';
import { CATEGORY_LABELS, formatCurrency, getStockBadge } from './productConstants';

export interface ProductCardProps {
  product: Product;
  /** Elevate LCP fetch priority for the first 1–2 visible cards. */
  priority?: boolean;
  /** Keep visible above-the-fold cards eager without overusing high fetchpriority. */
  eager?: boolean;
}

const SHORT_SUNLIGHT: Record<SunlightLevel, string> = {
  low: 'Low light',
  medium: 'Indirect',
  bright: 'Bright sun',
};

const SHORT_WATER: Record<WaterLevel, string> = {
  low: '2w water',
  moderate: 'Weekly',
  frequent: '2–3x/wk',
};

const SHORT_CARE: Record<CareLevel, string> = {
  easy: 'Easy',
  moderate: 'Moderate',
  expert: 'Expert',
};

/**
 * Rich botanical product card designed for 4-per-row desktop grids (4x2 = 8 visible per screen)
 * with care metadata chips, stock badge, and instant Add-to-Cart action.
 */
export function ProductCard({
  product,
  priority = false,
  eager = false,
}: ProductCardProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const [adding, setAdding] = useState(false);

  const stock = getStockBadge(product.stock);
  const outOfStock = product.stock <= 0;
  const subtitle =
    product.botanicalName.trim().length > 0
      ? product.botanicalName
      : product.description;

  async function handleQuickAdd() {
    if (outOfStock || adding) return;
    setAdding(true);
    const err = await addItem(product, 1);
    setAdding(false);
    if (!err) {
      setJustAdded(true);
      window.setTimeout(() => {
        setJustAdded(false);
      }, 1400);
    }
  }

  return (
    <article className="glass-panel group flex h-full flex-col overflow-hidden rounded-2xl transition-all duration-200 hover:-translate-y-0.5 hover:border-accent-hover">
      <Link
        to={`/store/${product.id}`}
        aria-label={`View details for ${product.name}`}
        className="relative block h-[156px] w-full shrink-0 overflow-hidden bg-bg-base"
      >
        {product.imageUrl ? (
          <ResponsiveImage
            src={product.imageUrl}
            alt={product.name}
            width={480}
            height={360}
            sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 280px"
            widths={[280, 400, 560, 800]}
            priority={priority}
            eager={eager}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-accent-leaf">
            <Sprout className="h-11 w-11" aria-hidden="true" />
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-1.5">
          <span className="rounded-full border border-border-default/70 bg-bg-surface/90 px-2.5 py-0.5 text-[11px] font-semibold text-text-primary backdrop-blur-md">
            {CATEGORY_LABELS[product.category]}
          </span>
          <Badge tone={stock.tone} label={stock.label} />
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <Link
            to={`/store/${product.id}`}
            className="block rounded-md focus-visible:outline-offset-2"
          >
            <h3 className="line-clamp-1 font-display text-base font-semibold leading-tight text-text-primary transition-colors duration-200 group-hover:text-accent-hover">
              {product.name}
            </h3>
          </Link>
          <p className="mt-0.5 line-clamp-1 text-xs italic text-text-muted">
            {subtitle}
          </p>

          <ul
            aria-label="Plant care traits"
            className="mt-2 flex flex-wrap items-center gap-1 text-[11px] font-medium text-text-muted"
          >
            <li className="inline-flex items-center gap-1 rounded-full bg-bg-base/85 px-2 py-0.5">
              <Sun className="h-3 w-3 shrink-0 text-accent-hover" aria-hidden="true" />
              <span>{SHORT_SUNLIGHT[product.sunlight]}</span>
            </li>
            <li className="inline-flex items-center gap-1 rounded-full bg-bg-base/85 px-2 py-0.5">
              <Droplets className="h-3 w-3 shrink-0 text-accent-hover" aria-hidden="true" />
              <span>{SHORT_WATER[product.water]}</span>
            </li>
            <li className="inline-flex items-center gap-1 rounded-full bg-bg-base/85 px-2 py-0.5">
              <Sparkles className="h-3 w-3 shrink-0 text-accent-hover" aria-hidden="true" />
              <span>{SHORT_CARE[product.careLevel]}</span>
            </li>
          </ul>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border-default/60 pt-2.5">
          <span className="text-lg font-bold tracking-tight text-text-primary">
            {formatCurrency(product.price)}
          </span>

          <button
            type="button"
            disabled={outOfStock || adding}
            onClick={() => void handleQuickAdd()}
            aria-label={
              outOfStock
                ? `${product.name} is out of stock`
                : `Add ${product.name} to cart`
            }
            className={[
              'inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200',
              outOfStock
                ? 'cursor-not-allowed border border-border-default bg-bg-base text-text-muted opacity-65'
                : justAdded
                  ? 'cursor-pointer bg-state-success text-bg-surface'
                  : 'cursor-pointer bg-accent-primary text-bg-surface hover:bg-accent-hover',
            ].join(' ')}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{outOfStock ? 'Sold out' : 'Add to Cart'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
