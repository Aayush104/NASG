# NASG

NASG's public website (`user/`), admin dashboard (`admin/`), and NestJS API (`backend/`) use PostgreSQL for published content and contact enquiries.

[Download the website handover and admin manual](docs/NASG-Website-Handover.pdf).

## Run locally

Use Node.js 24 LTS and PostgreSQL 14 or newer. Create a local PostgreSQL database for NASG. From the repository root:

```bash
cd backend
cp .env.example .env
# Set DATABASE_URL, JWT_KEY and INITIAL_ADMIN_PASSWORD in .env before continuing.
npm ci
npm run prisma:migrate
npm run build
node --env-file=.env app.js
```

Run `npm ci` and `npm run dev` in two additional terminals, one in `admin/` and one in `user/`. The public site runs at [localhost:5174](http://localhost:5174/), the [admin sign-in](http://localhost:5173/login/admin) at localhost:5173, and the [API documentation](http://localhost:3000/swagger) at localhost:3000. Both frontends proxy `/api` and `/uploads` locally. If the backend uses a different port, set `NASG_API_TARGET` when starting the frontends.

On a fresh database, sign in as `admin` using the `INITIAL_ADMIN_PASSWORD` you configured. An existing administrator keeps their current password.

## Edit the public site

1. Sign in as an Admin or Editor and open **Website content**.
2. Choose a page and section. Edit the fields, replace or remove images, add or reorder list entries, or add a content block with its own heading, copy, image and link.
3. Clear **Show this section on the public site** to hide a section. Select **Publish section** to apply changes. Edits become visible when visitors next load the page.
4. For public notices, open **Notices → Notice archive and entries**. Each notice has a unique URL slug. Enable **Show on homepage** on records you want there.
5. Open **Website enquiries** to read messages submitted through the contact form. Membership uses an editable download and email application link under **Members → Application instructions**.

The original site content is used until a section is published. Publishing replaces that section in PostgreSQL. Photos and documents uploaded from the editor use the API's configured upload directory.

## Deploy

Apply `npm run prisma:migrate` on the backend before deploying the updated public and admin frontends. Use persistent storage for `UPLOAD_DIRECTORY`. For separate frontend and API hosts, set `VITE_API_BASE_URL` to the full API base URL ending in `/api` when building both frontends and add both frontend origins to backend `CORS_ORIGINS`. Optionally set `VITE_PUBLIC_SITE_URL` for the admin editor's public-site link and previews of bundled images. Configure the frontend hosts to serve each app's `index.html` for its client-side routes.
