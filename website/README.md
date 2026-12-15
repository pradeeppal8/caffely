# Caffely Website (React.js + Next.js)

Customer website: Home, About, Menu, Offers, Gallery, Reviews, Contact, Cart, Checkout & Payment,
Book a Table, My Orders (+ details & tracking), Products, Login / Sign up — responsive, with
skeleton loading while data comes from the API.

```bash
# 1) API must be running (see ../backend)
cd backend && npm run dev            # http://localhost:5000/api

# 2) Website
cd website
npm install
npm run dev                          # http://localhost:3100
```

- The site calls the API on the **same host, port 5000** (so it also works from a phone on the
  same Wi-Fi: `http://<PC IP>:3100`). To use another API address, create `.env.local` with
  `NEXT_PUBLIC_API_URL=https://your-api/api` (see `.env.example`).
- **Orders** placed here appear in the admin panel (Orders, badge **Website**; click a row for
  items, customer, address and payment). **Book a Table** requests appear under admin → Bookings.
- Payment options are recorded with the order; no online payment gateway is connected yet.
- Accounts: customers can order as guests (orders are remembered in this browser) or sign up to
  see all their orders on any device.

Production: `npm run build && npm start`.
