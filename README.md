# Bug Tracking System

A full-stack bug tracking system: React + TypeScript + Vite + Tailwind CSS frontend, Express + TypeScript + Prisma + PostgreSQL backend.

## Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide React.
- **Backend:** Node.js, Express, TypeScript, PostgreSQL, Prisma ORM, JWT authentication, Zod validation.
- **Testing:** Vitest everywhere — React Testing Library on the frontend, Supertest on the backend.

There are no user roles — every user has the same permissions. There is no file-attachment feature.

## Project layout

```
bug-tracking-system/
├── frontend/   React app (Vite)
├── backend/    Express API (Prisma + PostgreSQL)
├── docker-compose.yml   Local PostgreSQL
└── README.md
```

## Local setup

1. **Start PostgreSQL:**
   ```bash
   docker compose up -d
   ```

2. **Backend:**
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npx prisma migrate dev --name init
   npx prisma db seed
   npm run dev
   ```
   The API runs at `http://localhost:4000`, health check at `http://localhost:4000/api/health`.

3. **Frontend** (separate terminal):
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```
   The app runs at `http://localhost:5173`.

## Testing

```bash
cd backend && npm test    # Vitest unit/integration tests (Prisma mocked — no DB required)
cd frontend && npm test   # Vitest + React Testing Library component tests
```

