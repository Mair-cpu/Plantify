import type {
  CareLevel,
  Product,
  ProductCategory,
  SunlightLevel,
  WaterLevel,
} from '../../types';

export interface ProductFilterState {
  search: string;
  category: 'all' | ProductCategory;
  sunlight: 'all' | SunlightLevel;
  water: 'all' | WaterLevel;
  careLevel: 'all' | CareLevel;
  maxPrice: number | null;
}

export const DEFAULT_FILTERS: ProductFilterState = {
  search: '',
  category: 'all',
  sunlight: 'all',
  water: 'all',
  careLevel: 'all',
  maxPrice: null,
};

export function countActiveFilters(filters: ProductFilterState): number {
  let count = 0;
  if (filters.search.trim()) count += 1;
  if (filters.category !== 'all') count += 1;
  if (filters.sunlight !== 'all') count += 1;
  if (filters.water !== 'all') count += 1;
  if (filters.careLevel !== 'all') count += 1;
  if (filters.maxPrice !== null) count += 1;
  return count;
}

export function applyFilters(
  products: Product[],
  filters: ProductFilterState,
): Product[] {
  const q = filters.search.trim().toLowerCase();
  return products.filter((p) => {
    if (filters.category !== 'all' && p.category !== filters.category) return false;
    if (filters.sunlight !== 'all' && p.sunlight !== filters.sunlight) return false;
    if (filters.water !== 'all' && p.water !== filters.water) return false;
    if (filters.careLevel !== 'all' && p.careLevel !== filters.careLevel) return false;
    if (filters.maxPrice !== null && p.price > filters.maxPrice) return false;
    if (
      q &&
      !p.name.toLowerCase().includes(q) &&
      !p.botanicalName.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });
}
