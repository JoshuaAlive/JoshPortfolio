# Production Deployment & Launch Guide

## 1. Architecture Overview

- **Frontend (`apps/web`):** Next.js App Router — deploy on **Vercel** (recommended) or any Node.js host.
- **Backend (`apps/api`):** NestJS API — deploy on **Render**, **Railway**, or **Fly.io** (using `apps/api/Dockerfile` or Node build).
- **Database:** **Neon PostgreSQL** (already provisioned) with automated Neon branching/backups enabled.
- **File Storage (CVs):** **Cloudinary** (set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` on the backend so uploads persist across container restarts).
- **Email Alerts:** **Resend** (`RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_NOTIFICATION_TO`).

---

## 2. Production Environment Variables

### Backend (`apps/api`)
Set these in your backend host (never commit `.env` files):

```env
NODE_ENV=production
PORT=4000
CORS_ORIGIN=https://your-portfolio-domain.com
APP_URL=https://your-portfolio-domain.com
API_PUBLIC_URL=https://api.your-portfolio-domain.com
DATABASE_URL=postgresql://...

SESSION_COOKIE_NAME=josh_admin_session
SESSION_TTL_HOURS=24
PASSWORD_RESET_TTL_MINUTES=30

RESEND_API_KEY=re_...
CONTACT_FROM_EMAIL="Joshua Portfolio <noreply@your-portfolio-domain.com>"
CONTACT_NOTIFICATION_TO=your-email@example.com

GITHUB_USERNAME=JoshuaAlive
GITHUB_TOKEN=ghp_...

CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

### Frontend (`apps/web`)
Set these in Vercel / frontend host:

```env
NEXT_PUBLIC_API_URL=https://api.your-portfolio-domain.com
API_URL=https://api.your-portfolio-domain.com
NEXT_PUBLIC_SITE_URL=https://your-portfolio-domain.com
```

---

## 3. Database Migration & Secure Admin Bootstrap

Run production migrations from your CI/deploy step or local terminal pointing to the production `DATABASE_URL`:

```bash
npx prisma migrate deploy --schema=apps/api/prisma/schema.prisma
```

Create or update your production admin account securely (no public signup exists):

```bash
ADMIN_EMAIL="you@example.com" ADMIN_PASSWORD="YourVeryStrongPassword123!" ADMIN_NAME="Joshua Omotosho" npm run admin:bootstrap --workspace=apps/api
```

---

## 4. Backups, Monitoring & Alerts

1. **Database Backups:** Enable Neon's point-in-time recovery / daily snapshot retention in the Neon Console.
2. **Uptime & Health Monitoring:** Point an uptime monitor (e.g., Better Stack, UptimeRobot, or Render Health Checks) at `GET https://api.your-portfolio-domain.com/health` and verify it returns `200 OK` with `"database": "up"`.
3. **Error Alerts:** Enable host log/error notifications (Render/Vercel alerts or Sentry).

---

## 5. Production Smoke Test Checklist

- [ ] `https://api.your-portfolio-domain.com/health` returns `{ "status": "ok", "database": "up" }` over HTTPS
- [ ] `https://your-portfolio-domain.com` loads with Light/Dark/System theme toggle working
- [ ] `/about`, `/projects`, `/projects/[slug]`, `/experience`, `/cv`, and `/contact` all load cleanly
- [ ] Draft/archived projects return `404` on `/projects/[slug]`
- [ ] Unauthenticated `GET /auth/me` and `GET /admin/projects` return `401`
- [ ] Admin sign-in at `/admin/login` sets an `HttpOnly`, `Secure` cookie
- [ ] Uploading & activating a CV in `/admin/resumes` renders and downloads on `/cv`
- [ ] Submitting `/contact` stores the message in `/admin/messages` and sends the Resend email alert
