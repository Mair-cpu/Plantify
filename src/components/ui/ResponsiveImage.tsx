export interface ResponsiveImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes?: string;
  widths?: number[];
  /** True only for the 1–2 primary LCP images above the fold (`fetchpriority="high"`, eager). */
  priority?: boolean;
  /** True for visible above-the-fold images that should not be lazy-loaded, using default priority. */
  eager?: boolean;
  className?: string;
}

const DEFAULT_WIDTHS = [240, 360, 480, 640, 800, 1200];

function isUnsplashUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname === 'images.unsplash.com';
  } catch {
    return false;
  }
}

function buildUnsplashVariant(rawUrl: string, targetWidth: number, format?: 'avif' | 'webp'): string {
  const parsed = new URL(rawUrl);
  parsed.searchParams.set('w', String(targetWidth));
  parsed.searchParams.set('fit', parsed.searchParams.get('fit') || 'crop');
  parsed.searchParams.set('q', format === 'avif' ? '72' : '78');
  if (format) {
    parsed.searchParams.delete('auto');
    parsed.searchParams.set('fm', format);
  } else {
    parsed.searchParams.set('auto', 'format');
  }
  return parsed.toString();
}

function buildSrcSet(
  rawUrl: string,
  widths: number[],
  format?: 'avif' | 'webp',
): string {
  return widths
    .map((w) => `${buildUnsplashVariant(rawUrl, w, format)} ${w}w`)
    .join(', ');
}

/**
 * CLS-safe responsive image that negotiates AVIF -> WebP -> JPEG with `srcset` and `sizes`
 * for resizable CDN assets while enforcing explicit `width`/`height` and LCP priority rules.
 */
export function ResponsiveImage({
  src,
  alt,
  width,
  height,
  sizes = '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 280px',
  widths,
  priority = false,
  eager = false,
  className,
}: ResponsiveImageProps) {
  const maxNeeded = Math.max(width * 2, 240);
  const candidateWidths = (widths ?? DEFAULT_WIDTHS).filter((w) => w <= maxNeeded);
  const activeWidths =
    candidateWidths.length > 0 ? candidateWidths : [Math.min(width, 800)];

  const loadingAttr: 'eager' | 'lazy' = priority || eager ? 'eager' : 'lazy';
  const decodingAttr: 'sync' | 'async' = priority ? 'sync' : 'async';

  if (isUnsplashUrl(src)) {
    const fallbackWidth = activeWidths[activeWidths.length - 1] ?? width;
    return (
      <picture className="contents">
        <source
          type="image/avif"
          srcSet={buildSrcSet(src, activeWidths, 'avif')}
          sizes={sizes}
        />
        <source
          type="image/webp"
          srcSet={buildSrcSet(src, activeWidths, 'webp')}
          sizes={sizes}
        />
        <img
          src={buildUnsplashVariant(src, fallbackWidth)}
          srcSet={buildSrcSet(src, activeWidths)}
          sizes={sizes}
          alt={alt}
          width={width}
          height={height}
          loading={loadingAttr}
          decoding={decodingAttr}
          {...(priority ? { fetchPriority: 'high' as const } : {})}
          className={className}
        />
      </picture>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loadingAttr}
      decoding={decodingAttr}
      {...(priority ? { fetchPriority: 'high' as const } : {})}
      className={className}
    />
  );
}
