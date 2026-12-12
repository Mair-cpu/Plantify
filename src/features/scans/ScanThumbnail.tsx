import { useEffect, useState } from 'react';
import { Leaf } from 'lucide-react';
import { fetchScanImageBlob } from '../../services/scanService';

export interface ScanThumbnailProps {
  scanId: string;
  imageToken?: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
}

/**
 * Fetches and renders a token- or owner-protected scan thumbnail, revoking object URLs on unmount.
 */
export function ScanThumbnail({
  scanId,
  imageToken,
  alt,
  width = 64,
  height = 64,
  className = 'h-16 w-16',
}: ScanThumbnailProps) {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;

    void fetchScanImageBlob(scanId, imageToken)
      .then((blob) => {
        if (!active) return;
        createdUrl = URL.createObjectURL(blob);
        setObjectUrl(createdUrl);
      })
      .catch(() => {
        if (active) setObjectUrl(null);
      });

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [scanId, imageToken]);

  if (!objectUrl) {
    return (
      <div
        className={[
          'flex shrink-0 items-center justify-center rounded-xl border border-border-default bg-bg-base text-accent-leaf',
          className,
        ].join(' ')}
      >
        <Leaf className="h-6 w-6" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={objectUrl}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      className={[
        'shrink-0 rounded-xl border border-border-default object-cover',
        className,
      ].join(' ')}
    />
  );
}
