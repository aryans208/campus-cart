# Interview walkthrough: how Campus Cart works

## 30-second pitch
Campus Cart is an OLX for college students. It is a React single-page app talking to a stateless Express REST API, with MongoDB Atlas for data and Cloudinary for images. All three layers run on free tiers.

## Request life-cycle (follow one request end to end)
"Seller creates a listing":
1. **React form** validates, builds a `FormData` with fields and photos, and sends it with Axios (with upload progress).
2. An Axios **interceptor** adds `Authorization: Bearer <JWT>`.
3. **Express middleware chain:** helmet, CORS allow-list, rate limit, mongo-sanitize, hpp, then `protect` (verifies JWT, loads the user), `writeLimiter`, Multer (memory storage, type/size limits, magic-byte check), express-validator rules, `validate`.
4. **Controller** uploads images to Cloudinary, then saves the Product with `seller = req.user._id` (from the token, never the body). If the DB save fails, the uploaded images are deleted.
5. Errors anywhere go to one **central error handler** with a consistent JSON shape.

## Decisions you can defend
- **Layered backend (routes -> controllers -> models):** thin routers, testable logic.
- **JWT in the Authorization header:** simple across two domains (Cloudflare and Render). Trade-off: a token in localStorage is readable by injected JS, so we keep React's default escaping, never use `dangerouslySetInnerHTML`, expire tokens in 7 days, and re-check the user in the DB on every request. A httpOnly cookie is stronger against XSS but needs `SameSite=None; Secure` and CSRF protection for cross-site setups.
- **Authorization from the database record:** `product.seller.equals(req.user._id)`. Mass assignment is blocked with an explicit field whitelist.
- **bcryptjs (cost 12):** pure JavaScript, so no native build step on Render. Same algorithm and hash format as `bcrypt`.
- **Image pipeline:** memory storage plus Cloudinary, because Render's disk is ephemeral. Cloudinary transforms (`c_fill,w_600,q_auto,f_auto`) keep the free bandwidth low.
- **Search:** regex per word across title and description (AND). Works for partial words ("calc" finds "calculator") at campus scale. At larger scale: MongoDB Atlas Search.
- **Wishlist as one doc per user + `$addToSet`:** duplicates are impossible by construction.
- **Filters live in the URL:** shareable and bookmarkable, back button works, one source of truth.
- **Optimistic wishlist hearts** with rollback; a mutation counter prevents a slow initial fetch from overwriting a newer click (a real race found by the UI tests).
- **Contact privacy:** public endpoints never return email or phone. `/contact` needs login, blocks self-contact and sold items.

## Frontend map
`context/` (Auth, Wishlist, Toast) -> `api/` (Axios + services) -> `hooks/` (`useAsync` ignores stale responses) -> `components/` (ui, layout, product, dashboard) -> `pages/`.

## Things an interviewer may ask
- *How do you stop user A editing user B's listing?* Ownership check in the controller from DB + token; tested (403).
- *What if Cloudinary fails mid-upload?* Already uploaded files are deleted, user gets a clean 502.
- *How would you scale it?* Atlas Search, Redis rate limiting, signed direct-to-Cloudinary uploads, background jobs, a messaging service.
