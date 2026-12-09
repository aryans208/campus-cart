# Campus Cart - An OLX for College Students

A college-exclusive marketplace where students buy and sell second-hand textbooks, calculators, laptops, cycles and hostel essentials.

**Stack:** React 19 + Vite + Tailwind CSS v4 (Bricolage Grotesque + Figtree, self-hosted via Fontsource) + React Router + Axios + Context API + Lucide icons | Node 20+ / Express 4 + JWT + bcrypt + Multer | MongoDB + Mongoose | Cloudinary.
**Free hosting:** Cloudflare Pages (frontend), Render Free (API), MongoDB Atlas M0 (database), Cloudinary Free (images).

## Features
- Authentication-first: the login / sign-up screen is the first thing anyone sees; every marketplace page requires an account, and a shared product link returns you to that product after logging in
- Register / login / logout with JWT, bcrypt-hashed passwords, profile editing, password change
- Create, edit, delete and mark-as-sold listings with multiple Cloudinary photos (previews, progress, validation, removal while editing)
- Marketplace with backend search, category / condition / price filters, sorting, pagination, search suggestions
- Product page with gallery, seller card, similar items, sold/unavailable handling, view counter
- Wishlist (persisted, no duplicates), dashboard (real stats, listing management, wishlist, profile settings)
- Contact seller (WhatsApp deep link + email, login required, never exposes private data publicly)
- Featured listings, recommendations, recently viewed, seller profiles with listing history, report listing (+ admin API)
- Toasts, skeleton loaders, empty/error states, confirmation dialogs, error boundary, responsive navigation

## Project structure
```
campus-cart/
  server/  src/{config,models,controllers,routes,middleware,validators,utils,seed}  tests/
  client/  src/{api,context,hooks,components,pages,routes,utils}  tests/
  docs/    API.md  SCHEMA.md  WALKTHROUGH.md
  render.yaml
```

## Run locally
Requirements: Node.js 20+ and a MongoDB (local install or a free Atlas cluster). Cloudinary credentials are needed only for photo uploads.

```bash
git clone <your-repo-url> campus-cart && cd campus-cart
npm run install:all

cp server/.env.example server/.env      # then edit values (see table below)
cp client/.env.example client/.env

npm run seed --prefix server            # optional, EMPTY database only: demo users and 24 listings
# On a database that already has data, seeding refuses to run. To wipe it and reseed: npm run seed --prefix server -- --wipe
npm run dev                             # API :5000 + client :5173
```
Open http://localhost:5173. Seed logins (password `Demo@1234`): `aarav@campuscart.dev`, `riya@campuscart.dev`, `kabir@campuscart.dev`, `ananya@campuscart.dev`, admin: `admin@campuscart.dev`.
Demo listings use matching product photos from Unsplash (direct image URLs, see `server/src/seed/demoImages.js`), so the demo looks real without Cloudinary. If a photo fails to load, the card shows a category placeholder instead of a broken image.

### Updating demo photos on an existing database (no data is deleted)
Databases seeded by older versions show random picsum.photos images. Replace them without reseeding:
```bash
npm run demo-images --prefix server              # dry run: lists what would change
npm run demo-images --prefix server -- --apply   # updates only the 24 demo listings
```
It only touches listings whose title is a demo title, whose seller is a `@campuscart.dev` demo account, and whose photos are all old picsum images. Real users, real listings and Cloudinary uploads are never changed.

## Environment variables
**server/.env**
| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | prod | `production` on Render |
| `PORT` | no | Default 5000 (Render sets it) |
| `CLIENT_URL` | yes | Allowed frontend origin(s), comma separated, e.g. `https://campus-cart.aryanprakashshinde2.workers.dev,http://localhost:5173` |
| `MONGODB_URI` | yes | MongoDB / Atlas connection string |
| `JWT_SECRET` | yes | 32+ random chars (server refuses to boot in production otherwise) |
| `JWT_EXPIRES_IN` | no | Default `7d` |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | for uploads | From the Cloudinary dashboard |

**client/.env**
| Variable | Description |
|---|---|
| `VITE_API_URL` | API base URL including `/api`, e.g. `https://campus-cart-api.onrender.com/api`. Baked in at build time. |

Never commit `.env`. It is in `.gitignore`.

## Tests
```bash
npm test --prefix server   # 27 API integration tests (real MongoDB, Cloudinary mocked)
npm test --prefix client   # 19 UI tests: real React app in jsdom against the real API
```
Both need a running MongoDB at `127.0.0.1:27017` (override with `TEST_MONGODB_URI` / `UI_TEST_MONGODB_URI`). They use separate throw-away databases.

## Deployment (all free, no credit card)

### 1. MongoDB Atlas (M0)
1. Create a free **M0** cluster at mongodb.com/atlas.
2. *Database Access* -> add a user with a strong password.
3. *Network Access* -> add `0.0.0.0/0` (Render's free tier has no fixed IP; the database is still protected by the user/password).
4. *Connect* -> *Drivers* -> copy the `mongodb+srv://...` string. Insert the password and a database name: `...mongodb.net/campus-cart?retryWrites=true&w=majority`.

### 2. Cloudinary (Free)
Sign up, open the dashboard and copy **Cloud name**, **API key**, **API secret**.

### 3. GitHub
```bash
git init && git add . && git commit -m "Campus Cart"
git branch -M main && git remote add origin https://github.com/<you>/campus-cart.git && git push -u origin main
```
(Create an empty **public** repo first.)

### 4. Render (backend)
1. render.com -> *New* -> *Web Service* -> connect the repo. (Or *Blueprint* using `render.yaml`.)
2. Settings: **Root directory** `server`, **Build** `npm install`, **Start** `npm start`, **Instance type** Free, **Health check path** `/api/health`.
3. Environment: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET` (generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`), `CLOUDINARY_*`, and `CLIENT_URL` (set a placeholder now, fix in step 6).
4. Deploy, then open `https://<service>.onrender.com/api/health`. Expect `{"status":"ok","database":"connected"}`.

### 5. Cloudflare Pages (frontend)
1. Cloudflare dashboard -> *Workers & Pages* -> *Create* -> *Pages* -> connect the repo.
2. **Root directory** `client`, **Build command** `npm run build`, **Output directory** `dist`.
3. Environment variables: `VITE_API_URL=https://<service>.onrender.com/api` and `NODE_VERSION=22`.
4. Deploy. `client/public/_redirects` makes deep links (e.g. `/products/123`) work on refresh.

### 6. Connect them (CORS)
Set Render's `CLIENT_URL` to `https://campus-cart.aryanprakashshinde2.workers.dev,http://localhost:5173` (no trailing slash) and redeploy the API.

### 7. Seed demo data (optional)
Run once from your machine against an empty Atlas database: `MONGODB_URI="<atlas uri>" NODE_ENV=development npm run seed --prefix server`. On a database that has data it refuses to run; `-- --wipe` deletes **all** users, listings, wishlists and reports first. To only refresh demo photos, use `npm run demo-images --prefix server -- --apply` instead.

### Free-tier notes
- Render Free spins down after ~15 min idle; the first request then takes ~30-60 s. The UI shows a friendly retry message. A free uptime monitor (e.g. UptimeRobot) hitting `/api/health` every 10 minutes keeps it warm.
- Cloudinary Free has monthly storage/bandwidth limits; images are resized and compressed on upload and delivery to stay well inside them.

## Security summary
bcrypt (cost 12), JWT with expiry and server-side user re-check, token invalidation after password change, login/register rate limiting plus a general API limiter, Helmet headers, CORS allow-list, NoSQL-injection sanitizing, HTTP parameter pollution protection, express-validator on every input, regex-escaped search, field whitelisting (no mass assignment), ownership checks from the database, upload type + size + magic-byte validation, memory-only uploads (no disk), generic login errors, safe production error messages, no secrets in code.

## Known limitations
See the end of the project report; main ones: no real-time chat (by design), no email verification / password reset, admin features are API-only (no admin UI), Render cold starts.

More detail: [docs/API.md](docs/API.md), [docs/SCHEMA.md](docs/SCHEMA.md), [docs/WALKTHROUGH.md](docs/WALKTHROUGH.md).
