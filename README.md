# NASG

Nepalese Association of Surgical Gastroenterology (NASG) — full-stack web platform.

## Structure
- `user/` — Public NASG website (React + TypeScript + Vite)
- `admin/` — Admin CMS dashboard (React + Vite)
- `backend/` — CMS API (NestJS + Prisma + PostgreSQL)

## Local Development

### 1. Backend (`backend/`)
```bash
cd backend
cp .env.example .env   # update DATABASE_URL, JWT_KEY, INITIAL_ADMIN_PASSWORD
npm install
npx prisma generate
npx prisma migrate deploy
npm run build
node --env-file=.env app.js
```
API & Swagger UI run at `http://localhost:3000/swagger`.

### 2. Admin Frontend (`admin/`)
```bash
cd admin
npm install
npm run dev
```
Runs at `http://localhost:5173/`.

### 3. User Frontend (`user/`)
```bash
cd user
npm install
npx vite --port 5174
```
Runs at `http://localhost:5174/`.

## Editing public pages

In the admin sidebar, open **Website Pages** and select a page. Editable sections include existing headings, copy, links, photos and repeatable items such as committee members, notice records and photo albums. Clear an existing field to remove it, hide a section, or use **Additional sections** to insert text and photos. Save a draft, then publish it with an administrator account. Visitors continue to see the previous publication until the new draft is published. Version history can restore an earlier version as a draft.

Apply the Prisma migrations before deploying the CMS API. The public website reads published content from `VITE_API_BASE_URL` (default `/api`). Set it at build time when the API is on a separate origin and allow the public site in the API's `CORS_ORIGINS`. Set the admin's `VITE_PUBLIC_SITE_URL` to enable links to the live public pages. Run frontend builds from a checkout that includes the backend's shared page catalog.

The legacy editorial, gallery, membership and upload endpoints require a staff token. Viewers can read editorial records and gallery albums. Admins and editors can maintain those records and access membership and upload operations. Public page data is available through `GET /api/website/public/:key`.
