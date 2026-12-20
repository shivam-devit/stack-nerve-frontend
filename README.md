# StackNerve frontend

Web interface for StackNerve, a multi-organization database management platform.

## Prerequisites
- Node.js 24 and npm 12
- The StackNerve backend (separate repository) running at `http://127.0.0.1:9999`

## Local development (PowerShell)
```powershell
npm install
npm run dev          # http://localhost:9000
```
The backend address is read from `STACKNERVE_API_URL` (server-only, default `http://127.0.0.1:9999`). To change it, put it in `.env.local`:
```
STACKNERVE_API_URL=http://127.0.0.1:9999
```

## Checks and build
```powershell
npm run lint
npx tsc --noEmit
npm run build
npm start            # serves the production build on port 9000
```

## API types
```powershell
npm run api:types    # regenerates src/lib/api/schema.d.ts from ../stack-nerve-backend/api/openapi.yaml
```

## Design
- Approved HTML prototypes: `design-preview/stacknerve-theme-preview.html` and `design-preview/phase-2-admin-auth-preview.html`. Open one with `Start-Process .\design-preview\phase-2-admin-auth-preview.html`.
- Tokens live in `src/app/globals.css` (light and dark). Use the token utilities (`bg-surface`, `text-ink-2`, `border-line`, `bg-brand`, `text-ok`…) rather than raw colours.

See `docs/frontend-architecture.md` for structure and conventions.
