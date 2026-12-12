# Unit 08: Plant Disease Detection (`POST /predict`, Plant Doctor UI & Remedies)

## Goal
Serve leaf disease predictions from the pre-trained PyTorch ResNet18 checkpoint (`server/model/plant_disease_model.pth`, classes `Healthy`, `Powdery`, `Rust`) via FastAPI `POST /predict`, persist scan images locally and metadata in Firestore `scans/{scanId}`, and connect the Plant Doctor UI (`/detect` and `/account` scan history) with confidence-gated remedy product recommendations and one-click Add to Cart.

## Design
Follow `architecture.md` invariants, `ui-context.md`, and `code-standards.md`:
- Pre-trained checkpoint loaded once at FastAPI startup (`weights_only=True`, `Resize(256, 256)` → `CenterCrop(img_size)` → `ToTensor()` → ImageNet `Normalize`).
- Clearly state in the UI that Plant Doctor checks leaf photos for **Powdery mildew** and **Rust** (or **Healthy**) and does not identify plant species or other diseases.
- Invariant #5: **Confidence below `0.60` shows NO diagnosis-based remedy products** (shows a low-confidence guidance notice instead).
- When `confidence >= 0.60` and `diseaseId` is `Powdery` or `Rust`, display matching store products whose `remedyFor` includes `diseaseId`, with one-click `"Add to cart"`.
- Layout flow on `/detect`: upload/camera card → progress state → diagnosis result card (disease, confidence %, severity badge, symptoms, treatments, prevention) → matching remedy products → user's past scan history.

## Implementation
### Backend (`server/app/`)
- `disease_info.py` & `predict.py`:
  - Validates `Authorization: Bearer <idToken>`, MIME type (`image/jpeg`, `image/png`, `image/webp`), file size (`<= 8 MB`), and image integrity.
  - Runs ResNet18 inference, saves image to `server/uploads/scans/{uid}/{scanId}.jpg`, writes `scans/{scanId}` to Firestore (`confidence` in `0..1`), and returns the scan record.
  - `GET /scans/{scanId}/image`: owner-authenticated endpoint serving the saved scan JPEG.

### Frontend (`src/`)
- `src/services/scanService.ts`:
  - `analyzeLeafImage(file)`: posts `FormData` (`image`) to `POST /predict` via `apiPostForm`.
  - `listMyScans(uid)`: queries `scans` where `userId == uid` ordered by `createdAt` desc.
  - `fetchScanImageUrl(scanId)`: fetches owner-only blob via `apiGetBlob('/scans/{id}/image')` and returns an object URL (cleaned up by callers).
- `src/features/scans/ScanResultCard.tsx` & `ScanHistoryList.tsx`:
  - Renders diagnosis details, severity `Badge`, confidence bar/percentage, symptoms/treatments/prevention lists, and remedy product cards (strictly gated on `scan.confidence >= 0.60 && scan.diseaseId !== 'Healthy'`).
- `src/pages/detect/DetectPage.tsx` & `src/pages/account/AccountPage.tsx`:
  - Interactive upload/camera picker with preview, auth prompt for guests, scan execution, result + remedies view, and recent scan history on both `/detect` and `/account`.

## Verify when done
- [x] `npm run build` and `npm run lint` pass
- [x] `POST /predict` rejects unauthenticated (`401`), wrong MIME (`415`), corrupt (`422`), and oversized (`413`) uploads with `{ error: { code, message } }`
- [x] `POST /predict` runs real ResNet18 inference (`plant_disease_model.pth`), saves scan image locally + metadata to `scans/{scanId}`, and `/detect` + `/account` display diagnosis details and scan history
- [x] Matching `remedyFor` products appear with one-click Add to Cart when `confidence >= 0.60`, and are hidden when `confidence < 0.60` or `Healthy`
