import type { BadgeTone, SelectOption } from '../../components/ui';
import type { CareLevel, ProductCategory, SunlightLevel, WaterLevel } from '../../types';

export const CATEGORY_OPTIONS: SelectOption[] = [
  { value: 'indoor', label: 'Indoor Plants' },
  { value: 'outdoor', label: 'Outdoor Plants' },
  { value: 'succulents', label: 'Succulents' },
  { value: 'seeds', label: 'Seeds' },
  { value: 'tools', label: 'Tools & Remedies' },
];

export const CARE_LEVEL_OPTIONS: SelectOption[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'expert', label: 'Expert' },
];

export const SUNLIGHT_OPTIONS: SelectOption[] = [
  { value: 'low', label: 'Low light' },
  { value: 'medium', label: 'Medium indirect' },
  { value: 'bright', label: 'Bright direct' },
];

export const WATER_OPTIONS: SelectOption[] = [
  { value: 'low', label: 'Low (every 2 weeks)' },
  { value: 'moderate', label: 'Moderate (weekly)' },
  { value: 'frequent', label: 'Frequent (2–3x weekly)' },
];

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  indoor: 'Indoor Plants',
  outdoor: 'Outdoor Plants',
  succulents: 'Succulents',
  seeds: 'Seeds',
  tools: 'Tools & Remedies',
};

export const CARE_LABELS: Record<CareLevel, string> = {
  easy: 'Easy',
  moderate: 'Moderate',
  expert: 'Expert',
};

export const SUNLIGHT_LABELS: Record<SunlightLevel, string> = {
  low: 'Low light',
  medium: 'Medium indirect',
  bright: 'Bright direct',
};

export const WATER_LABELS: Record<WaterLevel, string> = {
  low: 'Low water',
  moderate: 'Moderate water',
  frequent: 'Frequent water',
};

/**
 * Disease ids produced by the Plant Doctor model (must match the class names in the model checkpoint).
 */
export const COMMON_DISEASE_IDS: string[] = ['Powdery', 'Rust'];

export function getStockBadge(stock: number): { tone: BadgeTone; label: string } {
  if (stock <= 0) {
    return { tone: 'error', label: 'Out of stock' };
  }
  if (stock <= 5) {
    return { tone: 'warning', label: `Low stock (${stock})` };
  }
  return { tone: 'success', label: `In stock (${stock})` };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}
