import type { BadgeTone } from '../../components/ui';
import type { Product, ScanResult, ScanSeverity } from '../../types';

/**
 * Architecture Invariant #5: Confidence below 0.60 shows no diagnosis-based remedy products.
 */
export const REMEDY_CONFIDENCE_THRESHOLD = 0.6;

export const SEVERITY_BADGE: Record<
  ScanSeverity,
  { tone: BadgeTone; label: string }
> = {
  none: { tone: 'success', label: 'Healthy (no disease)' },
  low: { tone: 'neutral', label: 'Low severity' },
  moderate: { tone: 'warning', label: 'Moderate severity' },
  critical: { tone: 'error', label: 'Critical severity' },
};

export function shouldShowRemedies(scan: ScanResult): boolean {
  return (
    scan.confidence >= REMEDY_CONFIDENCE_THRESHOLD &&
    scan.diseaseId.toLowerCase() !== 'healthy'
  );
}

export function matchRemedyProducts(
  products: Product[],
  scan: ScanResult,
): Product[] {
  if (!shouldShowRemedies(scan)) {
    return [];
  }
  const target = scan.diseaseId.trim().toLowerCase();
  return products.filter((product) =>
    product.remedyFor.some((tag) => tag.trim().toLowerCase() === target),
  );
}
