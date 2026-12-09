# Database schema (MongoDB + Mongoose)

```
User 1 ──────< Product >────── * Wishlist.products
 │  │            ▲
 │  └── 1:1 ── Wishlist
 └────────< Report >──────────┘
```

## User
| Field | Type | Notes |
|---|---|---|
| name | String | required, 2-60 |
| email | String | required, **unique**, lowercase, regex-validated |
| password | String | bcrypt hash (cost 12), `select: false`, never serialized |
| college | String | required |
| phone | String | optional, 10-13 digits |
| role | `user` \| `admin` | default `user`; cannot be set via the API |
| isActive | Boolean | soft-disable accounts |
| passwordChangedAt | Date | tokens issued before this are rejected |
| createdAt / updatedAt | Date | timestamps |

## Product
| Field | Type | Notes |
|---|---|---|
| seller | ObjectId -> User | required, indexed. Seller details are **populated**, not copied |
| title, description | String | 3-100 / 10-2000 chars |
| price | Number | 0 - 10,000,000 (INR) |
| category | enum | Textbooks, Calculators, Laptops & Computers, Electronics, Cycles, Hostel Essentials, Furniture, Stationery, Other |
| condition | enum | New, Like New, Good, Used |
| images | [{ url, publicId }] | 1-6 Cloudinary images; `publicId` lets us delete them |
| college, location | String | location optional |
| status | `active` \| `sold` | availability |
| isFeatured | Boolean | admin controlled |
| views | Number | incremented on each non-owner view |
| soldAt | Date | set when marked sold |

Indexes (each backs a real query): `{status, createdAt:-1}` (default browse), `{status, category, createdAt:-1}` (category filter),
`{status, price:1}` (price sort/range), `{seller, status, createdAt:-1}` (dashboard, seller profile), `{isFeatured, status, createdAt:-1}` (home).

## Wishlist
One document per user: `{ user (unique), products: [ObjectId -> Product] }`. Saving uses `$addToSet`, so duplicates cannot occur even with concurrent requests.

## Report
`{ product, reporter, reason (enum), details, status: pending|reviewed|dismissed }` with a **unique** index on `(product, reporter)`: one report per user per listing.

## Referential cleanup
Deleting a product also removes it from every wishlist, deletes its reports and its Cloudinary images.
