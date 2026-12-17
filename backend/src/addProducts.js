/**
 * Adds 50 more menu items (Coffee, Latte, Espresso, Tea, Iced, Specials).
 *
 *   npm run products:add                      → local database (or MONGODB_URI from .env)
 *   npm run products:add -- "<MongoDB URI>"   → that database (e.g. the live Atlas one)
 *
 * Safe to run again: items that already exist (same name) are skipped.
 */
import mongoose from 'mongoose';
import { config } from './config.js';
import { LOCAL_PORT } from './db.js';

// [name, category, price ₹]
export const MORE_PRODUCTS = [
  ['Americano', 'Coffee', 179],
  ['South Indian Filter Coffee', 'Coffee', 149],
  ['Hazelnut Brew', 'Coffee', 259],
  ['Irish Cream Coffee', 'Coffee', 289],
  ['Cinnamon Roast', 'Coffee', 239],
  ['Honey Oat Coffee', 'Coffee', 269],
  ['Dark Roast Classic', 'Coffee', 199],
  ['Coconut Coffee', 'Coffee', 279],
  ['Maple Pecan Brew', 'Coffee', 299],
  ['Caramel Latte', 'Latte', 289],
  ['Hazelnut Latte', 'Latte', 299],
  ['Vanilla Bean Latte', 'Latte', 289],
  ['Spanish Latte', 'Latte', 319],
  ['Lavender Latte', 'Latte', 329],
  ['Pumpkin Spice Latte', 'Latte', 339],
  ['Rose Pistachio Latte', 'Latte', 349],
  ['Oat Milk Latte', 'Latte', 309],
  ['Turmeric Golden Latte', 'Latte', 279],
  ['Doppio', 'Espresso', 169],
  ['Ristretto', 'Espresso', 159],
  ['Macchiato', 'Espresso', 189],
  ['Cortado', 'Espresso', 209],
  ['Flat White', 'Espresso', 239],
  ['Affogato', 'Espresso', 279],
  ['Espresso Con Panna', 'Espresso', 199],
  ['Lungo', 'Espresso', 179],
  ['Masala Chai', 'Tea', 129],
  ['Ginger Lemon Tea', 'Tea', 139],
  ['Earl Grey', 'Tea', 159],
  ['Green Jasmine Tea', 'Tea', 149],
  ['Kashmiri Kahwa', 'Tea', 189],
  ['Chamomile Honey Tea', 'Tea', 169],
  ['Hibiscus Berry Tea', 'Tea', 179],
  ['Thai Milk Tea', 'Tea', 199],
  ['Iced Americano', 'Iced', 199],
  ['Cold Brew', 'Iced', 249],
  ['Vietnamese Iced Coffee', 'Iced', 269],
  ['Iced Mocha', 'Iced', 289],
  ['Iced Caramel Macchiato', 'Iced', 309],
  ['Peach Iced Tea', 'Iced', 179],
  ['Nitro Cold Brew', 'Iced', 299],
  ['Classic Frappé', 'Iced', 279],
  ['Iced Hazelnut Latte', 'Iced', 299],
  ['Tiramisu Latte', 'Specials', 359],
  ['Nutella Mocha', 'Specials', 349],
  ['Salted Caramel Frappé', 'Specials', 339],
  ['Cookies & Cream Frappé', 'Specials', 339],
  ['Biscoff Latte', 'Specials', 369],
  ['Mint Mocha', 'Specials', 319],
  ['Honey Lavender Cold Foam', 'Specials', 349],
];

const uri = process.argv[2] || config.mongoUri || `mongodb://127.0.0.1:${LOCAL_PORT}/caffely`;
const conn = await mongoose.createConnection(uri).asPromise();
try {
  const col = conn.db.collection('products');
  const existing = await col.find({}, { projection: { name: 1, code: 1 } }).toArray();
  const names = new Set(existing.map(p => p.name.toLowerCase()));
  let next = existing.reduce((m, p) => Math.max(m, parseInt(String(p.code).replace(/\D/g, ''), 10) || 0), 0);
  let seedNo = 4242;
  const rand = () => (seedNo = (seedNo * 48271) % 2147483647) / 2147483647;
  const now = new Date();
  const docs = MORE_PRODUCTS.filter(([name]) => !names.has(name.toLowerCase())).map(([name, category, price], i) => ({
    code: `P${String(++next).padStart(3, '0')}`,
    name,
    category,
    price,
    stock: Math.round(30 + rand() * 170),
    sold: 0,
    image: `/images/cups/cup_m${(i % 12) + 1}.png`,
    active: true,
    createdAt: now,
    updatedAt: now,
  }));
  if (docs.length) await col.insertMany(docs);
  console.log(`${docs.length} products added (${MORE_PRODUCTS.length - docs.length} already there) → ${await col.countDocuments()} in total`);
} finally {
  await conn.close();
}
