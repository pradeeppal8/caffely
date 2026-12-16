/**
 * Endpoints called by the Caffely mobile app (not the admin panel).
 * Protected by the shared app key header `X-App-Key` (APP_API_KEY in .env).
 * Note: the key ships inside the app, so it only keeps out casual callers — real customer
 * accounts/auth would replace it in production.
 */
import { Router } from 'express';
import { config } from './config.js';
import { Customer, Order, Product } from './models.js';
import { asyncRoute, escapeRegex, HttpError } from './http.js';
import { getSettings } from './routes.js';

export const appApi = Router();

appApi.use((req, _res, next) => {
  if (!config.appApiKey || req.get('X-App-Key') !== config.appApiKey) {
    return next(new HttpError(401, 'Invalid app key'));
  }
  next();
});

const str = (v, max = 200) => String(v ?? '').trim().slice(0, max);

/** Next sequential code, e.g. C1871 after C1870. */
async function nextCode(Model, field, prefix, start) {
  const docs = await Model.find({ [field]: new RegExp(`^${escapeRegex(prefix)}\\d+$`) }).select(field).lean();
  const max = docs.reduce((m, d) => Math.max(m, parseInt(d[field].slice(prefix.length), 10) || 0), start);
  return `${prefix}${max + 1}`;
}

/** The customer is identified by email; created on their first order. */
async function findOrCreateCustomer({ name, email, phone }) {
  const mail = str(email, 120).toLowerCase();
  if (!mail) throw new HttpError(400, 'customer.email is required');
  let customer = await Customer.findOne({ email: mail });
  if (!customer) {
    customer = await Customer.create({
      code: await nextCode(Customer, 'code', 'C', 1000),
      name: str(name, 80) || mail.split('@')[0],
      email: mail,
      phone: str(phone, 30),
      joinedAt: new Date(),
    });
  } else if ((name && customer.name !== str(name, 80)) || (phone && !customer.phone)) {
    customer.name = str(name, 80) || customer.name;
    customer.phone = customer.phone || str(phone, 30);
    await customer.save();
  }
  if (customer.status === 'Blocked') throw new HttpError(403, 'This account is blocked');
  return customer;
}

/** Menu items are matched to admin products by name; unknown items are added (switched on). */
async function productFor(name, unitPriceInr) {
  const exact = new RegExp(`^${escapeRegex(name)}$`, 'i');
  let product = await Product.findOne({ name: exact });
  if (!product) {
    const last = await Product.find().select('code');
    const n = last.reduce((m, p) => Math.max(m, parseInt(p.code.slice(1), 10) || 0), 0) + 1;
    product = await Product.create({
      code: `P${String(n).padStart(3, '0')}`,
      name,
      category: 'App',
      price: unitPriceInr,
      stock: 0,
      image: '/images/cups/cup_m1.png',
    });
  }
  return product;
}

/**
 * POST /api/app/orders — a customer placed an order in the app.
 * Body: { appOrderId, customer: { name, email, phone }, mode: 'delivery'|'pickup',
 *         items: [{ name, qty, unitPrice, options }], total, deliveryAddress, payment }
 * Prices from the app are in USD; stored in ₹ (× USD_TO_INR) like the rest of the admin data.
 * Sending the same appOrderId twice returns the existing order (safe to retry).
 */
appApi.post(
  '/orders',
  asyncRoute(async (req, res) => {
    const b = req.body || {};
    const appOrderId = str(b.appOrderId, 60);
    if (!appOrderId) throw new HttpError(400, 'appOrderId is required');
    const existing = await Order.findOne({ appOrderId });
    if (existing) return res.json({ orderNo: existing.orderNo, status: existing.status, duplicate: true });

    const lines = Array.isArray(b.items) ? b.items.slice(0, 50) : [];
    if (!lines.length) throw new HttpError(400, 'items are required');
    const rate = config.usdToInr;
    const customer = await findOrCreateCustomer(b.customer || {});

    const items = [];
    for (const line of lines) {
      const name = str(line.name, 80);
      const qty = Math.min(Math.max(parseInt(line.qty, 10) || 1, 1), 99);
      const price = Math.max(0, Math.round(Number(line.unitPrice || 0) * rate));
      if (!name) throw new HttpError(400, 'Every item needs a name');
      const product = await productFor(name, price || 1);
      items.push({ product: product._id, name: product.name, qty, price: price || product.price, options: str(line.options, 200) });
    }
    const total = Math.round(Number(b.total) * rate) || items.reduce((s, i) => s + i.price * i.qty, 0);

    const last = await Order.find().sort({ placedAt: -1 }).limit(200).select('orderNo');
    const maxNo = last.reduce((m, o) => Math.max(m, parseInt(o.orderNo.replace(/\D/g, ''), 10) || 0), 10000);
    const order = await Order.create({
      orderNo: `#ORD-${maxNo + 1}`,
      customer: customer._id,
      product: items[0].product,
      qty: items.reduce((s, i) => s + i.qty, 0),
      total,
      status: 'Pending',
      statusHistory: [{ status: 'Pending', at: new Date() }],
      mode: b.mode === 'pickup' ? 'Pick up' : 'Delivery',
      placedAt: new Date(),
      source: 'app',
      appOrderId,
      items,
      deliveryAddress: str(b.deliveryAddress, 300),
      payment: str(b.payment, 60),
    });
    await Promise.all(items.map(i => Product.updateOne({ _id: i.product }, { $inc: { sold: i.qty } })));
    console.log(`[app] new order ${order.orderNo} from ${customer.email} (${items.length} items, ₹${total})`);
    res.status(201).json({ orderNo: order.orderNo, status: order.status });
  }),
);

/** GET /api/app/settings — theme colour chosen in the admin panel (the app applies it). */
appApi.get(
  '/settings',
  asyncRoute(async (_req, res) => res.json(await getSettings())),
);

/** POST /api/app/orders/:appOrderId/status — the app cancelled it or the delivery finished. */
appApi.post(
  '/orders/:appOrderId/status',
  asyncRoute(async (req, res) => {
    const { status } = req.body || {};
    if (!['Cancelled', 'Delivered'].includes(status)) throw new HttpError(400, 'status must be Cancelled or Delivered');
    const order = await Order.findOneAndUpdate(
      { appOrderId: str(req.params.appOrderId, 60) },
      { status, $push: { statusHistory: { status, at: new Date() } } },
      { new: true },
    );
    if (!order) throw new HttpError(404, 'Order not found');
    res.json({ orderNo: order.orderNo, status: order.status });
  }),
);
