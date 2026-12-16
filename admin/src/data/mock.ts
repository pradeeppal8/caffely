/**
 * Demo data for the admin panel. Replace these with API calls when the backend is ready —
 * every page reads from here, so it's the single place to swap.
 */

export type OrderStatus = 'Delivered' | 'Processing' | 'Out for Delivery' | 'Pending' | 'Cancelled';

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  sold: number;
  image: string;
  active: boolean;
};

export type Order = {
  id: string;
  customer: string;
  productId: string;
  qty: number;
  total: number;
  status: OrderStatus;
  mode: 'Delivery' | 'Pick up';
  date: Date;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  orders: number;
  spent: number;
  joined: Date;
  status: 'Active' | 'Blocked';
};

export type Review = {
  id: string;
  customer: string;
  productId: string;
  rating: number;
  text: string;
  date: Date;
};

// Deterministic pseudo-random numbers so the demo looks the same on every load.
let seed = 20261215;
const rand = () => {
  seed = (seed * 48271) % 2147483647;
  return seed / 2147483647;
};
const pick = <T,>(list: T[]) => list[Math.floor(rand() * list.length)];

const img = (n: number) => `/images/cups/cup_m${n}.png`;

export const PRODUCTS: Product[] = [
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
].map(([name, category, price], i) => ({
  id: `P${String(i + 1).padStart(3, '0')}`,
  name: name as string,
  category: category as string,
  price: price as number,
  stock: Math.round(20 + rand() * 180),
  sold: Math.round(150 + rand() * 1100),
  image: img(i + 1),
  active: i !== 6,
}));

export const findProduct = (id: string) => PRODUCTS.find(p => p.id === id);

export const CATEGORIES = ['Coffee', 'Latte', 'Espresso', 'Specials', 'Iced', 'Tea'].map(name => ({
  name,
  products: PRODUCTS.filter(p => p.category === name).length,
  image: PRODUCTS.find(p => p.category === name)?.image ?? img(1),
}));

const FIRST = ['Aarav', 'Diya', 'Kabir', 'Ananya', 'Rohan', 'Isha', 'Vivaan', 'Meera', 'Arjun', 'Sara', 'Aditya', 'Nisha', 'Karan', 'Pooja', 'Rahul', 'Tara'];
const LAST = ['Sharma', 'Verma', 'Patel', 'Gupta', 'Singh', 'Mehta', 'Iyer', 'Reddy', 'Nair', 'Kapoor', 'Joshi', 'Das'];

export const CUSTOMERS: Customer[] = Array.from({ length: 48 }, (_, i) => {
  const first = FIRST[i % FIRST.length];
  const last = LAST[(i * 7) % LAST.length];
  const orders = Math.round(1 + rand() * 40);
  return {
    id: `C${String(1001 + i)}`,
    name: `${first} ${last}`,
    email: `${first}.${last}${i}@mail.com`.toLowerCase(),
    phone: `+91 9${Math.floor(100000000 + rand() * 899999999)}`,
    orders,
    spent: Math.round(orders * (220 + rand() * 260)),
    joined: new Date(2026, Math.floor(rand() * 12), 1 + Math.floor(rand() * 27)),
    status: rand() > 0.94 ? 'Blocked' : 'Active',
  };
});

const STATUSES: OrderStatus[] = ['Delivered', 'Delivered', 'Delivered', 'Processing', 'Pending', 'Cancelled'];
const NOW = new Date(2026, 11, 31, 10, 24);

export const ORDERS: Order[] = Array.from({ length: 64 }, (_, i) => {
  const product = PRODUCTS[i === 0 ? 2 : Math.floor(rand() * PRODUCTS.length)];
  const qty = 1 + Math.floor(rand() * 3);
  const date = new Date(NOW.getTime() - i * (3.2 + rand() * 6) * 3600_000);
  return {
    id: `#ORD-${10248 - i}`,
    customer: pick(CUSTOMERS).name,
    productId: product.id,
    qty,
    total: product.price * qty + 20,
    status: i < 4 ? (['Delivered', 'Processing', 'Delivered', 'Pending'] as OrderStatus[])[i] : pick(STATUSES),
    mode: rand() > 0.4 ? 'Delivery' : 'Pick up',
    date,
  };
});

const REVIEW_TEXT = [
  'Perfect balance, not too sweet. My daily go-to!',
  'Delivery was quick and the coffee was still hot.',
  'Loved the latte art and the packaging.',
  'A bit too strong for me, but great quality beans.',
  'Best iced coffee in town, hands down.',
  'Friendly driver and the order was exactly right.',
  'Good, but I wish there were more oat-milk options.',
];

export const REVIEWS: Review[] = Array.from({ length: 18 }, (_, i) => ({
  id: `R${i + 1}`,
  customer: pick(CUSTOMERS).name,
  productId: pick(PRODUCTS).id,
  rating: rand() > 0.25 ? 5 : rand() > 0.5 ? 4 : 3,
  text: REVIEW_TEXT[i % REVIEW_TEXT.length],
  date: new Date(NOW.getTime() - i * 19 * 3600_000),
}));

export const BOOKINGS = Array.from({ length: 14 }, (_, i) => ({
  id: `BK-${3201 + i}`,
  customer: pick(CUSTOMERS).name,
  shop: pick(['Caffely Astoria Aromas', 'Caffely West Village', 'Caffely Upper East', 'Caffely Wall Street']),
  guests: 1 + Math.floor(rand() * 6),
  date: new Date(2027, 0, 1 + Math.floor(i / 2), 9 + (i % 9), i % 2 ? 30 : 0),
  status: pick(['Confirmed', 'Confirmed', 'Pending', 'Cancelled'] as const),
}));

export const OFFERS = [
  { code: 'FIRST20', title: '20% Off First Order', detail: 'New customers only', used: 412, limit: 1000, active: true },
  { code: 'BOGO', title: 'Buy 1 Get 1 Latte', detail: 'Weekends only', used: 268, limit: 500, active: true },
  { code: 'FREEDEL', title: 'Free Delivery', detail: 'Orders above ₹299', used: 931, limit: 2000, active: true },
  { code: 'MOCHA15', title: '15% Off Mocha Magic', detail: 'Ends Jan 15', used: 77, limit: 300, active: false },
];

export const NOTIFICATIONS = [
  { id: 1, title: 'New order #ORD-10248', body: 'Latte Coffee × 1 · Delivery', time: '2 min ago', read: false },
  { id: 2, title: 'Low stock: Caramel Cloud', body: 'Only 12 cups left in inventory', time: '1 hour ago', read: false },
  { id: 3, title: 'New 5★ review', body: '“Best iced coffee in town, hands down.”', time: '3 hours ago', read: false },
  { id: 4, title: 'Payout sent', body: '₹1,24,500 transferred to your bank', time: 'Yesterday', read: true },
  { id: 5, title: 'Driver Rayford is online', body: 'Ready for deliveries in Manhattan', time: 'Yesterday', read: true },
];

/** Daily sales for the overview chart (₹ hundreds), ending Dec 31. */
export function salesSeries(days: number) {
  const out: { day: string; sales: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(2026, 11, 31 - i);
    const t = (days - i) / days;
    const wave = Math.sin(t * Math.PI * 5) * 420 + Math.sin(t * 17) * 160;
    out.push({
      day: d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      sales: Math.max(400, Math.round(1100 + t * 2600 + wave)),
    });
  }
  return out;
}

export const CUSTOMER_GROWTH = [
  { month: 'Jul', value: 2100 },
  { month: 'Aug', value: 2800 },
  { month: 'Sep', value: 3200 },
  { month: 'Oct', value: 3900 },
  { month: 'Nov', value: 4200 },
  { month: 'Dec', value: 4800 },
];

export const SPARKS = {
  orders: [8, 11, 9, 13, 10, 12, 9, 14, 12, 16, 15, 19],
  customers: [10, 9, 12, 11, 13, 10, 14, 12, 15, 13, 16, 18],
  revenue: [12, 10, 13, 11, 12, 10, 13, 12, 14, 12, 15, 16],
  reviews: [9, 11, 10, 12, 9, 13, 11, 12, 14, 12, 15, 17],
};

export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
export const shortDate = (d: Date) =>
  `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
