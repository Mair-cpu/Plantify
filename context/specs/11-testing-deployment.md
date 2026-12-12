# Unit 11: Testing, Documentation, and Deployment Readiness

## Goal
Verify all architecture invariants, code standards, and production bundle behavior end-to-end across the compiled SPA (`dist/`) and FastAPI backend, configure Firebase Hosting for SPA routing, and write complete setup and deployment documentation in `README.md`.

## Design & Implementation
- `firebase.json`:
  - Adds `"hosting"` configuration serving `"public": "dist"`, SPA rewrite (`"**"` → `"/index.html"`), `cleanUrls: true`, `trailingSlash: false`, and immutable cache headers for hashed `/assets/**` files.
- `README.md`:
  - Complete developer and deployment guide covering architecture, security invariants, `.env` configuration, frontend & local FastAPI startup, admin custom-claim management (`server/set_admin.py`), Firestore rules/indexes deployment, and Firebase Hosting preview/production deployment commands.
- End-to-End Verification & Audit:
  - Static invariant audit across `src/`, `server/`, and `dist/` (no `TODO` placeholders, no hardcoded hex colors in UI/pages/features, no `any` or `React.FC`, no direct Firebase/fetch calls outside `src/services/`, no leaked secrets, and strict 3D bundle isolation).
  - Production build verification (`npm run build`, `npm run lint`, `py_compile`, FastAPI `/health`, and live Chrome verification against `vite preview` serving `dist/`).
  - Live `firebase deploy --only hosting` is gated on explicit user deployment approval.

## Verify when done
- [x] `npm run build`, `npm run lint`, and Python `py_compile` pass with zero errors
- [x] Codebase audit confirms all 6 `architecture.md` invariants and `code-standards.md` rules hold
- [x] Production `dist/` bundle served via `vite preview` loads `/`, `/store`, `/detect`, and `/signin` cleanly in Chrome with zero console errors and zero 3D scripts downloaded on `/store`
- [x] `firebase.json` Hosting SPA config and `README.md` are complete and ready for deployment approval
