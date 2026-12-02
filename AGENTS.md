# AGENTS.md

Instructions for AI coding agents working in this repository. These guidelines describe how the project currently works. If anything doesn't match the actual code, trust the code and point out the difference.

## 1. Project Overview

This is a full-stack bug tracking application. Users can register, log in, create and manage projects, add project members, report bugs, update bug status, severity and priority, assign bugs, add comments, view bug history and track statistics through the dashboard.

- The repository contains two separate npm packages: `frontend/` and `backend/`.
- Each package has its own `package.json` and `package-lock.json`.
- Run commands from the relevant package directory.
- All registered users have the same permissions. There are no user roles.
- Bugs do not support file attachments.

## 2. Technology Stack

### Frontend
- React 18.3
- TypeScript 5.6 with strict mode enabled.
- Vite 5.4.
- React Router 6.
- Axios 1.
- Recharts 2.
- Lucide React.
- Tailwind CSS 3.4.
- Vitest 2 and React Testing Library.

### Backend
- Node.js and Express 4.
- TypeScript 5.6 with strict mode enabled.
- PostgreSQL 16.
- Prisma 5.
- JWT authentication.
- Bcrypt for password hashing.
- Zod 3 for request validation.
- Vitest 5 and Supertest.

### Infrastructure
- Docker Compose runs PostgreSQL 16 locally.
- Environment variable examples are available in `backend/.env.example` and `frontend/.env.example`.

## 3. Project Structure

### Frontend

- `src/main.tsx` - Application entry point and provider setup.
- `src/App.tsx` - Application routes and protected routes.
- `src/components/` - Reusable UI components.
- `src/context/` - Authentication, theme and toast contexts.
- `src/hooks/` - Custom React hooks.
- `src/layouts/` - Shared application layouts.
- `src/pages/` - Page components.
- `src/services/` - API services and shared Axios configuration.
- `src/types/` - Shared TypeScript types.
- `src/utils/` - Helper functions and utilities.
- `src/test/` - Test setup and shared testing utilities.
- `src/index.css` - Light and dark theme design tokens.

### Backend

- `src/app.ts` - Express application setup.
- `src/server.ts` - Starts the server.
- `src/config/` - Environment and Prisma configuration.
- `src/routes/` - API routes.
- `src/controllers/` - Request handling and responses.
- `src/services/` - Business logic and database queries.
- `src/validators/` - Zod validation schemas.
- `src/middleware/` - Authentication, validation and error handling.
- `src/utils/` - Shared helpers and utilities.
- `prisma/schema.prisma` - Database schema.
- `prisma/migrations/` - Database migrations.
- `prisma/seed.ts` - Sample database data.

## 4. Architecture and Data Flow

The application follows this request flow:

`Page/Component → API Service → Axios → API Route → Middleware → Controller → Service → Prisma → PostgreSQL`

- Frontend API calls should go through the existing service wrappers.
- Backend controllers handle requests and responses.
- Business logic and database queries belong in the service layer.
- Prisma is used for database operations.
- Zod handles request validation.
- JWT is used for authentication.
- The frontend stores authentication tokens in localStorage.
- Shared frontend state is managed through React contexts.
- Server data is generally managed using page-level state.

### API Response Format

Successful responses use:

`{ success: true, data }`

Errors use:

`{ success: false, error: { message, details? } }`

Follow the existing response format when adding or modifying API functionality.

### Theming

- The application supports light and dark themes.
- Theme colors are defined using CSS variables in `src/index.css`.
- Tailwind uses semantic color tokens.
- Reuse the existing theme utilities and chart theme helpers.

## 5. Coding Conventions

### General

- Follow the existing TypeScript patterns.
- Keep TypeScript strict mode enabled.
- Avoid `any`, non-null assertions and `@ts-ignore`.
- Remove unused variables and imports.
- Follow the naming conventions already used in the project.

### Frontend

- Use function components.
- Keep page components inside `src/pages/`.
- Put reusable components inside `src/components/`.
- Use existing API service wrappers for HTTP requests.
- Do not create additional Axios instances or use `fetch`.
- Handle API errors using `getErrorMessage()` from `utils/errors.ts`.
- Display errors through the existing UI error handling or toast system.
- Use string-literal unions instead of TypeScript enums.
- Keep frontend types in sync with the backend schema and API responses.
- Use semantic Tailwind color classes instead of raw palette classes.
- Use icons from `lucide-react`.
- Follow the existing loading, success and error state patterns.

### Backend

- Keep controllers focused on request handling and responses.
- Put business logic and Prisma queries inside `services/`.
- Use the existing Prisma client singleton.
- Handle expected errors using `AppError`.
- Validate request data using Zod schemas.
- Apply validation through the existing middleware.
- Never expose `passwordHash` in API responses.
- Read environment configuration through `config/env.ts`.

## 6. Development Guidelines

Before making changes:

- Read the relevant files and understand how they work.
- Check how the existing functionality is connected to other parts of the application.
- Look at similar implementations before introducing a new pattern.
- Understand the impact of the change before editing.

While implementing:

- Keep changes small and focused.
- Avoid unnecessary refactoring.
- Reuse existing components, services and utilities.
- Don't introduce new patterns when an existing one already solves the problem.
- Implement larger features in smaller steps.
- Make sure each step builds and passes the relevant tests.

For database changes:

- Use Prisma migrations.
- Keep the schema, generated migration and frontend types consistent.
- Do not manually edit existing migration files.

## 7. Boundaries and Restrictions

- Do not introduce user roles or role-based access control unless explicitly requested.
- Do not add file attachments or upload functionality unless explicitly requested.
- Do not add dependencies without permission.
- Do not change API contracts without permission.
- Do not modify database schemas without understanding the impact.
- Do not make unrelated changes.
- Do not modify `.env` files or expose secrets.
- Do not remove existing test-environment configurations without a replacement.
- Preserve existing application behavior unless the task requires changing it.

## 8. Testing Guidelines

Both frontend and backend use Vitest.

### Backend Testing

- Tests are located alongside the code they cover.
- Mock Prisma instead of connecting to a real database.
- Use Supertest for API and route-level tests.
- Import `src/app.ts` for route tests.
- Do not import `src/server.ts` in tests.

### Frontend Testing

- Use React Testing Library.
- Mock the relevant API service modules.
- Use `src/test/renderWithProviders.tsx` to render components with the required providers.
- Follow the existing test setup and mocking patterns.
- Keep theme and dark-mode tests passing when making styling changes.

For new functionality:

- Test successful scenarios.
- Test error scenarios.
- Cover important edge cases.
- Add or update tests alongside the implementation.

## 9. Build and Validation

Run commands from the relevant package directory.

### Frontend

```bash
npm run dev
npm run build
npm run preview
npm test