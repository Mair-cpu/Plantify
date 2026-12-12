# Unit 09: Plant Doctor UI, Scan History, and Remedy Cart

## Goal
Interactive Plant Doctor experience on `/detect` and `/account` allowing signed-in gardeners to upload leaf photos, inspect diagnosis confidence/severity/treatments, review saved scan history, and add matching store remedies to the cart in one click.

## Design & Implementation
Delivered and verified together with Unit 08 (see `08-disease-detection.md`):
- `src/services/scanService.ts`: `analyzeLeafImage`, `listMyScans`, `fetchScanImageBlob`.
- `src/features/scans/scanConstants.ts`: enforces Invariant #5 (`REMEDY_CONFIDENCE_THRESHOLD = 0.60`), severity badge mapping, and `matchRemedyProducts`.
- `src/features/scans/ScanThumbnail.tsx`: owner-authenticated blob preview with `URL.revokeObjectURL` cleanup.
- `src/features/scans/ScanResultCard.tsx`: diagnosis summary, confidence progress bar, symptoms/treatments/prevention lists, `< 60%` low-confidence warning, and one-click `"Add remedy to cart"`.
- `src/features/scans/ScanHistoryList.tsx`: reusable history list on `/detect` (selectable) and `/account`.
- `src/pages/detect/DetectPage.tsx`: clear 3-class ResNet18 scope banner (`Healthy`, `Powdery`, `Rust`), file/camera picker with preview, progress indicator, and result + history layout.

## Verify when done
- [x] `npm run build` and `npm run lint` pass
- [x] Clear UI scope notice states the ResNet18 model checks Healthy, Powdery mildew, and Leaf rust only
- [x] Saved scans appear in history on `/detect` and `/account` with owner-authenticated thumbnails
- [x] Remedies appear with one-click Add to Cart when `confidence >= 0.60`, and are suppressed when `confidence < 0.60` or `Healthy`
