# Unit 02: Firebase Auth, Routes, Admin Claim, and Security Rules

## Goal
Wire real Firebase Authentication (Email/Password + Google), role-based route protection (`ProtectedRoute`, `AdminRoute`), server-side admin custom claim assignment, and Firestore/Storage security rules enforcing all `architecture.md` invariants.

## Design
Follow `ui-context.md` and `code-standards.md`:
- All Firebase calls live strictly in `src/services/`.
- Components never call Firebase SDK directly.
- Admin role comes strictly from Firebase Auth custom claim `admin: true`, never from Firestore user documents.

## Implementation
### Firebase Client & Auth Service
- `src/services/firebase.ts`: initialize Firebase app, Auth, Firestore, Storage from `import.meta.env.VITE_FIREBASE_*` with graceful `isFirebaseConfigured` detection.
- `src/services/authService.ts`: Email/Password sign-up/sign-in, Google popup sign-in, sign-out, auth listener, force-refreshed ID token claim inspection (`admin === true`), and `users/{uid}` profile sync (`email`, `displayName`, `createdAt`).

### Auth State & Route Guards
- `src/features/auth/AuthContext.tsx`: React context and `useAuth()` hook.
- `src/routes/ProtectedRoute.tsx`: requires authenticated user; redirects to `/signin`.
- `src/routes/AdminRoute.tsx`: requires authenticated user with `admin: true` claim.

### Auth Pages & Navbar
- `src/pages/account/SignInPage.tsx`: Email/Password sign-in and create-account modes + Google sign-in button + friendly error messages.
- `src/pages/account/AccountPage.tsx`: profile summary, admin workspace shortcut (for admins), and sign-out action.
- `src/components/layout/Navbar.tsx`: reflects signed-in state and admin link when `isAdmin`.

### Security Rules & Admin Script
- `firestore.rules`:
  - `users/{uid}`: owner read/write (`email`, `displayName`, `createdAt` only); admin read-only list/get.
  - `users/{uid}/cart/{productId}`: owner read/write ONLY (admins cannot read user carts).
  - `products/{productId}`: public read; admin-only write with schema validation.
  - `orders/{orderId}`: owner or admin read; no client create/delete; admin update restricted to `status` only.
  - `scans/{scanId}`: owner read only; no client create/update/delete.
- `storage.rules`:
  - `products/{productId}/**`: public read; admin-only image write (`<= 5MB`).
  - `scans/{uid}/**`: owner read only; server-written via Admin SDK.
- `firebase.json`: declares `firestore.rules` and `storage.rules`.
- `server/set_admin.py` + `server/requirements.txt`: Firebase Admin SDK script to set or revoke `admin: true` custom claim.

## Verify when done
- [x] `npm run build` and `npm run lint` pass
- [x] Email/Password sign-up creates `users/{uid}` in Firestore (verified via Firebase Auth + Firestore REST; Google sign-in UI wired, popup flow requires interactive user login)
- [x] Non-admin users are blocked from `/admin` and denied admin Firestore writes
- [x] `server/set_admin.py` sets `admin: true` custom claim and grants `/admin` access
- [x] Admins can read `users/{uid}` list, cannot read `users/{uid}/cart/*`
