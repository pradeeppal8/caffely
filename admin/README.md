# Caffely Admin Panel

Web admin for the Caffely coffee app — React + TypeScript + Vite, Recharts, React Router, axios.
Light and dark mode (Settings → Appearance, or Admin menu → Dark/Light mode; "System" follows the OS).

```bash
# 1) API (see ../backend/README.md)
cd backend && npm install && npm run dev      # http://localhost:5000/api

# 2) Admin panel
cd admin && npm install
cp .env.example .env                          # VITE_API_BASE_URL=http://localhost:5000/api
npm run dev                                   # http://localhost:5180
```

Sign in with the admin account from `backend/.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`).

## How the API is wired

- `src/api/client.ts` — axios instance (`baseURL` = `VITE_API_BASE_URL`), adds the login token to
  every request, signs out on 401, turns errors into readable messages.
- `src/api/index.ts` — typed functions for every endpoint (`api.orders()`, `api.setOrderStatus()`…).
- `src/api/useApi.ts` — `useApi(() => api.x(...), [deps])` gives `{ data, loading, error, reload }`.

| Page | Source |
|---|---|
| Dashboard, Orders, Products, Categories, Customers, Reviews, Analytics, Login | API |
| Offers & Discount, Bookings, Notifications | demo data in `src/data/mock.ts` (no API yet) |

Changing `VITE_API_BASE_URL` needs a restart of `npm run dev`.
