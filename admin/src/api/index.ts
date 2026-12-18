/**
 * Typed calls to the Caffely API (backend/src/routes.js). Pages only talk to the server through here.
 */
import { http } from './client';

export type OrderStatus = 'Pending' | 'Processing' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
export const ORDER_STATUSES: OrderStatus[] = ['Pending', 'Processing', 'Out for Delivery', 'Delivered', 'Cancelled'];

export type AdminUser = { id: string; name: string; email: string; role: string };

export type Product = {
  id: string;
  code: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  sold: number;
  image: string;
  active: boolean;
  /** Stars on the website (1–5); null = average of the product's reviews. */
  rating?: number | null;
};

export type Customer = {
  id: string;
  code: string;
  name: string;
  email: string;
  phone: string;
  status: 'Active' | 'Blocked';
  joinedAt: string;
  orders: number;
  spent: number;
};

export type Order = {
  id: string;
  orderNo: string;
  customer: { id: string; name: string; email: string; phone?: string } | null;
  product: { id: string; name: string; image: string; code: string; price: number } | null;
  qty: number;
  total: number;
  status: OrderStatus;
  mode: 'Delivery' | 'Pick up';
  placedAt: string;
  /** 'app' = Caffely mobile app, 'web' = Caffely website. */
  source?: 'demo' | 'app' | 'web';
  items?: { name: string; qty: number; price: number; options?: string }[];
  deliveryAddress?: string;
  payment?: string;
};

export type OrderSummary = {
  counts: Record<OrderStatus, number>;
  open: number;
  latest: { id: string; orderNo: string; placedAt: string; source: string; customer: string } | null;
};

export type Review = {
  id: string;
  customer: { id: string; name: string } | null;
  product: { id: string; name: string; image: string } | null;
  rating: number;
  text: string;
  postedAt: string;
};

/** Colours used by the mobile app / website (admin → Settings). */
export type AppSettings = {
  /** Accent: mobile app + website buttons and highlights. */
  themeColor: string;
  /** Website header, hero, footer background. */
  webBackground: string;
  /** Mobile app background (screens, cards); '' = the app's own light / dark colours. */
  appBackground: string;
  /** Website logos (image URLs relative to the API, null = built-in logo) + logo style. */
  branding: Branding;
};

export type LogoStyle = 'image' | 'image-name' | 'default';
export type Branding = {
  logoStyle: LogoStyle;
  headerLogo: string | null;
  footerLogo: string | null;
  favicon: string | null;
};
/** What to change: a data URL = new image, null = delete it. */
export type BrandingUpdate = {
  headerLogo?: string | null;
  footerLogo?: string | null;
  favicon?: string | null;
  logoStyle?: LogoStyle;
};

export type Booking = {
  id: string;
  code: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  people: number;
  request: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled';
  createdAt: string;
};

export type Category ={ name: string; products: number; image: string };
export type Paged<T> = { items: T[]; total: number; page: number; pages: number };

type Stat = { value: number; change: number; spark: number[] };
export type Dashboard = {
  stats: { orders: Stat; customers: Stat; revenue: Stat; reviews: Stat };
  sales: { days: number; total: number; change: number; series: { date: string; sales: number }[] };
  recentOrders: Order[];
  topProducts: Product[];
  customerGrowth: { month: string; value: number }[];
  openOrders: number;
};

export const api = {
  login: (email: string, password: string) =>
    http.post<{ token: string; user: AdminUser }>('/auth/login', { email, password }).then(r => r.data),
  me: () => http.get<{ user: AdminUser }>('/auth/me').then(r => r.data.user),

  dashboard: (days: number) => http.get<Dashboard>('/dashboard', { params: { days } }).then(r => r.data),

  orders: (params: { q?: string; status?: string; page?: number; limit?: number }) =>
    http.get<Paged<Order>>('/orders', { params }).then(r => r.data),
  orderSummary: () => http.get<OrderSummary>('/orders/summary').then(r => r.data),
  setOrderStatus: (id: string, status: OrderStatus) =>
    http.patch<Order>(`/orders/${id}/status`, { status }).then(r => r.data),

  products: (params: { q?: string; category?: string }) =>
    http.get<{ items: Product[]; total: number }>('/products', { params }).then(r => r.data),
  createProduct: (data: Pick<Product, 'name' | 'category' | 'price'> & Partial<Product>) =>
    http.post<Product>('/products', data).then(r => r.data),
  updateProduct: (id: string, data: Partial<Product>) => http.patch<Product>(`/products/${id}`, data).then(r => r.data),
  categories: () => http.get<{ items: Category[] }>('/categories').then(r => r.data.items),

  customers: (params: { q?: string; page?: number; limit?: number }) =>
    http.get<Paged<Customer>>('/customers', { params }).then(r => r.data),
  setCustomerStatus: (id: string, status: Customer['status']) =>
    http.patch<Customer>(`/customers/${id}`, { status }).then(r => r.data),

  bookings: () => http.get<{ items: Booking[] }>('/bookings').then(r => r.data.items),
  setBookingStatus: (id: string, status: Booking['status']) =>
    http.patch<Booking>(`/bookings/${id}`, { status }).then(r => r.data),

  settings: () => http.get<AppSettings>('/settings').then(r => r.data),
  saveSettings: (data: Partial<Omit<AppSettings, 'branding'>>) => http.put<AppSettings>('/settings', data).then(r => r.data),
  saveBranding: (data: BrandingUpdate) => http.put<Branding>('/settings/branding', data).then(r => r.data),
  /** Full URL of an uploaded logo (the API returns it relative to its base URL). */
  logoUrl: (path: string | null) => (path ? `${http.defaults.baseURL}${path}` : null),

  reviews: () => http.get<{ items: Review[]; total: number; average: number }>('/reviews').then(r => r.data),
};
