import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Badge, Card, Skeleton } from '../../components/ui';
import { listMyScans, readLocalScans } from '../../services/scanService';
import type { ScanResult } from '../../types';
import { SEVERITY_BADGE } from './scanConstants';
import { ScanThumbnail } from './ScanThumbnail';

export interface ScanHistoryListProps {
  uid?: string | null;
  refreshKey?: number;
  selectedScanId?: string | null;
  onSelectScan?: (scan: ScanResult) => void;
}

/**
 * Displays recent leaf scans from browser localStorage for guests (or Firestore when signed in).
 */
export function ScanHistoryList({
  uid = null,
  refreshKey = 0,
  selectedScanId = null,
  onSelectScan,
}: ScanHistoryListProps) {
  const [remoteScans, setRemoteScans] = useState<ScanResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const localScans = useMemo(() => {
    void refreshKey;
    return readLocalScans();
  }, [refreshKey]);

  useEffect(() => {
    if (!uid) return;
    let active = true;
    void listMyScans(uid)
      .then((items) => {
        if (active) {
          setRemoteScans(items);
          setError(null);
        }
      })
      .catch(() => {
        if (active) setError('We could not load cloud scan history right now.');
      });
    return () => {
      active = false;
    };
  }, [uid, refreshKey]);

  const scans: ScanResult[] | null = useMemo(() => {
    if (!uid) {
      return localScans;
    }
    if (remoteScans === null) {
      return null;
    }
    const localTokenMap = new Map(
      localScans.map((item) => [item.id, item.imageToken]),
    );
    const mergedIds = new Set(remoteScans.map((item) => item.id));
    const hydratedRemote = remoteScans.map((item) => ({
      ...item,
      imageToken: item.imageToken ?? localTokenMap.get(item.id),
    }));
    const unsyncedLocal = localScans.filter((item) => !mergedIds.has(item.id));
    return [...unsyncedLocal, ...hydratedRemote];
  }, [uid, remoteScans, localScans]);

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Recent leaf scans</h2>
        {!onSelectScan ? (
          <Link
            to="/detect"
            className="text-sm font-semibold text-accent-primary underline hover:text-accent-hover"
          >
            New scan
          </Link>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-sm font-medium text-state-error">
          {error}
        </p>
      ) : scans === null ? (
        <Skeleton className="h-16 w-full" />
      ) : scans.length === 0 ? (
        <p className="text-sm text-text-muted">
          No leaf scans yet. Upload a close-up leaf photo to see instant ResNet18 results and save your history on this device.
        </p>
      ) : (
        <ul className="divide-y divide-border-default">
          {scans.map((scan) => {
            const sev = SEVERITY_BADGE[scan.severity];
            const pct = Math.round(scan.confidence * 100);
            const isSelected = selectedScanId === scan.id;

            const content = (
              <div className="flex items-center gap-3">
                <ScanThumbnail
                  scanId={scan.id}
                  imageToken={scan.imageToken}
                  alt={scan.diseaseName}
                  className="h-12 w-12"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-text-primary">
                      {scan.diseaseName}
                    </p>
                    <Badge tone={sev.tone} label={sev.label} />
                  </div>
                  <p className="text-xs text-text-muted">
                    {pct}% confidence ·{' '}
                    {scan.createdAt
                      ? new Date(scan.createdAt).toLocaleDateString()
                      : ''}
                  </p>
                </div>
              </div>
            );

            return (
              <li key={scan.id} className="py-2.5">
                {onSelectScan ? (
                  <button
                    type="button"
                    onClick={() => onSelectScan(scan)}
                    aria-pressed={isSelected}
                    className={[
                      'w-full rounded-xl p-2 text-left transition-colors duration-200 cursor-pointer',
                      isSelected ? 'bg-bg-base' : 'hover:bg-bg-base/60',
                    ].join(' ')}
                  >
                    {content}
                  </button>
                ) : (
                  content
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
