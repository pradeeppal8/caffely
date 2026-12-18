import mongoose from 'mongoose';

const { Schema, model } = mongoose;

/** Clean JSON for the API: `id` instead of `_id`, no `__v`. */
const toJSON = {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    delete ret._id;
    return ret;
  },
};
const opts = { timestamps: true, toJSON };

export const ORDER_STATUSES = ['Pending', 'Processing', 'Out for Delivery', 'Delivered', 'Cancelled'];
/** Statuses that still need work (counted as "open" orders). */
export const OPEN_STATUSES = ['Pending', 'Processing', 'Out for Delivery'];

const adminSchema = new Schema(
  {
    name: { type: String, default: 'Admin' },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, default: 'Super Admin' },
  },
  {
    ...opts,
    toJSON: {
      ...toJSON,
      transform: (_d, ret) => {
        delete ret._id;
        delete ret.passwordHash;
        return ret;
      },
    },
  },
);

const productSchema = new Schema(
  {
    code: { type: String, required: true, unique: true }, // P001
    name: { type: String, required: true, trim: true, maxlength: 80 },
    category: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    sold: { type: Number, default: 0, min: 0 },
    image: { type: String, default: '/images/cups/cup_m1.png' },
    active: { type: Boolean, default: true },
    // Stars shown on the website (admin → Products). null = average of the product's reviews.
    rating: { type: Number, min: 1, max: 5, default: null },
  },
  opts,
);
productSchema.index({ name: 'text' });

const customerSchema = new Schema(
  {
    code: { type: String, required: true, unique: true }, // C1001
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: '' },
    status: { type: String, enum: ['Active', 'Blocked'], default: 'Active' },
    joinedAt: { type: Date, default: Date.now },
    // Website account (optional — app / guest customers have none). Never sent to clients.
    passwordHash: { type: String, select: false },
    // My Account page (website)
    dob: { type: String, default: '' }, // DD/MM/YYYY
    addresses: [
      {
        label: { type: String, trim: true, maxlength: 30 },
        line: { type: String, trim: true, maxlength: 200 },
        isDefault: { type: Boolean, default: false },
      },
    ],
    // Saved payment methods: only a label — never card numbers (card brand + last 4, or a UPI id).
    payments: [
      {
        type: { type: String, enum: ['card', 'upi'] },
        brand: { type: String, trim: true, maxlength: 20 },
        last4: { type: String, match: /^\d{4}$/ },
        upi: { type: String, trim: true, maxlength: 60 },
        isDefault: { type: Boolean, default: false },
      },
    ],
  },
  {
    ...opts,
    toJSON: {
      ...toJSON,
      transform: (_d, ret) => {
        delete ret._id;
        delete ret.passwordHash;
        return ret;
      },
    },
  },
);
customerSchema.index({ email: 1 });

const orderSchema = new Schema(
  {
    orderNo: { type: String, required: true, unique: true }, // #ORD-10248
    customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    qty: { type: Number, required: true, min: 1 },
    total: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ORDER_STATUSES, default: 'Pending' },
    mode: { type: String, enum: ['Delivery', 'Pick up'], default: 'Delivery' },
    placedAt: { type: Date, default: Date.now, index: true },
    // 'app' = Caffely mobile app, 'web' = website (product/qty above = first line / total cups).
    source: { type: String, enum: ['demo', 'app', 'web'], default: 'demo' },
    appOrderId: { type: String, unique: true, sparse: true },
    items: [
      {
        _id: false,
        product: { type: Schema.Types.ObjectId, ref: 'Product' },
        name: String,
        qty: Number,
        price: Number,
        options: String,
      },
    ],
    deliveryAddress: { type: String, default: '' },
    payment: { type: String, default: '' },
    // Coupon used on the website (e.g. BREWCLUB10) and the ₹ it took off the total.
    coupon: { type: String, default: '' },
    discount: { type: Number, default: 0, min: 0 },
    // When each status was reached (order tracking on the website).
    statusHistory: [{ _id: false, status: String, at: Date }],
  },
  opts,
);

const reviewSchema = new Schema(
  {
    customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    text: { type: String, default: '' },
    postedAt: { type: Date, default: Date.now, index: true },
  },
  opts,
);

/** Table reservations from the website. */
const bookingSchema = new Schema(
  {
    code: { type: String, required: true, unique: true }, // BK-3201
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: '' },
    date: { type: String, required: true }, // YYYY-MM-DD
    time: { type: String, required: true }, // HH:MM
    people: { type: Number, required: true, min: 1, max: 20 },
    request: { type: String, default: '', maxlength: 500 },
    status: { type: String, enum: ['Pending', 'Confirmed', 'Cancelled'], default: 'Pending' },
  },
  opts,
);

/** Contact form messages and newsletter sign-ups from the website. */
const messageSchema = new Schema(
  {
    kind: { type: String, enum: ['contact', 'subscribe'], required: true },
    name: { type: String, default: '', maxlength: 80 },
    email: { type: String, required: true, lowercase: true, trim: true },
    message: { type: String, default: '', maxlength: 2000 },
  },
  opts,
);

export const Booking = model('Booking', bookingSchema);
export const Message = model('Message', messageSchema);

/** App-wide settings (one document, key 'app'). */
const settingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    themeColor: { type: String, default: '#00B265', match: /^#[0-9a-fA-F]{6}$/ },
    // Website background (header, hero, footer, menu drawer…).
    webBackground: { type: String, default: '#0C3A2C', match: /^#[0-9a-fA-F]{6}$/ },
    // Mobile app background (screens, cards). '' = the app's own light / dark colours.
    appBackground: { type: String, default: '', match: /^(#[0-9a-fA-F]{6})?$/ },
    // Website branding (admin → Settings → Branding). Images are kept as data URLs (small files);
    // the website loads them from /api/public/logo/:kind. '' = use the built-in Caffely logo.
    headerLogo: { type: String, default: '', select: false },
    footerLogo: { type: String, default: '', select: false },
    favicon: { type: String, default: '', select: false },
    logoStyle: { type: String, enum: ['image', 'image-name', 'default'], default: 'image' },
    // Changes whenever a logo changes → new image URLs (browsers re-download them).
    brandingVersion: { type: Number, default: 0 },
  },
  opts,
);

export const DEFAULT_THEME_COLOR = '#00B265'; // the mobile app's own green
export const DEFAULT_WEB_BACKGROUND = '#0C3A2C'; // the website design's dark green
export const Setting = model('Setting', settingSchema);
export const Admin = model('Admin', adminSchema);
export const Product = model('Product', productSchema);
export const Customer = model('Customer', customerSchema);
export const Order = model('Order', orderSchema);
export const Review = model('Review', reviewSchema);
