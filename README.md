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
