import { useState } from 'react';
import { Link } from 'react-router';
import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Sprout,
} from 'lucide-react';
import { Badge, Button, Card, ResponsiveImage } from '../../components/ui';
import type { Product, ScanResult } from '../../types';
import { useCart } from '../cart/useCart';
import { formatCurrency, getStockBadge } from '../products/productConstants';
import {
  REMEDY_CONFIDENCE_THRESHOLD,
  SEVERITY_BADGE,
  matchRemedyProducts,
  shouldShowRemedies,
} from './scanConstants';
import { ScanThumbnail } from './ScanThumbnail';

export interface ScanResultCardProps {
  scan: ScanResult;
  catalog: Product[];
  localPreviewUrl?: string | null;
}

export function ScanResultCard({
  scan,
  catalog,
  localPreviewUrl,
}: ScanResultCardProps) {
  const { addItem, openCart } = useCart();
  const [addingId, setAddingId] = useState<string | null>(null);
  const [cartNotice, setCartNotice] = useState<string | null>(null);

  const confidencePct = Math.round(scan.confidence * 100);
  const severityBadge = SEVERITY_BADGE[scan.severity];
  const belowThreshold = scan.confidence < REMEDY_CONFIDENCE_THRESHOLD;
  const isHealthy = scan.diseaseId.toLowerCase() === 'healthy';
  const showRemedies = shouldShowRemedies(scan);
  const remedies = matchRemedyProducts(catalog, scan);

  async function handleAddRemedy(product: Product) {
    setAddingId(product.id);
    setCartNotice(null);
    const problem = await addItem(product, 1);
    setAddingId(null);
    if (problem) {
      setCartNotice(problem);
    } else {
      openCart();
    }
  }

  return (
    <div className="space-y-6">
      <Card padding="lg" className="space-y-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          {localPreviewUrl ? (
            <img
              src={localPreviewUrl}
              alt={`Scanned leaf: ${scan.diseaseName}`}
              width={112}
              height={112}
              decoding="async"
              className="h-28 w-28 shrink-0 rounded-2xl border border-border-default object-cover"
            />
          ) : (
            <ScanThumbnail
              scanId={scan.id}
              imageToken={scan.imageToken}
              alt={`Scanned leaf: ${scan.diseaseName}`}
              className="h-28 w-28"
            />
          )}

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Diagnosis Result
                </p>
                <h2 className="text-2xl font-semibold sm:text-3xl">
                  {scan.diseaseName}
                </h2>
              </div>
              <Badge tone={severityBadge.tone} label={severityBadge.label} />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-text-muted">
                  Model confidence
                </span>
                <span className="font-bold text-text-primary">
                  {confidencePct}%
                </span>
              </div>
              <progress
                value={confidencePct}
                max={100}
                aria-label={`Diagnosis confidence ${confidencePct} percent`}
                className="h-2.5 w-full overflow-hidden rounded-full accent-accent-primary"
              />
            </div>

            <p className="text-xs text-text-muted">
              Plant species: {scan.plantType} · Scanned{' '}
              {scan.createdAt
                ? new Date(scan.createdAt).toLocaleString()
                : 'just now'}
            </p>
          </div>
        </div>

        <div className="grid gap-4 border-t border-border-default pt-5 md:grid-cols-3">
          <div className="space-y-2">
            <h3 className="flex items-center gap-1.5 text-base font-semibold">
              <ShieldAlert
                className="h-4 w-4 text-accent-hover"
                aria-hidden="true"
              />
              <span>Symptoms</span>
            </h3>
            <ul className="list-disc space-y-1 pl-5 text-sm text-text-muted">
              {scan.symptoms.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="flex items-center gap-1.5 text-base font-semibold">
              <Sparkles
                className="h-4 w-4 text-accent-hover"
                aria-hidden="true"
              />
              <span>Treatment steps</span>
            </h3>
            <ul className="list-disc space-y-1 pl-5 text-sm text-text-muted">
              {scan.treatments.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="flex items-center gap-1.5 text-base font-semibold">
              <CheckCircle2
                className="h-4 w-4 text-accent-hover"
                aria-hidden="true"
              />
              <span>Prevention</span>
            </h3>
            <ul className="list-disc space-y-1 pl-5 text-sm text-text-muted">
              {scan.prevention.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </Card>

      <section aria-labelledby="remedies-heading" className="space-y-4">
        <h2 id="remedies-heading" className="text-xl font-semibold sm:text-2xl">
          Recommended remedies
        </h2>

        {belowThreshold ? (
          <Card className="flex items-start gap-3 border-state-warning/35 bg-state-warning-bg/50">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-state-warning"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="font-semibold text-state-warning">
                Low confidence ({confidencePct}%) — no remedies recommended
              </p>
              <p className="text-sm text-text-muted">
                We only recommend treatments when confidence is at least 60%. Try taking a clearer photo of a single leaf in bright, even daylight.
              </p>
            </div>
          </Card>
        ) : isHealthy ? (
          <Card className="flex items-start gap-3 border-state-success/35 bg-state-success-bg/50">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-state-success"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="font-semibold text-state-success">
                No treatment needed
              </p>
              <p className="text-sm text-text-muted">
                This leaf looks healthy! Browse our{' '}
                <Link
                  to="/store"
                  className="font-semibold text-accent-primary underline hover:text-accent-hover"
                >
                  Plant Store
                </Link>{' '}
                for routine care tools and fertilizers.
              </p>
            </div>
          </Card>
        ) : showRemedies && remedies.length === 0 ? (
          <Card className="space-y-2">
            <p className="text-sm text-text-muted">
              No store products are tagged for{' '}
              <strong className="text-text-primary">{scan.diseaseName}</strong>{' '}
              (<code>{scan.diseaseId}</code>) right now. Check our{' '}
              <Link
                to="/store?category=tools"
                className="font-semibold text-accent-primary underline hover:text-accent-hover"
              >
                Tools &amp; Remedies
              </Link>{' '}
              section.
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {cartNotice ? (
              <p
                role="status"
                className="text-sm font-medium text-state-warning"
              >
                {cartNotice}
              </p>
            ) : null}

            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {remedies.map((product) => {
                const stockBadge = getStockBadge(product.stock);
                return (
                  <li key={product.id}>
                    <Card className="flex h-full flex-col justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border-default bg-bg-base">
                          {product.imageUrl ? (
                            <ResponsiveImage
                              src={product.imageUrl}
                              alt={product.name}
                              width={64}
                              height={64}
                              sizes="64px"
                              widths={[80, 160]}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-accent-leaf">
                              <Sprout className="h-6 w-6" aria-hidden="true" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 space-y-1">
                          <Link
                            to={`/store/${product.id}`}
                            className="block font-semibold text-text-primary hover:text-accent-hover"
                          >
                            {product.name}
                          </Link>
                          <p className="text-base font-bold text-text-primary">
                            {formatCurrency(product.price)}
                          </p>
                          <Badge
                            tone={stockBadge.tone}
                            label={stockBadge.label}
                          />
                        </div>
                      </div>

                      <Button
                        variant="primary"
                        size="md"
                        disabled={product.stock <= 0}
                        isLoading={addingId === product.id}
                        onClick={() => void handleAddRemedy(product)}
                        className="w-full"
                      >
                        <ShoppingBag
                          className="mr-1.5 inline h-4 w-4"
                          aria-hidden="true"
                        />
                        {product.stock <= 0 ? 'Out of stock' : 'Add remedy to cart'}
                      </Button>
                    </Card>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
