# Joshua Developer Portfolio

Full-stack developer portfolio and resume management platform built as an `npm` workspaces monorepo.

## Tech Stack

- **Frontend (`apps/web`):** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Backend (`apps/api`):** NestJS, TypeScript, Prisma ORM, PostgreSQL (Neon)
- **Integrations:** Resend (contact notifications), GitHub API (repo sync), Cloudinary (optional production CV storage)

## Features

- **Public Portfolio:** Home, About & Skills, searchable/filterable Projects showcase + `/projects/[slug]` case studies, Experience/Education/Certifications, PDF CV preview & tracked download, Contact form with spam/rate protection, Light/Dark/System themes, and SEO metadata (`robots.txt`, `sitemap.xml`).
- **Admin Dashboard (`/admin`):** HTTP-only session auth (no public registration), Profile & Social Links, Skills & Categories, Projects + Screenshots, Experience/Education/Certifications, CV versioning, Contact Inbox, Privacy-conscious Analytics, and GitHub Sync.

## Project Structure

```text
.
├── apps/
│   ├── api/          # NestJS backend API + Prisma schema & migrations
│   └── web/          # Next.js frontend application
├── DEPLOYMENT.md     # Production deployment, backups, and smoke test guide
├── .env.example      # Root environment variable reference
└── package.json      # Monorepo workspace scripts
```

## Getting Started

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

### 3. Database migrations & seed

```bash
npm run prisma:generate --workspace=apps/api
npm run prisma:migrate --workspace=apps/api
npm run prisma:seed --workspace=apps/api
```

### 4. Bootstrap an admin account (optional / production)

```bash
ADMIN_EMAIL="admin@example.com" ADMIN_PASSWORD="YourStrongPassword123!" npm run admin:bootstrap --workspace=apps/api
```

### 5. Run locally

```bash
npm run dev:api   # Backend on http://localhost:4000 (/health)
npm run dev:web   # Frontend on http://localhost:3000
```

## Quality Assurance & Scripts

- `npm run typecheck` — Run Next.js typegen and TypeScript checks across all workspaces
- `npm test --workspace=apps/api` — Run backend unit tests
- `npm run test:e2e --workspace=apps/api` — Run backend HTTP E2E tests
- `npm run build` — Build both `apps/api` and `apps/web` for production
- `npm run lint` — Run ESLint across workspaces

## Production Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for environment variables, Docker setup (`apps/api/Dockerfile`), Cloudinary CV storage, database backups, monitoring, and the production smoke test checklist.
