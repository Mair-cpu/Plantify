# Code Standards

## General
- Small single-purpose modules; fix root causes
- No `// TODO` placeholders in finished units

## TypeScript
- `strict: true`, no `any`; types in `src/types/`
- Validate external data at boundaries

## React
- Function components with typed props; no `React.FC`
- Clean up listeners, animations and Three.js objects in effects
- Lazy-load route pages

## Firebase
- Modular imports only
- Handle errors and show friendly messages

## Styling
- Tailwind with tokens from `ui-context.md`

## API (FastAPI)
- Pydantic validation; verify ID token on every protected route
- Limit image type and size
- Load the model once at startup
- Consistent errors: `{ "error": { "code", "message" } }`

## Data
- Images in Storage, metadata in Firestore
- Config in `.env`; commit only `.env.example`

## Naming
- Components `PascalCase.tsx`; hooks and services `camelCase.ts`
- Python `snake_case.py`
