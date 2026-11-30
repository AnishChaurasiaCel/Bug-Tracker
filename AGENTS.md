# AGENTS.md

Instructions for AI coding agents working in this repository.

## 1. Stack

This is a two-package monorepo: a React frontend and an Express backend, talking over a JSON REST API.

**Frontend** (`frontend/`)
- **React** 18.3, **TypeScript** 5.6 (`strict: true`), **Vite** 5.4 via `@vitejs/plugin-react`.
- **Tailwind CSS** for styling, **React Router** (`react-router-dom`) for client-side routing, **Axios** for HTTP, **Recharts** for dashboard charts, **Lucide React** for icons.
- No other state-management library — use React's built-in `useState`/`useContext`.

**Backend** (`backend/`)
- **Node.js**, **Express**, **TypeScript** (`strict: true`).
- **PostgreSQL** via **Prisma ORM** (`backend/prisma/schema.prisma` is the single source of truth for the data model — use migrations, never hand-edit the database).
- **JWT** for authentication. **Zod** for request validation.
- `bcrypt` for password hashing.

**Local infra**
- `docker-compose.yml` at the repo root runs PostgreSQL for local development.

Project layout:
```
frontend/
  src/
    components/   Reusable, route-agnostic UI components
    pages/        One component per route
    layouts/       Page chrome (e.g. AppLayout: sidebar + topbar)
    services/      Axios instance and API call wrappers
    hooks/         Custom React hooks
    types/         Shared TS interfaces/enums mirroring the Prisma models
    utils/
backend/
  src/
    controllers/   Request/response handling only — no business logic
    services/      Business logic, Prisma queries
    routes/        Express route definitions
    middleware/    Auth, error handling, etc.
    validators/    Zod schemas
    config/        Env loading, Prisma client singleton
    utils/
  prisma/
    schema.prisma
    seed.ts
```

## 2. Important product decisions (deviations from a typical bug tracker)

- **No user roles.** Every registered user has identical permissions. Do not add a `role` field to the `User` model or any role-based authorization middleware unless the user explicitly asks for it.
- **No file attachments.** Bugs do not support file/attachment uploads. Do not add an `Attachment` model or upload endpoints/UI unless the user explicitly asks for it.

## 3. Conventions

**React component conventions**
- Function components only, default-exported.
- One page component per route under `src/pages/`; shared chrome (sidebar/topbar) lives in `src/layouts/`.
- Derive what to render from a single `status` state variable (`'idle' | 'loading' | 'success' | 'error'`) rather than multiple overlapping booleans for any async flow, consistent with the original single-page app this project replaced.

**TypeScript guidelines**
- `strict` mode is on in both `frontend/` and `backend/` — do not add `any`, non-null assertions, or `@ts-ignore` to work around type errors.
- Keep the shared types in `frontend/src/types/index.ts` in sync with `backend/prisma/schema.prisma` — they describe the same entities.
- Use string-literal unions (e.g. `type BugStatus = 'OPEN' | 'IN_PROGRESS' | ...`) for finite state, not enums, on the frontend. Prisma `enum`s are fine in `schema.prisma` since Prisma generates the matching TS union for you.

**Backend conventions**
- Controllers only parse the request, call a service, and shape the response — all business logic and Prisma queries live in `services/`.
- Validate all request input with Zod in `validators/` before it reaches a service.
- Access the database only through the Prisma client singleton in `src/config/prisma.ts`.
- Return a consistent response shape and correct HTTP status codes; centralize error handling in middleware rather than try/catch-and-format in every controller.

**Error handling practices (frontend)**
- Async calls are wrapped in `try/catch`; failures are normalized to a string via `err instanceof Error ? err.message : 'Something went wrong.'` before being stored in state.
- Errors are surfaced in the UI (e.g. `role="alert"`), not swallowed or only logged to the console.

## 4. Boundaries

- Do not introduce dependencies beyond what's listed in Section 1 without explicit permission.
- Do not add roles/RBAC or file attachments — see Section 2.
- Do not modify unrelated files. Changes should be scoped to the file(s) relevant to the task.
- Do not change API contracts (request/response shapes, Prisma model fields) without permission.
- Do not hand-edit the database — use `prisma migrate`.
- Do not generate the whole application in one step — follow the phased roadmap in [README.md](README.md); confirm a phase works before starting the next.

## 5. Tests

Both packages have a Vitest suite. Do not invent test commands beyond what's below.

**Commands that actually exist:**
```bash
# frontend/
npm install
npm run dev      # Vite dev server, http://localhost:5173
npm run build     # tsc -b && vite build
npm test          # Vitest + React Testing Library (jsdom)

# backend/
npm install
npm run dev              # tsx watch src/server.ts, http://localhost:4000
npm run build             # tsc -b
npm test                  # Vitest + Supertest (Prisma client is mocked — no live DB needed)
npx prisma migrate dev    # apply schema changes (requires postgres running via docker compose)
npx prisma db seed        # seed sample data
```

**Testing conventions:**
- Backend tests mock `../config/prisma` (and `bcrypt`/`jsonwebtoken` where relevant) with `vi.mock` rather than hitting a real database — keep new service/route tests consistent with that pattern (see `src/services/*.test.ts`, `src/app.test.ts`).
- `backend/src/app.ts` exports the Express app with no side effects; `src/server.ts` is the only place that calls `app.listen`. Import `app.ts` (never `server.ts`) in tests, so Supertest doesn't bind a real port.
- Frontend component tests mock the relevant `services/*Api.ts` module and render through `src/test/renderWithProviders.tsx` (wraps `MemoryRouter` + `ToastProvider` + `AuthProvider`).
- `frontend/src/test/setup.ts` patches `localStorage` and polyfills `ResizeObserver` for jsdom, and calls RTL's `cleanup()` after each test (there's no `test.globals = true`, so this isn't automatic) — don't remove these without a replacement.
- Run `npm run build` in whichever package(s) you touched — it must pass with no errors (test files are included in the `tsc` type-check).
- For backend changes touching the schema, also run `npx prisma validate` and `npx prisma migrate dev`.
- For UI-affecting changes, also run `npm run dev` in `frontend/` and manually verify the affected flow in a browser.

## 6. AI Agent Collaboration

This project uses specialized Claude Code subagents.

### Bug Fix Agent
- Responsible for investigating and fixing reported bugs.
- Must identify the root cause before implementation.
- Must preserve existing API contracts.
- Must keep changes minimal.

### Testing Agent
- Responsible for identifying testing scenarios.
- Must validate success, failure and edge cases.
- Must report actual test execution results.
- Must not modify application code unless explicitly requested.

### Collaboration Rules
- All agents must follow this AGENTS.md.
- Agents must respect project boundaries, including the "no roles / no attachments" decisions in Section 2.
- Agents must not introduce dependencies without permission.
- Agents must not modify unrelated files.
