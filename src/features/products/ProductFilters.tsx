import { SlidersHorizontal } from 'lucide-react';
import { Button, Input, Select } from '../../components/ui';
import type { CareLevel, ProductCategory, SunlightLevel, WaterLevel } from '../../types';
import {
  CARE_LEVEL_OPTIONS,
  CATEGORY_OPTIONS,
  SUNLIGHT_OPTIONS,
  WATER_OPTIONS,
} from './productConstants';
import {
  DEFAULT_FILTERS,
  countActiveFilters,
  type ProductFilterState,
} from './filterLogic';

export interface ProductFiltersProps {
  filters: ProductFilterState;
  onChange: (next: ProductFilterState) => void;
}

const ALL = { value: 'all', label: 'Any' };

/**
 * Filter controls shared by the sticky desktop left sidebar and mobile filter modal.
 */
export function ProductFilters({ filters, onChange }: ProductFiltersProps) {
  const active = countActiveFilters(filters);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between border-b border-border-default/70 pb-2.5">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-text-primary">
          <SlidersHorizontal className="h-4 w-4 text-accent-primary" aria-hidden="true" />
          <span>Filter Plants</span>
        </div>
        {active > 0 ? (
          <span className="rounded-full bg-accent-primary px-2 py-0.5 text-xs font-bold text-bg-surface">
            {active}
          </span>
        ) : null}
      </div>

      <Input
        label="Search"
        name="storeSearch"
        type="search"
        placeholder="Search plants or remedies"
        value={filters.search}
        onChange={(e) => onChange({ ...filters, search: e.target.value })}
      />
      <Select
        label="Category"
        name="storeCategory"
        options={[{ value: 'all', label: 'All categories' }, ...CATEGORY_OPTIONS]}
        value={filters.category}
        onChange={(e) =>
          onChange({ ...filters, category: e.target.value as 'all' | ProductCategory })
        }
      />
      <Select
        label="Sunlight"
        name="storeSunlight"
        options={[ALL, ...SUNLIGHT_OPTIONS]}
        value={filters.sunlight}
        onChange={(e) =>
          onChange({ ...filters, sunlight: e.target.value as 'all' | SunlightLevel })
        }
      />
      <Select
        label="Watering"
        name="storeWater"
        options={[ALL, ...WATER_OPTIONS]}
        value={filters.water}
        onChange={(e) =>
          onChange({ ...filters, water: e.target.value as 'all' | WaterLevel })
        }
      />
      <Select
        label="Care level"
        name="storeCareLevel"
        options={[ALL, ...CARE_LEVEL_OPTIONS]}
        value={filters.careLevel}
        onChange={(e) =>
          onChange({ ...filters, careLevel: e.target.value as 'all' | CareLevel })
        }
      />
      <Input
        label="Max price (USD)"
        name="storeMaxPrice"
        type="number"
        min="0"
        step="1"
        inputMode="decimal"
        placeholder="No limit"
        value={filters.maxPrice === null ? '' : String(filters.maxPrice)}
        onChange={(e) => {
          const raw = e.target.value;
          const n = Number(raw);
          onChange({
            ...filters,
            maxPrice: raw === '' || !Number.isFinite(n) || n < 0 ? null : n,
          });
        }}
      />
      <Button
        variant="ghost"
        size="sm"
        disabled={active === 0}
        onClick={() => onChange(DEFAULT_FILTERS)}
        className="w-full"
      >
        Reset all filters
      </Button>
    </div>
  );
}
