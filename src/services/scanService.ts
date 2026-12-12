import {
  collection,
  getDocs,
  orderBy,
  query,
  where,
  type DocumentData,
} from 'firebase/firestore';
import type { ScanResult, ScanSeverity } from '../types';
import { apiGetBlob, apiPostForm } from './apiClient';
import { requireDb } from './firebase';

const VALID_SEVERITIES = new Set<ScanSeverity>([
  'none',
  'low',
  'moderate',
  'critical',
]);

const RECENT_SCANS_KEY = 'plantify.recentScans';
const MAX_LOCAL_SCANS = 15;

function parseStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string');
}

function parseScanDoc(id: string, raw: DocumentData): ScanResult {
  const sev =
    typeof raw.severity === 'string' &&
    VALID_SEVERITIES.has(raw.severity as ScanSeverity)
      ? (raw.severity as ScanSeverity)
      : 'none';

  const conf =
    typeof raw.confidence === 'number' && Number.isFinite(raw.confidence)
      ? Math.max(0, Math.min(1, raw.confidence))
      : 0;

  return {
    id,
    userId: typeof raw.userId === 'string' ? raw.userId : '',
    imagePath: typeof raw.imagePath === 'string' ? raw.imagePath : '',
    imageToken: typeof raw.imageToken === 'string' ? raw.imageToken : undefined,
    plantType:
      typeof raw.plantType === 'string' && raw.plantType
        ? raw.plantType
        : 'Not identified',
    diseaseId: typeof raw.diseaseId === 'string' ? raw.diseaseId : 'Healthy',
    diseaseName:
      typeof raw.diseaseName === 'string' ? raw.diseaseName : 'Leaf scan',
    confidence: conf,
    severity: sev,
    symptoms: parseStringList(raw.symptoms),
    treatments: parseStringList(raw.treatments),
    prevention: parseStringList(raw.prevention),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : '',
  };
}

export function readLocalScans(): ScanResult[] {
  try {
    const raw = window.localStorage.getItem(RECENT_SCANS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry: unknown) => {
      if (typeof entry !== 'object' || entry === null) return [];
      const record = entry as DocumentData & { id?: unknown };
      if (typeof record.id !== 'string' || !record.id) return [];
      return [parseScanDoc(record.id, record)];
    });
  } catch {
    return [];
  }
}

function saveLocalScan(scan: ScanResult): void {
  try {
    const current = readLocalScans().filter((existing) => existing.id !== scan.id);
    const updated = [scan, ...current].slice(0, MAX_LOCAL_SCANS);
    window.localStorage.setItem(RECENT_SCANS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors in private browsing.
  }
}

/**
 * Uploads a leaf image to FastAPI `POST /predict` and returns the persisted scan result.
 */
export async function analyzeLeafImage(file: File): Promise<ScanResult> {
  const form = new FormData();
  form.append('image', file);
  const created = await apiPostForm<DocumentData & { id: string }>(
    '/predict',
    form,
  );
  const scan = parseScanDoc(created.id, created);
  saveLocalScan(scan);
  return scan;
}

/**
 * Lists the signed-in user's saved leaf scans ordered newest first.
 */
export async function listMyScans(uid: string): Promise<ScanResult[]> {
  const q = query(
    collection(requireDb(), 'scans'),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map((docSnap) => parseScanDoc(docSnap.id, docSnap.data()));
}

/**
 * Loads a bundled sample leaf image from public assets as a File for live `/predict` testing.
 */
export async function loadSampleLeafFile(
  assetPath = '/samples/rust-leaf-sample.webp',
  fileName = 'rust-leaf-sample.webp',
): Promise<File> {
  const response = await fetch(assetPath);
  if (!response.ok) {
    throw new Error('Could not load sample leaf photo.');
  }
  const blob = await response.blob();
  return new File([blob], fileName, { type: blob.type || 'image/webp' });
}

/**
 * Fetches the token- or owner-protected scan image blob from FastAPI.
 */
export async function fetchScanImageBlob(
  scanId: string,
  imageToken?: string,
): Promise<Blob> {
  const querySuffix = imageToken
    ? `?token=${encodeURIComponent(imageToken)}`
    : '';
  return apiGetBlob(`/scans/${encodeURIComponent(scanId)}/image${querySuffix}`);
}
