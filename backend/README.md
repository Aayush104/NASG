# CRM Website CMS API

Production-oriented Node.js replacement for the former ASP.NET backend. It uses NestJS, TypeScript, Prisma and PostgreSQL while preserving the existing database, API paths, response contracts, users, password hashes and uploaded media.

## Requirements

- Node.js 22.22.3 or newer (Node.js 24 LTS recommended)
- PostgreSQL 14 or newer

## Local setup

```powershell
Copy-Item .env.example .env
npm ci
npm run prisma:generate
npm run prisma:migrate
npm run build
npm run start:prod
```

The API listens on `http://localhost:3000`, Swagger is at `http://localhost:3000/swagger`, and health checks are at `http://localhost:3000/api/health`.

For a new database, `npm run prisma:migrate` installs the baseline schema and the application seeds the Admin, Editor and Viewer roles, the two membership types, and the initial administrator. For the already-migrated CRM database, the baseline is recorded in `_prisma_migrations` and existing records are retained.

## Verification

```powershell
npm run build
npm test
$env:SMOKE_PASSWORD='your-admin-password'
npm run test:smoke
Remove-Item Env:SMOKE_PASSWORD
```

The smoke test exercises authentication, authorization, validation, uploads, CRUD, editorial status transitions, membership workflows, dashboard, activity and Swagger. It removes the records and file that it creates.

## Environment variables

Copy `.env.example` and supply production values. `JWT_KEY` must be a random secret of at least 32 characters. `DATABASE_URL` must use the PostgreSQL user/database created for this application. `CORS_ORIGINS` is a comma-separated allow-list; do not use `*` with credentialed requests. The upload directory must be persisted across deployments.

## cPanel deployment

1. Confirm the hosting plan provides **Setup Node.js App** with Node.js 22+ and a PostgreSQL database. Shared hosting without Node.js application support cannot run this API.
2. Create a PostgreSQL database and user in cPanel and grant that user all privileges on the database.
3. Upload this backend without `node_modules`, `dist`, `.env`, logs, or local uploads. Set the application root to this folder and the startup file to `app.js`.
4. In cPanel's Node application environment, set `NODE_ENV=production`, `DATABASE_URL`, `JWT_KEY`, `JWT_ISSUER`, `JWT_AUDIENCE`, `JWT_EXPIRY_MINUTES`, `CORS_ORIGINS`, and `UPLOAD_DIRECTORY`.
5. From the application terminal run `npm ci`, `npm run prisma:generate`, `npm run prisma:migrate`, and `npm run build`, then restart the Node application.
6. Build the React application with `VITE_API_BASE_URL=https://api.your-domain.example/api` when the API uses a separate subdomain, then upload `Frontend/dist` to the site's document root. If cPanel proxies `/api` and `/uploads` to this Node app on the same domain, leave `VITE_API_BASE_URL` blank.
7. Make `storage/uploads` persistent and writable by the application. Copy the existing upload files there during deployment.

Do not expose PostgreSQL publicly. Only the Node application should connect to it using the private/local database host supplied by cPanel.
