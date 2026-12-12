import { useId, useState, type FormEvent } from 'react';
import { ImageOff, Plus, X } from 'lucide-react';
import { Button, Input, Modal, Select } from '../../components/ui';
import type { ProductInput } from '../../services/productService';
import type {
  CareLevel,
  Product,
  ProductCategory,
  SunlightLevel,
  WaterLevel,
} from '../../types';
import {
  CARE_LEVEL_OPTIONS,
  CATEGORY_OPTIONS,
  COMMON_DISEASE_IDS,
  SUNLIGHT_OPTIONS,
  WATER_OPTIONS,
} from './productConstants';

export interface ProductFormModalProps {
  open: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSubmit: (input: ProductInput) => Promise<void>;
}

interface ProductFormState {
  name: string;
  botanicalName: string;
  category: ProductCategory;
  price: string;
  stock: string;
  careLevel: CareLevel;
  sunlight: SunlightLevel;
  water: WaterLevel;
  imageUrl: string;
  description: string;
  remedyFor: string[];
}

function toInitialFormState(product: Product | null): ProductFormState {
  if (!product) {
    return {
      name: '',
      botanicalName: '',
      category: 'indoor',
      price: '24.00',
      stock: '10',
      careLevel: 'easy',
      sunlight: 'medium',
      water: 'moderate',
      imageUrl: '',
      description: '',
      remedyFor: [],
    };
  }

  return {
    name: product.name,
    botanicalName: product.botanicalName,
    category: product.category,
    price: String(product.price),
    stock: String(product.stock),
    careLevel: product.careLevel,
    sunlight: product.sunlight,
    water: product.water,
    imageUrl: product.imageUrl,
    description: product.description,
    remedyFor: product.remedyFor,
  };
}

/**
 * Modal form for creating or editing a Plantify store product.
 */
export function ProductFormModal({
  open,
  editingProduct,
  onClose,
  onSubmit,
}: ProductFormModalProps) {
  const [form, setForm] = useState<ProductFormState>(() =>
    toInitialFormState(editingProduct),
  );
  const [remedyInput, setRemedyInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);

  const descriptionId = useId();
  const remedyInputId = useId();
  const remedyListId = useId();

  function addRemedyTag(rawTag: string) {
    const tag = rawTag.trim();
    if (!tag) return;
    setForm((prev) =>
      prev.remedyFor.includes(tag)
        ? prev
        : { ...prev, remedyFor: [...prev.remedyFor, tag] },
    );
    setRemedyInput('');
  }

  function removeRemedyTag(tag: string) {
    setForm((prev) => ({
      ...prev,
      remedyFor: prev.remedyFor.filter((item) => item !== tag),
    }));
  }

  async function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const parsedPrice = Number(form.price);
    const parsedStock = Number(form.stock);

    if (!form.name.trim()) {
      setErrorMessage('Please enter a product name.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setErrorMessage('Price must be 0 or greater.');
      return;
    }
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      setErrorMessage('Stock must be a whole number (0 or greater).');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: form.name,
        botanicalName: form.botanicalName,
        category: form.category,
        price: parsedPrice,
        stock: parsedStock,
        careLevel: form.careLevel,
        sunlight: form.sunlight,
        water: form.water,
        imageUrl: form.imageUrl,
        description: form.description,
        remedyFor: form.remedyFor,
      });
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to save product.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingProduct ? `Edit ${editingProduct.name}` : 'Add New Product'}
      description="Product pricing and stock are saved to Firestore and verified server-side on checkout."
      maxWidthClassName="max-w-2xl"
    >
      <form onSubmit={handleFormSubmit} className="space-y-5">
        {errorMessage ? (
          <div
            role="alert"
            className="rounded-xl border border-state-error/30 bg-state-error-bg px-4 py-3 text-sm font-medium text-state-error"
          >
            {errorMessage}
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Product name"
            required
            maxLength={150}
            placeholder="Monstera Deliciosa"
            value={form.name}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, name: event.target.value }))
            }
          />
          <Input
            label="Botanical name"
            maxLength={150}
            placeholder="Monstera deliciosa"
            value={form.botanicalName}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, botanicalName: event.target.value }))
            }
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Select
            label="Category"
            options={CATEGORY_OPTIONS}
            value={form.category}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                category: event.target.value as ProductCategory,
              }))
            }
          />
          <Input
            label="Price (USD)"
            type="number"
            step="0.01"
            min="0"
            required
            value={form.price}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, price: event.target.value }))
            }
          />
          <Input
            label="Stock quantity"
            type="number"
            step="1"
            min="0"
            required
            value={form.stock}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, stock: event.target.value }))
            }
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Select
            label="Care level"
            options={CARE_LEVEL_OPTIONS}
            value={form.careLevel}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                careLevel: event.target.value as CareLevel,
              }))
            }
          />
          <Select
            label="Sunlight"
            options={SUNLIGHT_OPTIONS}
            value={form.sunlight}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                sunlight: event.target.value as SunlightLevel,
              }))
            }
          />
          <Select
            label="Watering"
            options={WATER_OPTIONS}
            value={form.water}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                water: event.target.value as WaterLevel,
              }))
            }
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-9">
            <Input
              label="Image URL"
              type="url"
              maxLength={2048}
              placeholder="https://images.unsplash.com/..."
              hint="Paste an HTTPS image URL (Firebase Storage disabled on Spark plan)."
              value={form.imageUrl}
              onChange={(event) => {
                setPreviewFailed(false);
                setForm((prev) => ({ ...prev, imageUrl: event.target.value }));
              }}
            />
          </div>
          <div className="flex h-20 w-full items-center justify-center overflow-hidden rounded-xl border border-border-default bg-bg-base sm:col-span-3">
            {form.imageUrl.trim() && !previewFailed ? (
              <img
                src={form.imageUrl.trim()}
                alt="Product preview"
                className="h-full w-full object-cover"
                onError={() => setPreviewFailed(true)}
              />
            ) : (
              <span className="flex flex-col items-center gap-1 text-xs text-text-muted">
                <ImageOff className="h-4 w-4" aria-hidden="true" />
                <span>No preview</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={descriptionId}
            className="text-sm font-semibold text-text-primary"
          >
            Description &amp; care guide
          </label>
          <textarea
            id={descriptionId}
            rows={3}
            maxLength={5000}
            placeholder="Describe soil, potting, humidity, or how this remedy treats crop leaf diseases."
            value={form.description}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, description: event.target.value }))
            }
            className="w-full rounded-xl border border-border-default bg-bg-surface px-3.5 py-2.5 text-base text-text-primary placeholder:text-text-muted/70 transition-colors duration-200 hover:border-accent-hover focus:border-accent-primary"
          />
        </div>

        <div className="space-y-2.5">
          <label
            htmlFor={remedyInputId}
            className="block text-sm font-semibold text-text-primary"
          >
            Remedy for diseases (Powdery or Rust)
          </label>
          <div className="flex gap-2">
            <input
              id={remedyInputId}
              list={remedyListId}
              type="text"
              placeholder="Powdery or Rust"
              value={remedyInput}
              onChange={(event) => setRemedyInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addRemedyTag(remedyInput);
                }
              }}
              className="min-h-[44px] flex-1 rounded-xl border border-border-default bg-bg-surface px-3.5 py-2 text-base text-text-primary placeholder:text-text-muted/70"
            />
            <datalist id={remedyListId}>
              {COMMON_DISEASE_IDS.map((diseaseId) => (
                <option key={diseaseId} value={diseaseId} />
              ))}
            </datalist>
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => addRemedyTag(remedyInput)}
            >
              <Plus className="mr-1 inline h-4 w-4" aria-hidden="true" />
              Add Tag
            </Button>
          </div>

          {form.remedyFor.length > 0 ? (
            <ul className="flex flex-wrap gap-2" aria-label="Selected remedy disease tags">
              {form.remedyFor.map((tag) => (
                <li
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border-default bg-bg-base px-3 py-1 text-xs font-medium text-text-primary"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${tag}`}
                    onClick={() => removeRemedyTag(tag)}
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full hover:bg-bg-surface cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-border-default pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={submitting}>
            {editingProduct ? 'Save Changes' : 'Create Product'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
