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

/* ───────── My Account (website) ───────── */

const TIERS = [
  [1000, 'Platinum'],
  [400, 'Gold'],
  [150, 'Silver'],
  [0, 'Bronze'],
];
/** Profile, saved addresses / payment labels and reward points (1 point per ₹10 spent). */
async function accountView(c) {
  const [agg] = await Order.aggregate([
    { $match: { customer: c._id, status: { $ne: 'Cancelled' } } },
    { $group: { _id: null, spent: { $sum: '$total' }, count: { $sum: 1 } } },
  ]);
  const points = Math.floor((agg?.spent ?? 0) / 10);
  return {
    user: publicCustomer(c),
    profile: {
      dob: c.dob || '',
      joinedAt: c.joinedAt,
      addresses: (c.addresses || []).map(a => ({ id: a.id, label: a.label, line: a.line, isDefault: !!a.isDefault })),
      payments: (c.payments || []).map(p => ({
        id: p.id,
        type: p.type,
        brand: p.brand || '',
        last4: p.last4 || '',
        upi: p.upi || '',
        isDefault: !!p.isDefault,
      })),
    },
    rewards: { points, tier: TIERS.find(([min]) => points >= min)[1], orders: agg?.count ?? 0 },
  };
}
const loadMe = async req => {
  const c = await Customer.findById(req.customerId);
  if (!c) throw new HttpError(401, 'Please log in');
  return c;
};
/** Keeps exactly one default in a list (the first one when none is marked). */
const oneDefault = (list, id) => {
  list.forEach(x => (x.isDefault = id ? x.id === id : x.isDefault));
  if (list.length && !list.some(x => x.isDefault)) list[0].isDefault = true;
};

publicApi.get('/account', requireCustomer, asyncRoute(async (req, res) => res.json(await accountView(await loadMe(req)))));

publicApi.put(
  '/account',
  requireCustomer,
  asyncRoute(async (req, res) => {
    const c = await loadMe(req);
    const b = req.body || {};
    if (b.name !== undefined) {
      const name = str(b.name, 80);
      if (!name) throw new HttpError(400, 'Enter your name');
      c.name = name;
    }
    if (b.phone !== undefined) {
      const phone = str(b.phone, 30);
      if (phone && !/^[+\d][\d\s-]{6,}$/.test(phone)) throw new HttpError(400, 'Enter a valid phone number');
      c.phone = phone;
    }
    if (b.dob !== undefined) {
      const dob = str(b.dob, 10);
      if (dob && !/^\d{2}\/\d{2}\/\d{4}$/.test(dob)) throw new HttpError(400, 'Date of birth must look like 12/04/1995');
      c.dob = dob;
    }
    await c.save();
    res.json(await accountView(c));
  }),
);

publicApi.post(
  '/account/addresses',
  requireCustomer,
  asyncRoute(async (req, res) => {
    const c = await loadMe(req);
    const label = str(req.body?.label, 30) || 'Home';
    const line = str(req.body?.line, 200);
    if (line.length < 8) throw new HttpError(400, 'Enter the full address');
    if (c.addresses.length >= 10) throw new HttpError(400, 'You can save up to 10 addresses');
    c.addresses.push({ label, line, isDefault: !!req.body?.isDefault });
    oneDefault(c.addresses, req.body?.isDefault ? c.addresses[c.addresses.length - 1].id : null);
    await c.save();
    res.status(201).json(await accountView(c));
  }),
);

publicApi.post(
  '/account/payments',
  requireCustomer,
  asyncRoute(async (req, res) => {
    const c = await loadMe(req);
    const b = req.body || {};
    if (c.payments.length >= 10) throw new HttpError(400, 'You can save up to 10 payment methods');
    if (b.type === 'card') {
      const last4 = String(b.last4 || '');
      if (!/^\d{4}$/.test(last4)) throw new HttpError(400, 'Enter the last 4 digits of the card');
      c.payments.push({ type: 'card', brand: str(b.brand, 20) || 'Card', last4 });
    } else if (b.type === 'upi') {
      const upi = str(b.upi, 60).toLowerCase();
      if (!/^[\w.-]{2,}@[a-z]{2,}$/.test(upi)) throw new HttpError(400, 'Enter a valid UPI ID, like name@okaxis');
      c.payments.push({ type: 'upi', upi });
    } else throw new HttpError(400, 'Choose card or UPI');
    oneDefault(c.payments, null);
    await c.save();
    res.status(201).json(await accountView(c));
  }),
);

for (const kind of ['addresses', 'payments']) {
  publicApi.delete(
    `/account/${kind}/:id`,
    requireCustomer,
    asyncRoute(async (req, res) => {
      const c = await loadMe(req);
      c[kind] = c[kind].filter(x => x.id !== req.params.id);
      oneDefault(c[kind], null);
      await c.save();
      res.json(await accountView(c));
    }),
  );
  publicApi.patch(
    `/account/${kind}/:id/default`,
    requireCustomer,
    asyncRoute(async (req, res) => {
      const c = await loadMe(req);
      if (!c[kind].some(x => x.id === req.params.id)) throw new HttpError(404, 'Not found');
      oneDefault(c[kind], req.params.id);
      await c.save();
      res.json(await accountView(c));
    }),
  );
}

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
        // stars set in the admin panel, else the reviews' average
        rating: p.rating ?? Math.round((byId.get(p.id)?.avg ?? 4.8) * 10) / 10,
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

/** Website coupons. BREWCLUB10 = the newsletter welcome code: 10% off a customer's first order. */
const COUPONS = { BREWCLUB10: { percent: 10, firstOrderOnly: true, label: '10% off your first order' } };
/** Checks a coupon for this email → { code, percent, label } (throws a friendly 400 if not usable). */
async function checkCoupon(raw, email) {
  const code = str(raw, 30).toUpperCase();
  const c = COUPONS[code];
  if (!c) throw new HttpError(400, 'This coupon code is not valid');
  if (c.firstOrderOnly && email) {
    const customer = await Customer.findOne({ email: String(email).toLowerCase() }).select('_id');
    if (customer && (await Order.exists({ customer: customer._id, status: { $ne: 'Cancelled' } }))) {
      throw new HttpError(400, `${code} is for your first order only`);
    }
  }
  return { code, percent: c.percent, label: c.label };
}

/** GET /api/public/coupons/:code?email= — can this coupon be used? */
publicApi.get(
  '/coupons/:code',
  asyncRoute(async (req, res) => res.json(await checkCoupon(req.params.code, str(req.query.email, 120)))),
);

/**
 * Drink options from the product page (website/lib/productOptions.ts — keep the same) and what
 * they add to the price (₹). Prices are always worked out here, never taken from the browser.
 */
const OPTION_PRICES = {
  size: { 'Regular (300ml)': -30, 'Medium (400ml)': 0, 'Large (500ml)': 40 },
  milk: { 'Whole Milk': 0, 'Oat Milk': 40, 'Almond Milk': 40 },
  sweetness: { Standard: 0, 'Less Sweet': 0, 'Extra Sweet': 0 },
  // takeaway-cup colour (no extra price)
  colour: Object.fromEntries(
    ['Kraft Brown', 'Green', 'Yellow', 'Blue', 'Grey', 'Purple', 'Orange', 'Mocha', 'Sand', 'Lime', 'Red', 'Teal'].map(c => [c, 0]),
  ),
};
/** Checks the chosen options → { extra ₹, label like "Large (500ml) · Oat Milk" }. */
function lineOptions(raw) {
  if (!raw || typeof raw !== 'object') return { extra: 0, label: '' };
  let extra = 0;
  const parts = [];
  for (const [group, prices] of Object.entries(OPTION_PRICES)) {
    const v = raw[group];
    if (v === undefined || v === null || v === '') continue;
    if (!(v in prices)) throw new HttpError(400, `Unknown ${group}: ${String(v).slice(0, 40)}`);
    extra += prices[v];
    parts.push(group === 'colour' ? `${v} cup` : v);
  }
  return { extra, label: parts.join(' · ') };
}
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
  coupon: o.coupon || '',
  discount: o.discount || 0,
  items: (o.items?.length ? o.items : [{ name: o.product?.name, qty: o.qty, price: o.total / o.qty }]).map(i => ({
    name: i.name,
    qty: i.qty,
    price: i.price,
    options: i.options || "",
    productId: String(i.product?._id ?? i.product ?? ''),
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
      const opt = lineOptions(l.options);
      items.push({ product: product._id, name: product.name, qty, price: Math.max(0, product.price + opt.extra), options: opt.label });
    }
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    // Coupon (worked out here — the browser only sends the code)
    const coupon = b.coupon ? await checkCoupon(b.coupon, email) : null;
    const discount = coupon ? Math.round((subtotal * coupon.percent) / 100) : 0;
    const total = subtotal - discount + (mode === 'Delivery' ? DELIVERY_FEE : 0);

    const last = await Order.find().sort({ placedAt: -1 }).limit(200).select('orderNo');
    const maxNo = last.reduce((m, o) => Math.max(m, parseInt(o.orderNo.replace(/\D/g, ''), 10) || 0), 10000);
    const order = await Order.create({
      orderNo: `#ORD-${maxNo + 1}`,
      customer: customer._id,
      product: items[0].product,
      qty: items.reduce((s, i) => s + i.qty, 0),
      total,
      coupon: coupon?.code ?? '',
      discount,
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
    // welcome code for the thank-you popup (10% off the first order — see COUPONS)
    res.status(201).json({ ok: true, code: 'BREWCLUB10' });
  }),
);
