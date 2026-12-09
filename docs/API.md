# Campus Cart API

Base URL: `http://localhost:5000/api` (local) or `https://<your-service>.onrender.com/api` (production).

**Auth:** protected endpoints need `Authorization: Bearer <JWT>`. The user is always taken from the verified token, never from the body or URL.

**Response shape**

```jsonc
// success
{ "success": true, "...": "payload" }
// failure (400, 401, 403, 404, 409, 429, 5xx)
{ "success": false, "message": "Human readable message", "errors": [{ "field": "price", "message": "..." }] }
```

**Pagination:** list endpoints accept `page` (default 1) and `limit` (default 12, max 24) and return
`pagination: { page, limit, total, pages, hasNext, hasPrev }`.

## System
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/health` | - | Liveness + database state (200 ok / 503 degraded). Used by Render. |
| GET | `/meta` | - | Allowed categories, conditions, report reasons. |

## Auth
| Method | Path | Auth | Body | Description |
|---|---|---|---|---|
| POST | `/auth/register` | - | `name, email, password, college, phone?` | Create account, returns `{ token, user }`. Rate limited. |
| POST | `/auth/login` | - | `email, password` | Returns `{ token, user }`. Rate limited. |
| GET | `/auth/me` | Yes | - | Current user. |
| PATCH | `/auth/me` | Yes | `name?, college?, phone?` | Update profile (empty `phone` removes it). |
| PATCH | `/auth/me/password` | Yes | `currentPassword, newPassword` | Returns a fresh token; older tokens stop working. |

Password rules: 8-72 chars, at least one letter and one number. Phone: 10-13 digits.

## Products
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/products` | - | Marketplace list (active only). Query: `q, category, condition (comma list), minPrice, maxPrice, college, featured=true, sort=newest\|price_asc\|price_desc, page, limit`. |
| GET | `/products/suggestions?q=` | - | Up to 6 title suggestions (min 2 chars). |
| GET | `/products/recommended` | Optional | Up to 8 items: based on wishlist categories when logged in, otherwise most viewed. |
| GET | `/products/by-ids?ids=a,b,c` | - | Up to 12 products in the requested order (recently viewed). |
| GET | `/products/mine` | Yes | My listings + `stats {total, active, sold, views}`. Query: `status, page, limit` (max 50). |
| POST | `/products` | Yes | `multipart/form-data`: `title, description, price, category, condition, college, location?`, `images` (1-6 files). |
| GET | `/products/:id` | Optional | Details. Increments views (not for the owner). Includes `isOwner`. Sold items are still viewable. |
| PATCH | `/products/:id` | Owner | multipart. Any of the fields above, `images` (new files), `removeImages` (URLs to delete, repeat the field). Must keep 1-6 images. |
| DELETE | `/products/:id` | Owner / admin | Deletes listing, Cloudinary images, wishlist entries, reports. |
| PATCH | `/products/:id/status` | Owner | `{ "status": "active" \| "sold" }` |
| PATCH | `/products/:id/feature` | Admin | `{ "isFeatured": true }` |
| GET | `/products/:id/related` | - | 4 similar items (same category, then same college). |
| GET | `/products/:id/contact` | Yes | Seller contact (`email`, `whatsappUrl`). 403 for your own listing, 409 if sold. |
| POST | `/products/:id/report` | Yes | `{ reason, details? }`. 403 for own listing, 409 if already reported. |

Images: JPG/PNG/WEBP only, max 5 MB each, validated by MIME type **and** file signature.

## Wishlist (all require auth)
| Method | Path | Description |
|---|---|---|
| GET | `/wishlist` | Saved products, newest first. |
| GET | `/wishlist/ids` | Just the ids (to render filled hearts). |
| POST | `/wishlist/:productId` | Save. Idempotent, duplicates are impossible. |
| DELETE | `/wishlist/:productId` | Remove. |

## Users (public)
| Method | Path | Description |
|---|---|---|
| GET | `/users/:id` | Seller profile: name, college, member since, `stats {active, sold}`. No email/phone. |
| GET | `/users/:id/products` | Listing history (`status=active\|sold` optional), paginated. |

## Reports (admin only)
| Method | Path | Description |
|---|---|---|
| GET | `/reports?status=pending\|reviewed\|dismissed` | Paginated reports with product and reporter. |
| PATCH | `/reports/:id` | `{ "status": "reviewed" \| "dismissed" \| "pending" }` |

## Status codes used
200 OK, 201 Created, 400 validation, 401 not logged in / bad token, 403 not allowed (ownership, role), 404 not found, 409 conflict (duplicate email/report, sold item), 413 body too large, 429 rate limited, 502 image provider failure, 503 uploads not configured / DB down.
