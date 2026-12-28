# Deskly

Helpdesk and CRM for an online fashion store: a customer chat that answers from store policies and real order data, hands hard cases to a person, and gives the support team a ticket inbox and customer profiles.

## Stack

- **Web:** React 19, Vite, TypeScript
- **API:** Express 5, TypeScript, Zod
- **Shared:** Zod schemas and types used by both
- **Database and auth:** Supabase (Postgres with pgvector)
- **Tooling:** pnpm workspaces, ESLint, Prettier, Vitest, GitHub Actions

## Project structure

```
apps/
  web/        React app (storefront, chat widget, dashboard)
  api/        Express API
packages/
  shared/     Zod schemas and types shared by web and api
supabase/
  migrations/ Database changes, applied in order
  seed.sql    Local sample data
```

## Getting started

Requirements: Node 22 and pnpm 10 (`corepack enable` installs the right pnpm).

```bash
pnpm install
pnpm dev
```

- Web: http://localhost:5173
- API: http://localhost:3000/api/v1/health

In development the web app calls `/api/...` and Vite forwards it to the API, so there is no CORS setup to do locally.

## Local database

Each developer runs their own Supabase on their machine, so nobody breaks anyone else's data. Requirements: Docker Desktop running.

```bash
pnpm db:start      # starts Postgres, Auth and Studio in Docker
pnpm db:status     # prints the local URL and keys
```

Copy `apps/api/.env.example` to `apps/api/.env` and `apps/web/.env.example` to `apps/web/.env`, then paste the values from `pnpm db:status`.

- Studio (database UI): http://localhost:54323
- Emails sent by Auth: http://localhost:54324

### Demo users

`pnpm db:reset` creates one user per role. The password for all three is `password123` (local only).

| Email                  | Role     |
| ---------------------- | -------- |
| `customer@deskly.test` | customer |
| `agent@deskly.test`    | agent    |
| `admin@deskly.test`    | admin    |

### Changing the database

Every change to tables goes in a migration, so everyone gets the same database:

```bash
pnpm db:migration add_products   # creates supabase/migrations/<time>_add_products.sql
pnpm db:reset                    # rebuilds the local database from all migrations and seed.sql
```

Commit the migration with the code that uses it.

### Database tests

Row level security rules are tested with pgTAP in `supabase/tests/database`. Run them with `pnpm db:test` while the local database is running. CI runs them too.

The full table design is in [docs/database.md](docs/database.md).

### Environments

| Environment | Database                       |
| ----------- | ------------------------------ |
| local       | Supabase in Docker, per person |
| dev         | Supabase project `deskly-dev`  |
| qa          | Supabase project `deskly-qa`   |
| production  | Supabase project, added later  |

Keys for the online projects live in the hosting settings, never in the repo.

## Scripts

| Command          | What it does                           |
| ---------------- | -------------------------------------- |
| `pnpm dev`       | Runs web and API together, with reload |
| `pnpm lint`      | ESLint on the whole repo               |
| `pnpm typecheck` | TypeScript in every package            |
| `pnpm test`      | Vitest in every package                |
| `pnpm build`     | Production builds of web and API       |
| `pnpm format`    | Formats the code with Prettier         |
| `pnpm db:start`  | Starts the local database              |
| `pnpm db:stop`   | Stops the local database               |
| `pnpm db:reset`  | Rebuilds it from migrations and seed   |
| `pnpm db:test`   | Runs the database tests                |

CI runs format check, lint, typecheck, tests and build on every pull request.

## Branches and releases

| Branch      | Environment | Gets code from              |
| ----------- | ----------- | --------------------------- |
| `feature/*` | PR preview  | your work                   |
| `develop`   | dev         | feature PRs                 |
| `qa`        | staging     | a release PR from `develop` |
| `main`      | production  | a release PR from `qa`      |

- Every change goes through a pull request; `develop`, `qa` and `main` are protected.
- A pull request can only be merged when CI passes.
- Name branches by type and issue: `feature/7-storefront`, `fix/23-cart-total`, `chore/1-monorepo-setup`.
