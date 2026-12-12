import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Camera, RotateCcw, Sparkles, Stethoscope, Upload } from 'lucide-react';
import { Badge, Button, Card } from '../../components/ui';
import { useAuth } from '../../features/auth/useAuth';
import { ScanHistoryList } from '../../features/scans/ScanHistoryList';
import { ScanResultCard } from '../../features/scans/ScanResultCard';
import { useDocumentTitle } from '../../routes/useDocumentTitle';
import { isFirebaseConfigured } from '../../services/firebase';
import { listProducts, peekCachedProducts } from '../../services/productService';
import { analyzeLeafImage, loadSampleLeafFile } from '../../services/scanService';
import type { Product, ScanResult } from '../../types';

export default function DetectPage() {
  useDocumentTitle('Plant Doctor');
  const { user } = useAuth();
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [activeScan, setActiveScan] = useState<ScanResult | null>(null);
  const [activePreviewUrl, setActivePreviewUrl] = useState<string | null>(null);
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);
  const [catalog, setCatalog] = useState<Product[]>(
    () => peekCachedProducts() ?? [],
  );

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    let active = true;
    void listProducts()
      .then((items) => {
        if (active) setCatalog(items);
      })
      .catch(() => {
        // Catalog remedies remain empty if offline.
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setError(null);
    setSelectedFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  }

  function handleClearSelection() {
    setError(null);
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function runAnalysis(fileToAnalyze: File, localUrl: string | null) {
    setError(null);
    setAnalyzing(true);
    try {
      const scan = await analyzeLeafImage(fileToAnalyze);
      setActiveScan(scan);
      setActivePreviewUrl(localUrl);
      setHistoryRefreshKey((prev) => prev + 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'We could not analyze that photo right now. Please try again.',
      );
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleAnalyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedFile) {
      setError('Please choose a leaf photo first.');
      return;
    }
    await runAnalysis(selectedFile, previewUrl);
  }

  async function handleTrySampleLeaf() {
    if (analyzing) return;
    setError(null);
    try {
      const sampleFile = await loadSampleLeafFile();
      const nextUrl = URL.createObjectURL(sampleFile);
      setSelectedFile(sampleFile);
      setPreviewUrl(nextUrl);
      await runAnalysis(sampleFile, nextUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not load sample leaf photo.',
      );
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1480px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <header className="max-w-3xl space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="neutral" label="ResNet18 Leaf Classifier" />
          <Badge tone="warning" label="Checks Powdery Mildew & Rust only" />
        </div>
        <h1 className="text-3xl font-semibold sm:text-4xl">Plant Doctor</h1>
        <p className="text-sm leading-relaxed text-text-muted sm:text-base">
          Upload a clear close-up photo of a single leaf — no sign-in required. Our model checks whether the leaf looks{' '}
          <strong className="text-text-primary">Healthy</strong> or shows signs of{' '}
          <strong className="text-text-primary">Powdery mildew</strong> or{' '}
          <strong className="text-text-primary">Leaf rust</strong>, and links directly to matching remedies in the store. It does not identify plant species or other diseases.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="min-w-0 space-y-6 lg:col-span-7 xl:col-span-8">
          <div className="glass-panel space-y-5 rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-border-default bg-bg-surface text-accent-primary shadow-xs">
                <Stethoscope className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-xl font-semibold">Scan a leaf</h2>
                <p className="text-sm text-text-muted">
                  JPG, PNG, or WebP up to 8 MB · Free instant ResNet18 analysis
                </p>
              </div>
            </div>

            <form onSubmit={handleAnalyze} className="space-y-4">
              {error ? (
                <div
                  role="alert"
                  className="rounded-xl border border-state-error/30 bg-state-error-bg px-4 py-3 text-sm font-medium text-state-error"
                >
                  {error}
                </div>
              ) : null}

              <label
                htmlFor={fileInputId}
                className="flex min-h-[190px] w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-border-default bg-bg-surface/70 p-6 text-center transition-colors duration-200 hover:border-accent-hover hover:bg-bg-surface"
              >
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Selected leaf preview"
                    width={320}
                    height={224}
                    decoding="async"
                    className="max-h-56 w-auto max-w-full rounded-xl border border-border-default object-contain shadow-xs"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border-default bg-bg-base text-accent-primary">
                    <Camera className="h-6 w-6" aria-hidden="true" />
                  </div>
                )}
                <div className="max-w-full space-y-1">
                  <span className="inline-flex max-w-full items-center gap-1.5 text-sm font-semibold text-accent-primary">
                    <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {selectedFile
                        ? `Selected: ${selectedFile.name}`
                        : 'Choose a leaf photo or take a picture'}
                    </span>
                  </span>
                  <p className="text-xs text-text-muted">
                    Center a single leaf in bright, even light for the best result.
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  id={fileInputId}
                  name="leafImage"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="visually-hidden"
                />
              </label>

              {analyzing ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="space-y-2 rounded-xl border border-border-default bg-bg-base px-4 py-3"
                >
                  <p className="text-sm font-medium text-text-primary">
                    Analyzing leaf photo with ResNet18…
                  </p>
                  <progress className="h-2 w-full overflow-hidden rounded-full accent-accent-primary" />
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="submit"
                  size="lg"
                  isLoading={analyzing}
                  disabled={!selectedFile || analyzing}
                  className="w-full sm:w-auto"
                >
                  Analyze Leaf
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  disabled={analyzing}
                  onClick={() => void handleTrySampleLeaf()}
                  className="w-full sm:w-auto"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Try sample rust leaf</span>
                </Button>

                {selectedFile && !analyzing ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="md"
                    onClick={handleClearSelection}
                    className="w-full sm:w-auto"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Clear photo</span>
                  </Button>
                ) : null}
              </div>
            </form>
          </div>

          {activeScan ? (
            <ScanResultCard
              scan={activeScan}
              catalog={catalog}
              localPreviewUrl={activePreviewUrl}
            />
          ) : null}
        </div>

        <aside className="min-w-0 space-y-4 lg:col-span-5 xl:col-span-4">
          <ScanHistoryList
            uid={user?.uid ?? null}
            refreshKey={historyRefreshKey}
            selectedScanId={activeScan?.id ?? null}
            onSelectScan={(scan) => {
              setActivePreviewUrl(null);
              setActiveScan(scan);
            }}
          />

          <Card className="space-y-2.5">
            <h2 className="text-lg font-semibold">Tips for accurate scans</h2>
            <ol className="list-decimal space-y-1.5 pl-5 text-sm text-text-muted">
              <li>Photograph one leaf up close in natural daylight.</li>
              <li>Make sure white powdery spots or orange rust pustules are in focus.</li>
              <li>When confidence is 60% or higher, add matching remedies directly to your cart.</li>
            </ol>
          </Card>
        </aside>
      </div>
    </div>
  );
}
