/**
 * Endpoints for the Caffely website (website/). No admin token needed; customer accounts use
 * their own JWT (role 'customer') which the admin routes reject.
 */
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Router } from 'express';
import { config } from './config.js';
import { Booking, Customer, Message, Order, Product, Review } from './models.js';
import { asyncRoute, escapeRegex, HttpError } from './http.js';
import { getSettings } from './routes.js';
import { sendLogo } from './branding.js';

export const publicApi = Router();

const str = (v, max = 200) => String(v ?? '').trim().slice(0, max);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const requireEmail = v => {
  const e = str(v, 120).toLowerCase();
  if (!EMAIL_RE.test(e)) throw new HttpError(400, 'Enter a valid email address');
  return e;
};

/* ───────── customer auth ───────── */

const signCustomer = c =>
  jwt.sign({ sub: c.id, email: c.email, role: 'customer' }, config.jwtSecret, { expiresIn: '30d' });

/** Optional customer token → req.customerId. */
function readCustomer(req, _res, next) {
  const h = req.headers.authorization || '';
  if (h.startsWith('Bearer ')) {
    try {
      const p = jwt.verify(h.slice(7), config.jwtSecret);
      if (p.role === 'customer') req.customerId = p.sub;
    } catch {
      /* expired/invalid → treated as guest */
    }
  }
  next();
}
const requireCustomer = (req, _res, next) =>
  req.customerId ? next() : next(new HttpError(401, 'Please log in'));

publicApi.use(readCustomer);

async function nextCode(Model, field, prefix, start) {
  const docs = await Model.find({ [field]: new RegExp(`^${escapeRegex(prefix)}\\d+$`) }).select(field).lean();
  const max = docs.reduce((m, d) => Math.max(m, parseInt(d[field].slice(prefix.length), 10) || 0), start);
  return `${prefix}${max + 1}`;
}

const publicCustomer = c => ({ id: c.id, name: c.name, email: c.email, phone: c.phone });

publicApi.post(
  '/auth/register',
  asyncRoute(async (req, res) => {
    const email = requireEmail(req.body?.email);
    const name = str(req.body?.name, 80);
    const password = String(req.body?.password || '');
    if (!name) throw new HttpError(400, 'Enter your name');
    if (password.length < 6) throw new HttpError(400, 'Password must be at least 6 characters');
    let customer = await Customer.findOne({ email }).select('+passwordHash');
    if (customer?.passwordHash) throw new HttpError(409, 'An account with this email already exists — log in instead');
    const passwordHash = await bcrypt.hash(password, 10);
    if (customer) {
      // Ordered before as a guest / from the app → attach a password to that customer.
      customer.passwordHash = passwordHash;
      customer.name = name || customer.name;
      customer.phone = str(req.body?.phone, 30) || customer.phone;
      await customer.save();
    } else {
      customer = await Customer.create({
        code: await nextCode(Customer, 'code', 'C', 1000),
        name,
        email,
        phone: str(req.body?.phone, 30),
        passwordHash,
      });
    }
    res.status(201).json({ token: signCustomer(customer), user: publicCustomer(customer) });
  }),
);

publicApi.post(
  '/auth/login',
  asyncRoute(async (req, res) => {
    const email = str(req.body?.email, 120).toLowerCase();
    const customer = email && (await Customer.findOne({ email }).select('+passwordHash'));
    const ok = customer?.passwordHash && (await bcrypt.compare(String(req.body?.password || ''), customer.passwordHash));
    if (!ok) throw new HttpError(401, 'Incorrect email or password');
    if (customer.status === 'Blocked') throw new HttpError(403, 'This account is blocked');
    res.json({ token: signCustomer(customer), user: publicCustomer(customer) });
  }),
);

publicApi.get(
  '/auth/me',
  requireCustomer,
  asyncRoute(async (req, res) => {
    const c = await Customer.findById(req.customerId);
    if (!c) throw new HttpError(401, 'Please log in');
    res.json({ user: publicCustomer(c) });
  }),
);

/* ───────── theme colour (admin → Settings → Mobile App Color Palette) ───────── */

publicApi.get(
  '/settings',
  asyncRoute(async (_req, res) => res.json(await getSettings())),
);

/** Website logos / favicon uploaded in the admin panel (image file, cached by version). */
publicApi.get('/logo/:kind', asyncRoute(sendLogo));

/* ───────── menu & reviews ───────── */

publicApi.get(
  '/menu',
  asyncRoute(async (_req, res) => {
    const [products, ratings] = await Promise.all([
      Product.find({ active: true }).sort({ code: 1 }),
      Review.aggregate([{ $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } }]),
    ]);
    const byId = new Map(ratings.map(r => [String(r._id), r]));
    res.json({
      items: products.map(p => ({
        id: p.id,
        code: p.code,
        name: p.name,
        category: p.category,
        price: p.price,
        image: p.image,
        sold: p.sold,
        rating: Math.round((byId.get(p.id)?.avg ?? 4.8) * 10) / 10,
        reviews: byId.get(p.id)?.count ?? 0,
      })),
    });
  }),
);

publicApi.get(
  '/reviews',
  asyncRoute(async (req, res) => {
    const limit = Math.min(parseInt(req.query.limit, 10) || 6, 24);
    const items = await Review.find({ rating: { $gte: 4 } })
      .sort({ postedAt: -1 })
      .limit(limit)
      .populate('customer', 'name')
      .populate('product', 'name');
    res.json({
      items: items.map(r => ({
        id: r.id,
        name: r.customer?.name ?? 'Customer',
        product: r.product?.name ?? '',
        rating: r.rating,
        text: r.text,
        postedAt: r.postedAt,
      })),
    });
  }),
);

/* ───────── orders ───────── */

const PAYMENTS = ['UPI', 'Credit/Debit Card', 'Net Banking', 'Cash on Delivery'];
export const DELIVERY_FEE = 0; // free delivery (as in the design)

const orderView = o => ({
  id: o.id,
  orderNo: o.orderNo,
  status: o.status,
  placedAt: o.placedAt,
  statusHistory: (o.statusHistory || []).map(h => ({ status: h.status, at: h.at })),
  customer: o.customer?.name ? { name: o.customer.name, phone: o.customer.phone || '' } : null,
  mode: o.mode,
  total: o.total,
  payment: o.payment,
  deliveryAddress: o.deliveryAddress,
  items: (o.items?.length ? o.items : [{ name: o.product?.name, qty: o.qty, price: o.total / o.qty }]).map(i => ({
    name: i.name,
    qty: i.qty,
    price: i.price,
    image: i.product?.image || '',
  })),
});

/**
 * POST /api/public/orders — checkout on the website. Prices come from the database
 * (never from the browser). Body: { items:[{productId, qty}], customer:{name,email,phone},
 * address:{line, city, pin}, payment, mode:'delivery'|'pickup' }
 */
publicApi.post(
  '/orders',
  asyncRoute(async (req, res) => {
    const b = req.body || {};
    const lines = Array.isArray(b.items) ? b.items.slice(0, 50) : [];
    if (!lines.length) throw new HttpError(400, 'Your cart is empty');
    const payment = str(b.payment, 40);
    if (!PAYMENTS.includes(payment)) throw new HttpError(400, 'Choose a payment method');
    const mode = b.mode === 'pickup' ? 'Pick up' : 'Delivery';
    const name = str(b.customer?.name, 80);
    const phone = str(b.customer?.phone, 30);
    if (!name) throw new HttpError(400, 'Enter your full name');
    if (!/^[+\d][\d\s-]{6,}$/.test(phone)) throw new HttpError(400, 'Enter a valid phone number');

    let customer = req.customerId ? await Customer.findById(req.customerId) : null;
    const email = customer?.email ?? requireEmail(b.customer?.email);
    if (!customer) customer = await Customer.findOne({ email });
    if (!customer) {
      customer = await Customer.create({ code: await nextCode(Customer, 'code', 'C', 1000), name, email, phone });
    } else if (!customer.phone) {
      customer.phone = phone;
      await customer.save();
    }
    if (customer.status === 'Blocked') throw new HttpError(403, 'This account is blocked');

    let deliveryAddress = '';
    if (mode === 'Delivery') {
      const line = str(b.address?.line, 200);
      const city = str(b.address?.city, 60);
      const pin = str(b.address?.pin, 10);
      if (!line || !city) throw new HttpError(400, 'Enter your delivery address and city');
      if (!/^\d{5,6}$/.test(pin)) throw new HttpError(400, 'Enter a valid PIN code');
      deliveryAddress = `${line}, ${city} ${pin}`;
    }

    const items = [];
    for (const l of lines) {
      const product = await Product.findOne({ _id: String(l.productId), active: true }).catch(() => null);
      if (!product) throw new HttpError(400, 'An item in your cart is no longer available');
      const qty = Math.min(Math.max(parseInt(l.qty, 10) || 1, 1), 20);
      items.push({ product: product._id, name: product.name, qty, price: product.price, options: '' });
    }
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const total = subtotal + (mode === 'Delivery' ? DELIVERY_FEE : 0);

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
      mode,
      placedAt: new Date(),
      source: 'web',
      items,
      deliveryAddress,
      payment,
    });
    await Promise.all(items.map(i => Product.updateOne({ _id: i.product }, { $inc: { sold: i.qty } })));
    await order.populate([{ path: 'items.product', select: 'image' }, { path: 'customer', select: 'name phone' }]);
    console.log(`[web] new order ${order.orderNo} from ${email} (₹${total})`);
    res.status(201).json({ order: orderView(order), email });
  }),
);

/** My orders (logged-in customer). */
publicApi.get(
  '/orders',
  requireCustomer,
  asyncRoute(async (req, res) => {
    const orders = await Order.find({ customer: req.customerId })
      .sort({ placedAt: -1 })
      .limit(50)
      .populate('product', 'name')
      .populate('items.product', 'image')
      .populate('customer', 'name phone');
    res.json({ items: orders.map(orderView) });
  }),
);

/** One order: by a logged-in owner, or as a guest with the order email (?email=). */
publicApi.get(
  '/orders/:orderNo',
  asyncRoute(async (req, res) => {
    const no = str(req.params.orderNo, 20).replace(/^#?/, '#');
    const order = await Order.findOne({ orderNo: no })
      .populate('customer', 'email name phone')
      .populate('product', 'name')
      .populate('items.product', 'image');
    const email = str(req.query.email, 120).toLowerCase();
    const owner =
      order && ((req.customerId && String(order.customer?._id) === req.customerId) || (email && order.customer?.email === email));
    if (!owner) throw new HttpError(404, 'Order not found');
    res.json({ order: orderView(order) });
  }),
);

/* ───────── bookings / contact / newsletter ───────── */

publicApi.post(
  '/bookings',
  asyncRoute(async (req, res) => {
    const b = req.body || {};
    const name = str(b.name, 80);
    if (!name) throw new HttpError(400, 'Enter your name');
    const email = requireEmail(b.email);
    const date = str(b.date, 10);
    const time = str(b.time, 5);
    const people = parseInt(b.people, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || new Date(`${date}T23:59`) < new Date()) throw new HttpError(400, 'Choose a date from today onwards');
    if (!/^\d{2}:\d{2}$/.test(time)) throw new HttpError(400, 'Choose a time');
    if (!(people >= 1 && people <= 20)) throw new HttpError(400, 'People must be between 1 and 20');
    const booking = await Booking.create({
      code: await nextCode(Booking, 'code', 'BK-', 3200),
      name,
      email,
      phone: str(b.phone, 30),
      date,
      time,
      people,
      request: str(b.request, 500),
    });
    console.log(`[web] table booking ${booking.code} for ${people} on ${date} ${time}`);
    res.status(201).json({ code: booking.code, status: booking.status });
  }),
);

publicApi.post(
  '/contact',
  asyncRoute(async (req, res) => {
    const name = str(req.body?.name, 80);
    const message = str(req.body?.message, 2000);
    if (!name || !message) throw new HttpError(400, 'Enter your name and a message');
    await Message.create({ kind: 'contact', name, email: requireEmail(req.body?.email), message });
    res.status(201).json({ ok: true });
  }),
);

publicApi.post(
  '/subscribe',
  asyncRoute(async (req, res) => {
    const email = requireEmail(req.body?.email);
    if (!(await Message.exists({ kind: 'subscribe', email }))) await Message.create({ kind: 'subscribe', email });
    res.status(201).json({ ok: true });
  }),
);
