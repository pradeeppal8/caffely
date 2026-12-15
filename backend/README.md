# Caffely API (Node.js + Express + MongoDB)

REST API for the Caffely admin panel (`../admin`).

```bash
cd backend
npm install
cp .env.example .env      # then edit (JWT_SECRET, ADMIN_PASSWORD, MONGODB_URI…)
npm run dev               # http://localhost:5000/api
```

- **MongoDB:** set `MONGODB_URI` (local MongoDB or Atlas). If it's empty, a local MongoDB is started
  automatically on port 27018 with its data in `backend/.mongo-data` (first run downloads ~600 MB).
- **First start:** creates the admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` and fills demo data
  (12 products, 870 customers, 1,248 orders, 236 reviews) if the database is empty.
- **Reset demo data:** `npm run seed` (keeps admin accounts).
- **Local MongoDB** keeps running in the background after the API stops (so restarts are instant);
  stop it with `npm run db:stop`.

## Mobile app → admin

When a customer places an order in the Caffely app, the app sends it to `POST /api/app/orders`
(header `X-App-Key` = `APP_API_KEY`). It appears in the admin Orders list with an **App** badge;
the admin panel checks for new orders every 10 s and shows a toast. Cancelling in the app or
finishing the delivery updates the status (`POST /api/app/orders/:appOrderId/status`).
App prices (USD) are stored in ₹ using `USD_TO_INR`.

## Endpoints

All except `/health` and `/auth/login` need `Authorization: Bearer <token>`.

| Method | Path | Notes |
|---|---|---|
| GET | `/api/health` | `{ ok: true }` |
| POST | `/api/auth/login` | `{ email, password }` → `{ token, user }` |
| GET | `/api/auth/me` | current admin |
| GET | `/api/dashboard?days=30` | stats, sales series, recent orders, top products, customer growth |
| GET | `/api/orders?q=&status=&page=&limit=` | paged; `q` matches order no., customer, product |
| GET | `/api/orders/summary` | counts per status, `open` = Pending + Processing |
| PATCH | `/api/orders/:id/status` | `{ status: Pending \| Processing \| Delivered \| Cancelled }` |
| GET | `/api/products?q=&category=` | |
| POST | `/api/products` | `{ name, category, price, stock?, image?, active? }` |
| PATCH | `/api/products/:id` | any of the fields above |
| DELETE | `/api/products/:id` | refused if the product has orders (switch it off instead) |
| GET | `/api/categories` | derived from products |
| GET | `/api/customers?q=&page=&limit=` | with orders count + amount spent |
| PATCH | `/api/customers/:id` | `{ status: Active \| Blocked }` |
| GET | `/api/reviews` | latest reviews + average rating |

Errors are JSON: `{ "message": "…" }` with a 4xx/5xx status.
