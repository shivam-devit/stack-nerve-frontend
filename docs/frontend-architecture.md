# StackNerve frontend architecture

## Stack
Next.js 16 (App Router, Cache Components), React 19, strict TypeScript, Tailwind CSS 4, shadcn/ui (Radix) primitives, Lucide icons. No state-management library.

## Layout
```
src/
  app/
    (auth)/            login + onboarding flow, session-ended, access-denied (public)
    (app)/             signed-in area; layout checks the session on the server
      platform/        Platform Super Admin (RoleGate)
      organization/    Organization Admin (RoleGate)
      workspace/       Developer (RoleGate)
      account/         every role
  components/ui/       shadcn primitives restyled with StackNerve tokens
  components/app/      shell, page frame, states, dialogs, pager
  features/            auth, organizations, members, access (grants, IP), audit
  lib/api/             generated contract types, server/client fetch, RFC 9457 errors, labels
  lib/                 session, formatting, validation, search params
```

## Backend contract
- `src/lib/api/schema.d.ts` is generated from `../stack-nerve-backend/api/openapi.yaml` with `npm run api:types`. Never edit it by hand; no endpoint, field or error code exists in the frontend unless the contract defines it.
- Server Components read data with `serverGet`, forwarding only the session cookies and `X-Forwarded-For` to `STACKNERVE_API_URL` (server-only).
- Browser mutations go to same-origin `/api/v1/*`, which `next.config.ts` rewrites to the backend. The HttpOnly `sn_session` cookie stays first-party; the readable `sn_csrf` cookie is sent back as `X-CSRF-Token`. Sensitive creations send an `Idempotency-Key`.
- Nothing authentication-related is stored in localStorage or sessionStorage. One-time secrets (temporary passwords, TOTP secret, recovery codes) live only in component state.

## Authorization
The `(app)` layout validates the session on the server for every request. Role layouts and permission checks only shape the UI; the backend authorizes every call.

## Rendering
Server Components by default. Client Components only for forms, dialogs, menus, the session clock and the audit drawer. Lists use cursor pagination (`next_cursor`) and render at most one page.
