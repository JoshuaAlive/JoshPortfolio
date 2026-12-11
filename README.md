# Joshua Developer Portfolio

Full-stack developer portfolio and resume management platform built as an `npm` workspaces monorepo.

## Tech Stack

- **Frontend (`apps/web`):** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Backend (`apps/api`):** NestJS, TypeScript
- **Tooling:** npm workspaces, ESLint, Prettier

## Project Structure

```text
.
├── apps/
│   ├── api/          # NestJS backend API
│   └── web/          # Next.js frontend application
├── .env.example      # Root environment variable reference
├── .prettierrc       # Shared Prettier formatting rules
└── package.json      # Monorepo workspace scripts
```

## Getting Started

### Prerequisites

- Node.js `>= 20.0.0`
- npm `>= 10.0.0`

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy the example environment files (never commit `.env` or `.env.local` files):

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

### 3. Run locally

Start the backend API (`http://localhost:4000`):

```bash
npm run dev:api
```

Start the frontend app (`http://localhost:3000`):

```bash
npm run dev:web
```

Verify the backend health endpoint:

```text
GET http://localhost:4000/health
```

## Workspace Scripts

- `npm run dev:web` — Start Next.js dev server
- `npm run dev:api` — Start NestJS dev server in watch mode
- `npm run build` — Build all workspaces
- `npm run lint` — Run ESLint across all workspaces
- `npm run typecheck` — Run TypeScript type checking across all workspaces
- `npm run format` — Format code with Prettier
- `npm run format:check` — Check formatting with Prettier

## Git Workflow

- `main` — Production-ready code
- `develop` — Integrated development branch
- `feature/iteration-XX-short-name` — Feature branch per iteration
