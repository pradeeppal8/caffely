import { Router } from 'express';
import {
  Booking,
  Customer,
  DEFAULT_THEME_COLOR,
  DEFAULT_WEB_BACKGROUND,
  Order,
  ORDER_STATUSES,
  OPEN_STATUSES,
  Product,
  Review,
  Setting,
} from './models.js';
import { assertId, asyncRoute, escapeRegex, HttpError, pageParams } from './http.js';
import { getBranding, saveBranding } from './branding.js';

export const api = Router();

const DAY = 24 * 3600 * 1000;
const like = q => new RegExp(escapeRegex(q), 'i');

/* ───────── Products & categories ───────── */

api.get(
  '/products',
  asyncRoute(async (req, res) => {
    const { q = '', category = '' } = req.query;
    const filter = {};
    if (q.trim()) filter.name = like(q.trim());
    if (category && category !== 'All') filter.category = category;
    const items = await Product.find(filter).sort({ code: 1 });
    res.json({ items, total: await Product.countDocuments() });
  }),
);

const PRODUCT_FIELDS = ['name', 'category', 'price', 'stock', 'image', 'active', 'rating'];
const pick = (body, fields) => Object.fromEntries(fields.filter(f => body?.[f] !== undefined).map(f => [f, body[f]]));
/** Product fields from the admin panel; rating = 1–5 stars or null (= from reviews). */
function productData(body) {
  const data = pick(body, PRODUCT_FIELDS);
  if (data.rating !== undefined && data.rating !== null) {
    const r = Number(data.rating);
    if (!(r >= 1 && r <= 5)) throw new HttpError(400, 'Rating must be 1 to 5 stars');
    data.rating = Math.round(r * 2) / 2;
  }
  return data;
}

api.post(
  '/products',
  asyncRoute(async (req, res) => {
    const data = productData(req.body);
    if (!data.name?.trim() || !data.category || !(Number(data.price) > 0)) {
      throw new HttpError(400, 'Name, category and a price above 0 are required');
    }
    const last = await Product.findOne().sort({ code: -1 }).select('code');
    const next = (parseInt(last?.code?.slice(1) || '0', 10) || 0) + 1;
    const product = await Product.create({ ...data, code: `P${String(next).padStart(3, '0')}` });
    res.status(201).json(product);
  }),
);

api.patch(
  '/products/:id',
  asyncRoute(async (req, res) => {
    assertId(req.params.id);
    const product = await Product.findByIdAndUpdate(req.params.id, productData(req.body), {
      new: true,
      runValidators: true,
    });
    if (!product) throw new HttpError(404, 'Product not found');
    res.json(product);
  }),
);

api.delete(
  '/products/:id',
  asyncRoute(async (req, res) => {
    assertId(req.params.id);
    if (await Order.exists({ product: req.params.id })) {
      throw new HttpError(409, 'This product has orders — switch it off instead of deleting');
    }
    const gone = await Product.findByIdAndDelete(req.params.id);
    if (!gone) throw new HttpError(404, 'Product not found');
    res.status(204).end();
  }),
);

api.get(
  '/categories',
  asyncRoute(async (_req, res) => {
    const rows = await Product.aggregate([
      { $sort: { code: 1 } },
      { $group: { _id: '$category', products: { $sum: 1 }, image: { $first: '$image' } } },
      { $sort: { _id: 1 } },
    ]);
    res.json({ items: rows.map(r => ({ name: r._id, products: r.products, image: r.image })) });
  }),
);

/* ───────── Customers ───────── */

api.get(
  '/customers',
  asyncRoute(async (req, res) => {
    const { q = '' } = req.query;
    const { limit, page, skip } = pageParams(req.query, 20);
    const filter = q.trim()
      ? { $or: [{ name: like(q.trim()) }, { email: like(q.trim()) }, { phone: like(q.trim()) }] }
      : {};
    const [customers, total] = await Promise.all([
      Customer.find(filter).sort({ joinedAt: -1 }).skip(skip).limit(limit).lean(),
      Customer.countDocuments(filter),
    ]);
    // Orders count + amount spent for the customers on this page.
    const ids = customers.map(c => c._id);
    const stats = await Order.aggregate([
      { $match: { customer: { $in: ids }, status: { $ne: 'Cancelled' } } },
      { $group: { _id: '$customer', orders: { $sum: 1 }, spent: { $sum: '$total' } } },
    ]);
    const byId = new Map(stats.map(s => [String(s._id), s]));
    const items = customers.map(({ _id, __v, ...c }) => ({
      ...c,
      id: String(_id),
      orders: byId.get(String(_id))?.orders ?? 0,
      spent: byId.get(String(_id))?.spent ?? 0,
    }));
    res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  }),
);

api.patch(
  '/customers/:id',
  asyncRoute(async (req, res) => {
    assertId(req.params.id);
    const { status } = req.body || {};
    if (!['Active', 'Blocked'].includes(status)) throw new HttpError(400, 'status must be Active or Blocked');
    const customer = await Customer.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!customer) throw new HttpError(404, 'Customer not found');
    res.json(customer);
  }),
);

/* ───────── Orders ───────── */

const populateOrder = q =>
  q.populate('product', 'name image code price').populate('customer', 'name email phone');

api.get(
  '/orders',
  asyncRoute(async (req, res) => {
    const { q = '', status = '' } = req.query;
    const { limit, page, skip } = pageParams(req.query, 12);
    const filter = {};
    if (status && status !== 'All') {
      if (!ORDER_STATUSES.includes(status)) throw new HttpError(400, 'Unknown status');
      filter.status = status;
    }
    const term = q.trim();
    if (term) {
      const [products, customers] = await Promise.all([
        Product.find({ name: like(term) }).select('_id'),
        Customer.find({ name: like(term) }).select('_id'),
      ]);
      filter.$or = [
        { orderNo: like(term) },
        { product: { $in: products.map(p => p._id) } },
        { customer: { $in: customers.map(c => c._id) } },
      ];
    }
    const [items, total] = await Promise.all([
      populateOrder(Order.find(filter).sort({ placedAt: -1 }).skip(skip).limit(limit)),
      Order.countDocuments(filter),
    ]);
    res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  }),
);

api.get(
  '/orders/summary',
  asyncRoute(async (_req, res) => {
    const [rows, latest] = await Promise.all([
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Order.findOne().sort({ placedAt: -1 }).select('orderNo placedAt source').populate('customer', 'name'),
    ]);
    const counts = Object.fromEntries(ORDER_STATUSES.map(s => [s, 0]));
    rows.forEach(r => (counts[r._id] = r.count));
    // `latest` lets the admin panel notice new orders (it polls this endpoint).
    res.json({
      counts,
      open: counts.Pending + counts.Processing + counts['Out for Delivery'],
      latest: latest && {
        id: latest.id,
        orderNo: latest.orderNo,
        placedAt: latest.placedAt,
        source: latest.source,
        customer: latest.customer?.name ?? '',
      },
    });
  }),
);

api.patch(
  '/orders/:id/status',
  asyncRoute(async (req, res) => {
    assertId(req.params.id);
    const { status } = req.body || {};
    if (!ORDER_STATUSES.includes(status)) throw new HttpError(400, `status must be one of ${ORDER_STATUSES.join(', ')}`);
    const order = await populateOrder(
      Order.findByIdAndUpdate(req.params.id, { status, $push: { statusHistory: { status, at: new Date() } } }, { new: true }),
    );
    if (!order) throw new HttpError(404, 'Order not found');
    res.json(order);
  }),
);

/* ───────── Table bookings (from the website) ───────── */

api.get(
  '/bookings',
  asyncRoute(async (_req, res) => {
    const items = await Booking.find().sort({ date: -1, time: -1 }).limit(200);
    res.json({ items });
  }),
);

api.patch(
  '/bookings/:id',
  asyncRoute(async (req, res) => {
    assertId(req.params.id);
    const { status } = req.body || {};
    if (!['Pending', 'Confirmed', 'Cancelled'].includes(status)) throw new HttpError(400, 'Unknown status');
    const b = await Booking.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!b) throw new HttpError(404, 'Booking not found');
    res.json(b);
  }),
);

/* ───────── Settings (theme colour) ───────── */

export async function getSettings() {
  const s = await Setting.findOne({ key: 'app' });
  return {
    themeColor: s?.themeColor || DEFAULT_THEME_COLOR, // accent: app + website buttons/highlights
    webBackground: s?.webBackground || DEFAULT_WEB_BACKGROUND, // website header / hero / footer
    appBackground: s?.appBackground || '', // mobile app screens ('' = app default light / dark)
    branding: await getBranding(), // website logos (versioned image URLs) + logo style
  };
}

api.get('/settings', asyncRoute(async (_req, res) => res.json(await getSettings())));

/** PUT /api/settings — send any of { themeColor, webBackground, appBackground } (#RRGGBB; appBackground '' = default). */
api.put(
  '/settings',
  asyncRoute(async (req, res) => {
    const update = {};
    for (const key of ['themeColor', 'webBackground', 'appBackground']) {
      if (req.body?.[key] === undefined) continue;
      const color = String(req.body[key]).trim();
      if (key === 'appBackground' && color === '') {
        update[key] = '';
        continue;
      }
      if (!/^#[0-9a-fA-F]{6}$/.test(color)) throw new HttpError(400, `${key} must look like #145C3E`);
      update[key] = color.toUpperCase();
    }
    if (!Object.keys(update).length) throw new HttpError(400, 'Nothing to save');
    await Setting.findOneAndUpdate({ key: 'app' }, update, { upsert: true });
    res.json(await getSettings());
  }),
);

/** PUT /api/settings/branding — header / footer logo, favicon (data URL or null) and logoStyle. */
api.put('/settings/branding', asyncRoute(async (req, res) => res.json(await saveBranding(req.body))));

/* ───────── Reviews ───────── */

api.get(
  '/reviews',
  asyncRoute(async (req, res) => {
    const { limit, skip } = pageParams(req.query, 24);
    const [items, total, avg] = await Promise.all([
      Review.find().sort({ postedAt: -1 }).skip(skip).limit(limit)
        .populate('product', 'name image').populate('customer', 'name'),
      Review.countDocuments(),
      Review.aggregate([{ $group: { _id: null, avg: { $avg: '$rating' } } }]),
    ]);
    res.json({ items, total, average: avg[0]?.avg ?? 0 });
  }),
);

/* ───────── Dashboard ───────── */

const pct = (now, before) => (before ? Math.round(((now - before) / before) * 1000) / 10 : 0);

api.get(
  '/dashboard',
  asyncRoute(async (req, res) => {
    const days = Math.min(Math.max(parseInt(req.query.days, 10) || 30, 7), 365);
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1); // tomorrow 00:00
    const since = d => new Date(end.getTime() - d * DAY);
    const notCancelled = { status: { $ne: 'Cancelled' } };

    // Compare the last 30 days with the 30 days before for the % badges.
    const windowStats = async (from, to) => {
      const range = { $gte: from, $lt: to };
      const [orders, customers, revenue, reviews] = await Promise.all([
        Order.countDocuments({ placedAt: range }),
        Customer.countDocuments({ joinedAt: range }),
        Order.aggregate([{ $match: { placedAt: range, ...notCancelled } }, { $group: { _id: null, sum: { $sum: '$total' } } }]),
        Review.countDocuments({ postedAt: range }),
      ]);
      return { orders, customers, revenue: revenue[0]?.sum ?? 0, reviews };
    };

    // Sparklines: 12 buckets of 5 days.
    const bucket = (dateField, extraMatch = {}, sumField = null) => [
      { $match: { [dateField]: { $gte: since(60), $lt: end }, ...extraMatch } },
      { $group: { _id: { $floor: { $divide: [{ $subtract: [`$${dateField}`, since(60)] }, 5 * DAY] } }, v: sumField ? { $sum: `$${sumField}` } : { $sum: 1 } } },
    ];
    const toSpark = rows => {
      const out = Array(12).fill(0);
      rows.forEach(r => r._id >= 0 && r._id < 12 && (out[r._id] = r.v));
      return out;
    };

    const [
      totals, cur, prev, revenueAll, sales, recent, top, growth,
      sOrders, sCustomers, sRevenue, sReviews, open,
    ] = await Promise.all([
      Promise.all([Order.countDocuments(), Customer.countDocuments(), Review.countDocuments()]),
      windowStats(since(30), end),
      windowStats(since(60), since(30)),
      Order.aggregate([{ $match: notCancelled }, { $group: { _id: null, sum: { $sum: '$total' } } }]),
      Order.aggregate([
        { $match: { placedAt: { $gte: since(days), $lt: end }, ...notCancelled } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$placedAt' } }, sales: { $sum: '$total' } } },
      ]),
      populateOrder(Order.find().sort({ placedAt: -1 }).limit(4)),
      Product.find().sort({ sold: -1 }).limit(3),
      Customer.aggregate([
        { $match: { joinedAt: { $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) } } },
        { $group: { _id: { y: { $year: '$joinedAt' }, m: { $month: '$joinedAt' } }, value: { $sum: 1 } } },
      ]),
      Order.aggregate(bucket('placedAt')),
      Customer.aggregate(bucket('joinedAt')),
      Order.aggregate(bucket('placedAt', notCancelled, 'total')),
      Review.aggregate(bucket('postedAt')),
      Order.countDocuments({ status: { $in: OPEN_STATUSES } }),
    ]);

    // Daily sales with zero-filled gaps, oldest first.
    const byDay = new Map(sales.map(s => [s._id, s.sales]));
    const series = [];
    for (let i = days; i >= 1; i--) {
      const d = new Date(end.getTime() - i * DAY);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      series.push({ date: key, sales: byDay.get(key) ?? 0 });
    }

    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const hit = growth.find(g => g._id.y === d.getFullYear() && g._id.m === d.getMonth() + 1);
      months.push({ month: d.toLocaleString('en-US', { month: 'short' }), value: hit?.value ?? 0 });
    }

    res.json({
      stats: {
        orders: { value: totals[0], change: pct(cur.orders, prev.orders), spark: toSpark(sOrders) },
        customers: { value: totals[1], change: pct(cur.customers, prev.customers), spark: toSpark(sCustomers) },
        revenue: { value: revenueAll[0]?.sum ?? 0, change: pct(cur.revenue, prev.revenue), spark: toSpark(sRevenue) },
        reviews: { value: totals[2], change: pct(cur.reviews, prev.reviews), spark: toSpark(sReviews) },
      },
      sales: {
        days,
        total: series.reduce((s, d) => s + d.sales, 0),
        change: pct(cur.revenue, prev.revenue),
        series,
      },
      recentOrders: recent,
      topProducts: top,
      customerGrowth: months,
      openOrders: open,
    });
  }),
);
