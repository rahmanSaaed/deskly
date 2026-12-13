# Deskly

Helpdesk and CRM for an online fashion store: a customer chat that answers from store policies and real order data, hands hard cases to a person, and gives the support team a ticket inbox and customer profiles.

## Stack

- **Web:** React 19, Vite, TypeScript
- **API:** Express 5, TypeScript, Zod
- **Shared:** Zod schemas and types used by both
- **Tooling:** pnpm workspaces, ESLint, Prettier, Vitest, GitHub Actions

## Project structure

```
apps/
  web/        React app (storefront, chat widget, dashboard)
  api/        Express API
packages/
  shared/     Zod schemas and types shared by web and api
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

## Scripts

| Command          | What it does                           |
| ---------------- | -------------------------------------- |
| `pnpm dev`       | Runs web and API together, with reload |
| `pnpm lint`      | ESLint on the whole repo               |
| `pnpm typecheck` | TypeScript in every package            |
| `pnpm test`      | Vitest in every package                |
| `pnpm build`     | Production builds of web and API       |
| `pnpm format`    | Formats the code with Prettier         |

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
