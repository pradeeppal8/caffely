/**
 * Demo data so the admin panel has something to show.
 *   - Runs automatically on server start when the database has no products.
 *   - `npm run seed` wipes products/customers/orders/reviews and seeds again (admins are kept).
 */
import { pathToFileURL } from 'node:url';
import { Customer, Order, Product, Review } from './models.js';

const PRODUCTS = [
  ['Classic Brew', 'Coffee', 249],
  ['Minty Fresh Brew', 'Coffee', 279],
  ['Sunshine Latte', 'Latte', 299],
  ['Blueberry Bliss', 'Specials', 319],
  ['Smoky Espresso', 'Espresso', 199],
  ['Raspberry Rose Latte', 'Latte', 329],
  ['Caramel Cloud', 'Specials', 289],
  ['Mocha Magic', 'Coffee', 299],
  ['Vanilla Velvet', 'Latte', 279],
  ['Matcha Dream', 'Tea', 309],
  ['Berry Bliss', 'Specials', 319],
  ['Ocean Breeze Iced Coffee', 'Iced', 269],
];
const FIRST = ['Aarav', 'Diya', 'Kabir', 'Ananya', 'Rohan', 'Isha', 'Vivaan', 'Meera', 'Arjun', 'Sara', 'Aditya', 'Nisha', 'Karan', 'Pooja', 'Rahul', 'Tara', 'Dev', 'Riya', 'Yash', 'Kavya'];
const LAST = ['Sharma', 'Verma', 'Patel', 'Gupta', 'Singh', 'Mehta', 'Iyer', 'Reddy', 'Nair', 'Kapoor', 'Joshi', 'Das', 'Bose', 'Malhotra'];
const REVIEW_TEXT = [
  'Perfect balance, not too sweet. My daily go-to!',
  'Delivery was quick and the coffee was still hot.',
  'Loved the latte art and the packaging.',
  'A bit too strong for me, but great quality beans.',
  'Best iced coffee in town, hands down.',
  'Friendly driver and the order was exactly right.',
  'Good, but I wish there were more oat-milk options.',
];

const DAY = 24 * 3600 * 1000;

export async function seed() {
  // Deterministic random numbers → same demo data every time.
  let s = 20261215;
  const rand = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const pick = list => list[Math.floor(rand() * list.length)];
  // Linearly more activity towards today (steady growth, no spike on the last day).
  const recentDate = maxDays => new Date(Date.now() - (1 - Math.sqrt(rand())) * maxDays * DAY);

  const products = await Product.insertMany(
    PRODUCTS.map(([name, category, price], i) => ({
      code: `P${String(i + 1).padStart(3, '0')}`,
      name,
      category,
      price,
      stock: Math.round(20 + rand() * 180),
      image: `/images/cups/cup_m${i + 1}.png`,
      active: i !== 6,
    })),
  );

  const customers = await Customer.insertMany(
    Array.from({ length: 870 }, (_, i) => {
      const first = FIRST[i % FIRST.length];
      const last = LAST[(i * 5 + Math.floor(i / FIRST.length)) % LAST.length];
      return {
        code: `C${1001 + i}`,
        name: `${first} ${last}`,
        email: `${first}.${last}${i}@mail.com`.toLowerCase(),
        phone: `+91 9${Math.floor(100000000 + rand() * 899999999)}`,
        status: rand() > 0.97 ? 'Blocked' : 'Active',
        joinedAt: recentDate(200),
      };
    }),
  );

  // Orders older than 2 days are finished; only recent ones can still be open.
  const statusFor = placedAt =>
    Date.now() - placedAt > 2 * DAY
      ? rand() > 0.08 ? 'Delivered' : 'Cancelled'
      : pick(['Delivered', 'Processing', 'Pending', 'Pending']);
  const ORDERS = 1248;
  const dates = Array.from({ length: ORDERS }, () => recentDate(180)).sort((a, b) => b - a);
  const sold = new Map();
  const orders = dates.map((placedAt, i) => {
    const product = pick(products);
    const qty = 1 + Math.floor(rand() * 3);
    const status = i < 6 ? (i % 3 === 1 ? 'Processing' : i % 3 === 2 ? 'Pending' : 'Delivered') : statusFor(placedAt);
    if (status !== 'Cancelled') sold.set(product.id, (sold.get(product.id) || 0) + qty);
    return {
      orderNo: `#ORD-${10248 - i}`,
      customer: pick(customers)._id,
      product: product._id,
      qty,
      total: product.price * qty + 20,
      status,
      mode: rand() > 0.4 ? 'Delivery' : 'Pick up',
      placedAt,
    };
  });
  await Order.insertMany(orders);
  await Product.bulkWrite(
    products.map(p => ({ updateOne: { filter: { _id: p._id }, update: { sold: sold.get(p.id) || 0 } } })),
  );

  await Review.insertMany(
    Array.from({ length: 236 }, (_, i) => ({
      customer: pick(customers)._id,
      product: pick(products)._id,
      rating: rand() > 0.25 ? 5 : rand() > 0.5 ? 4 : 3,
      text: REVIEW_TEXT[i % REVIEW_TEXT.length],
      postedAt: recentDate(150),
    })),
  );

  console.log(`Seeded ${products.length} products, ${customers.length} customers, ${orders.length} orders, 236 reviews`);
}

export async function seedIfEmpty() {
  if (await Product.exists({})) return;
  await seed();
}

// `npm run seed` → reset demo data.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { connectDb, disconnectDb } = await import('./db.js');
  await connectDb();
  await Promise.all([Product.deleteMany({}), Customer.deleteMany({}), Order.deleteMany({}), Review.deleteMany({})]);
  await seed();
  await disconnectDb();
}
