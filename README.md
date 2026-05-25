# Next Java Monorepo

PNPM monorepo with:

- Frontend: Next.js, Shadcn UI, Better Auth client, TanStack Query, Zustand, Zod
- Backend: Spring Boot API, MyBatis, JWT auth, Flyway migrations
- Database: PostgreSQL via Docker Compose

## Structure

```text
apps/
  web/  Next.js app
  api/  Spring Boot API
```

## Local Setup

```bash
pnpm install
pnpm db:up
```

Run the frontend:

```bash
pnpm dev:web
```

Run the backend after installing JDK 21 and Maven:

```bash
pnpm dev:api
```

Frontend expects the API at `NEXT_PUBLIC_API_URL=http://localhost:8080`.
