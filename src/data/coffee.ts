import type { ImageSourcePropType } from 'react-native';
import { APP_NAME } from '../context/ThemeContext';

export type Shop = {
  id: string;
  name: string;
  rating: number;
  distance: string;
  address: string;
  image: string;
  /** Placeholder tint shown while the photo loads / when offline. */
  tint: string;
};

export type MenuCategory = 'coffee' | 'baked' | 'sandwich' | 'cakes';

export type MenuItem = {
  id: string;
  name: string;
  price: number;
  category: MenuCategory;
  /** Coffee: sleeve colour (fallback drawing + accents). */
  sleeve?: string;
  /** Coffee: bundled product photo of the cup. */
  photo?: ImageSourcePropType;
  /** Food: product photo. */
  image?: string;
};

export type ShopDetails = {
  reviews: string;
  promos: number;
  service: string;
  /** Header carousel photos (first one is the card photo). */
  gallery: string[];
};

export type Promo = { id: string; headline: string; tagline: string; body: string };

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=500&q=70&auto=format&fit=crop`;

const PHOTOS = {
  astoria: unsplash('1554118811-1e0d58224f24'),
  pourOver: unsplash('1442512595331-e89e73853f31'),
  counter: unsplash('1453614512568-c4024d13c247'),
  busy: unsplash('1525610553991-2bede1a236e2'),
  loft: unsplash('1521017432531-fbd92d768814'),
  plants: unsplash('1600093463592-8e36ae95ef56'),
  terrace: unsplash('1559925393-8be0ec4767c8'),
  neon: unsplash('1501339847302-ac426a4a7cbb'),
  window: unsplash('1445116572660-236099ec97a0'),
};

const shop = (
  id: string,
  name: string,
  rating: number,
  distance: string,
  address: string,
  image: string,
  tint: string,
): Shop => ({ id, name: `${APP_NAME} ${name}`, rating, distance, address, image, tint });

export const SHOPS: Shop[] = [
  shop('s1', 'Astoria Aromas', 4.8, '1.2 km', '350 5th Ave, New York, NY 10118, USA', PHOTOS.astoria, '#8C7462'),
  shop('s2', 'West Village Wake-Up', 4.6, '1.5 km', '285 Fulton St, New York, NY 10007, USA', PHOTOS.pourOver, '#6F6A63'),
  shop('s3', 'Upper East Espresso', 4.4, '2.0 km', '45 Rockefeller Plaza, New York, NY 10111, USA', PHOTOS.counter, '#7A6A58'),
  shop('s4', 'Manhattan Morning', 4.5, '2.3 km', '89 E 42nd St, New York, NY 10017, USA', PHOTOS.busy, '#806B57'),
  shop('s5', 'Wall Street', 4.7, '2.8 km', '200 Eastern Pkwy, Brooklyn, NY 11238, USA', PHOTOS.loft, '#5E4E44'),
  shop('s6', 'Queens', 4.8, '3.2 km', '36-01 35th Ave, Queens, NY 11106, USA', PHOTOS.plants, '#6B5A48'),
  shop('s7', 'Soho Sips', 4.9, '3.6 km', '120 Prince St, New York, NY 10012, USA', PHOTOS.terrace, '#806B57'),
  shop('s8', 'Brooklyn Brews', 4.5, '4.1 km', '1 Front St, Brooklyn, NY 11201, USA', PHOTOS.neon, '#5E4E44'),
  shop('s9', 'Bronx Brewsters', 4.9, '2.6 km', '820 Washington St, New York, NY 10014, USA', PHOTOS.window, '#7D6B58'),
  shop('s10', 'Park Avenue Pour', 4.6, '2.9 km', '1071 5th Ave, New York, NY 10128, USA', PHOTOS.counter, '#6E5E4C'),
  shop('s11', 'Greenwich Grains', 4.7, '3.2 km', '11 W 53rd St, New York, NY 10019, USA', PHOTOS.loft, '#5F5245'),
  shop('s12', 'Broadway Brews', 4.5, '3.5 km', '1 E 161st St, Bronx, NY 10451, USA', PHOTOS.busy, '#73624F'),
];

/** How many shops the home screen's horizontal list previews before "View All". */
export const HOME_SHOP_PREVIEW = 5;

/** Product photos (generated from the supplied cup photo, one sleeve colour per drink). */
const CUP_PHOTOS: Record<string, ImageSourcePropType> = {
  m1: require('../assets/images/cups/cup_m1.png'),
  m2: require('../assets/images/cups/cup_m2.png'),
  m3: require('../assets/images/cups/cup_m3.png'),
  m4: require('../assets/images/cups/cup_m4.png'),
  m5: require('../assets/images/cups/cup_m5.png'),
  m6: require('../assets/images/cups/cup_m6.png'),
  m7: require('../assets/images/cups/cup_m7.png'),
  m8: require('../assets/images/cups/cup_m8.png'),
  m9: require('../assets/images/cups/cup_m9.png'),
  m10: require('../assets/images/cups/cup_m10.png'),
  m11: require('../assets/images/cups/cup_m11.png'),
  m12: require('../assets/images/cups/cup_m12.png'),
};

/** Width / height of the cup photos. */
export const CUP_ASPECT = 1179 / 1334;

const coffee = (id: string, name: string, price: number, sleeve: string): MenuItem => ({
  id,
  name,
  price,
  sleeve,
  photo: CUP_PHOTOS[id],
  category: 'coffee',
});

const food = (
  id: string,
  category: MenuCategory,
  name: string,
  price: number,
  photo: string,
): MenuItem => ({ id, name, price, category, image: unsplash(photo) });

/** Coffee drinks (Popular Menu + home preview). */
export const MENU: MenuItem[] = [
  coffee('m1', 'Classic Brew', 3.5, '#B8754F'),
  coffee('m2', 'Minty Fresh Brew', 4.5, '#5DBE6E'),
  coffee('m3', 'Sunshine Latte', 5.5, '#D9CF6A'),
  coffee('m4', 'Blueberry Bliss', 5.5, '#6A66C9'),
  coffee('m5', 'Smoky Espresso', 4.0, '#8E8E8E'),
  coffee('m6', 'Raspberry Rose Latte', 5.5, '#B35DBA'),
  coffee('m7', 'Caramel Cloud', 4.8, '#D79B5A'),
  coffee('m8', 'Mocha Magic', 5.2, '#7B5544'),
  coffee('m9', 'Vanilla Velvet', 4.6, '#E3D3A8'),
  coffee('m10', 'Matcha Dream', 5.0, '#8DBF6A'),
  coffee('m11', 'Berry Bliss', 5.5, '#C9605E'),
  coffee('m12', 'Ocean Breeze Iced Coffee', 5.0, '#5FA9B5'),
];

/** Everything a shop sells: coffee + food. */
export const SHOP_MENU: MenuItem[] = [
  ...MENU,
  food('b1', 'baked', 'Butter Croissant', 3.2, '1555507036-ab1f4038808a'),
  food('b2', 'baked', 'Blueberry Muffin', 2.8, '1607958996333-41aef7caefaa'),
  food('b3', 'baked', 'Choco Chip Cookies', 2.5, '1499636136210-6f4ee915583e'),
  food('b4', 'baked', 'Sourdough Loaf', 4.5, '1586444248902-2f64eddc13df'),
  food('b5', 'baked', 'Rustic Rye Bread', 4.0, '1509440159596-0249088772ff'),
  food('w1', 'sandwich', 'Club Sandwich', 6.5, '1553909489-cd47e0907980'),
  food('w2', 'sandwich', 'Grilled Cheese Toastie', 5.2, '1528735602780-2552fd46c7af'),
  food('c1', 'cakes', 'Raspberry Cream Cake', 5.8, '1565958011703-44f9829ba187'),
  food('c2', 'cakes', 'Chocolate Fudge Cake', 6.2, '1578985545062-69928b1d9587'),
  food('c3', 'cakes', 'Funfetti Drip Cake', 6.0, '1621303837174-89787a7d4729'),
];

export const findMenuItem = (id: string) => SHOP_MENU.find(m => m.id === id);
/** Cup photo for a sleeve colour (e.g. notification thumbnails). */
export const cupPhotoForSleeve = (sleeve?: string) => MENU.find(m => m.sleeve === sleeve)?.photo;
export const findShop = (id: string) => SHOPS.find(s => s.id === id);

export const MENU_CATEGORIES: { key: MenuCategory; label: string }[] = [
  { key: 'coffee', label: 'Coffee' },
  { key: 'baked', label: 'Baked' },
  { key: 'sandwich', label: 'Sandwich' },
  { key: 'cakes', label: 'Cakes' },
];

const SHOP_DETAILS: Record<string, Omit<ShopDetails, 'gallery'>> = {
  s1: { reviews: '2.4k', promos: 5, service: 'Available for pick-up and delivery' },
  s2: { reviews: '1.9k', promos: 3, service: 'Available for pick-up and delivery' },
  s3: { reviews: '2.2k', promos: 2, service: 'Available for pick-up only' },
  s4: { reviews: '1.7k', promos: 4, service: 'Available for pick-up and delivery' },
  s5: { reviews: '3.1k', promos: 6, service: 'Available for pick-up and delivery' },
  s6: { reviews: '2.0k', promos: 3, service: 'Available for delivery only' },
  s7: { reviews: '4.5k', promos: 7, service: 'Available for pick-up and delivery' },
  s8: { reviews: '1.1k', promos: 2, service: 'Available for pick-up only' },
  s9: { reviews: '2.1k', promos: 3, service: 'Available for pick-up and delivery' },
  s10: { reviews: '2.8k', promos: 4, service: 'Available for pick-up and delivery' },
  s11: { reviews: '1.6k', promos: 2, service: 'Available for pick-up and delivery' },
  s12: { reviews: '1.3k', promos: 3, service: 'Available for pick-up and delivery' },
};

/** Extra details for the shop page (demo data — replace with the shop API). */
export function getShopDetails(s: Shop): ShopDetails {
  const others = [...new Set(SHOPS.map(x => x.image))].filter(img => img !== s.image);
  const start = Number(s.id.replace(/\D/g, '')) % others.length;
  const gallery = [s.image];
  for (let i = 0; gallery.length < 5; i++) {
    gallery.push(others[(start + i) % others.length]);
  }
  return {
    ...(SHOP_DETAILS[s.id] ?? { reviews: '500', promos: 1, service: 'Available for pick-up' }),
    gallery,
  };
}

/** How many menu items the home screen previews before "View All". */
export const HOME_MENU_PREVIEW = 6;

export const PROMOS: Promo[] = [
  {
    id: 'p1',
    headline: '30% OFF',
    tagline: 'Limited Time Offer!',
    body: 'Enjoy a fantastic 30% discount on all our coffee creations.',
  },
  {
    id: 'p2',
    headline: 'BUY 1 GET 1',
    tagline: 'Weekend Special!',
    body: 'Order any latte this weekend and get a second one free.',
  },
  {
    id: 'p3',
    headline: 'FREE',
    tagline: 'Delivery Day!',
    body: 'Free delivery on every order above $10, today only.',
  },
  {
    id: 'p4',
    headline: '20% OFF',
    tagline: 'Your First Order',
    body: 'New here? Enjoy 20% off your very first order with us.',
  },
  {
    id: 'p5',
    headline: 'NEW',
    tagline: 'Seasonal Menu',
    body: 'Try our new seasonal brews, crafted for the cozy months.',
  },
];

/** "$1,045.30" */
export const formatPrice = (n: number) =>
  `$${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
