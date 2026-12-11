import { APP_NAME } from '../context/ThemeContext';

/* ------------------------------------------------------------------ */
/* Addresses                                                           */
/* ------------------------------------------------------------------ */

export type Address = {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  line: string;
  note: string;
  primary: boolean;
};

/** A place the map can point at: city + street line + pin position on the map (0-1). */
export type Place = { id: string; city: string; line: string; x: number; y: number };

/** Demo places for the address map — replace with a geocoding / places API. */
export const PLACES: Place[] = [
  { id: 'pl1', city: 'New York', line: '75 9th Ave, New York, NY 10011, USA', x: 0.52, y: 0.42 },
  { id: 'pl2', city: 'New York', line: '701 7th Ave, New York, NY 10036, USA', x: 0.36, y: 0.3 },
  { id: 'pl3', city: 'New York', line: 'Liberty Island, New York, NY 10004, USA', x: 0.22, y: 0.78 },
  { id: 'pl4', city: 'New York', line: 'Central Park, New York, NY 10022, USA', x: 0.7, y: 0.18 },
  { id: 'pl5', city: 'New York', line: '350 5th Ave, New York, NY 10118, USA', x: 0.62, y: 0.56 },
  { id: 'pl6', city: 'Brooklyn', line: '1 Front St, Brooklyn, NY 11201, USA', x: 0.78, y: 0.8 },
  { id: 'pl7', city: 'Queens', line: '36-01 35th Ave, Queens, NY 11106, USA', x: 0.86, y: 0.34 },
];

export const seedAddresses = (name: string): Address[] => [
  {
    id: 'a1',
    label: 'Home',
    recipient: name,
    phone: '+1 111 467 378 399',
    line: '701 7th Ave, New York, NY 10036, USA',
    note: '',
    primary: true,
  },
  {
    id: 'a2',
    label: 'Apartment',
    recipient: name,
    phone: '+1 111 467 378 399',
    line: 'Liberty Island, New York, NY 10004, USA',
    note: '',
    primary: false,
  },
  {
    id: 'a3',
    label: "Mom's House",
    recipient: 'Jenny Wilson',
    phone: '+1 111 467 378 399',
    line: 'Central Park, New York, NY 10022, USA',
    note: '',
    primary: false,
  },
];

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

export const NOTIFICATION_SETTINGS: { key: string; label: string; on: boolean }[] = [
  { key: 'orders', label: 'Order Updates', on: true },
  { key: 'offers', label: 'Exclusive Offers', on: true },
  { key: 'releases', label: 'New Coffee Releases', on: true },
  { key: 'nearby', label: 'Nearby Shop Alerts', on: true },
  { key: 'favReminders', label: 'Reminders for Favorite Orders', on: false },
  { key: 'lowBalance', label: 'Low Balance in Wallet', on: true },
  { key: 'events', label: 'Upcoming Events', on: false },
  { key: 'weather', label: 'Weather-Based Suggestions', on: false },
  { key: 'reviews', label: 'Rate and Review Requests', on: true },
  { key: 'referral', label: 'Referral Rewards', on: false },
  { key: 'refunds', label: 'Refunds and Cancellations', on: true },
  { key: 'tips', label: 'Coffee Tips and Fun Facts', on: true },
  { key: 'appUpdates', label: 'App Updates', on: true },
];

export const SECURITY_SETTINGS: { key: string; label: string; on: boolean }[] = [
  { key: 'remember', label: 'Remember me', on: true },
  { key: 'biometric', label: 'Biometric ID', on: false },
  { key: 'faceId', label: 'Face ID', on: false },
  { key: 'sms', label: 'SMS Authenticator', on: false },
  { key: 'google', label: 'Google Authenticator', on: false },
];

export const defaults = (list: { key: string; on: boolean }[]) =>
  Object.fromEntries(list.map(s => [s.key, s.on])) as Record<string, boolean>;

export const LANGUAGES: { code: string; label: string; flag: string }[] = [
  { code: 'en-US', label: 'English (US)', flag: '🇺🇸' },
  { code: 'en-GB', label: 'English (UK)', flag: '🇬🇧' },
  { code: 'zh', label: 'Mandarin', flag: '🇨🇳' },
  { code: 'es', label: 'Spanish', flag: '🇪🇸' },
  { code: 'hi', label: 'Hindi', flag: '🇮🇳' },
  { code: 'fr', label: 'French', flag: '🇫🇷' },
  { code: 'ar', label: 'Arabic', flag: '🇦🇪' },
  { code: 'ru', label: 'Russian', flag: '🇷🇺' },
  { code: 'ja', label: 'Japanese', flag: '🇯🇵' },
  { code: 'de', label: 'German', flag: '🇩🇪' },
];

export const languageLabel = (code: string) => LANGUAGES.find(l => l.code === code)?.label ?? code;

export const GENDERS = ['Male', 'Female', 'Other', 'Prefer not to say'];

/* ------------------------------------------------------------------ */
/* Help Center & About                                                 */
/* ------------------------------------------------------------------ */

export type Faq = { q: string; a: string };

export const FAQ_TOPICS: { key: string; label: string; items: Faq[] }[] = [
  {
    key: 'general',
    label: 'General',
    items: [
      {
        q: `What is ${APP_NAME}?`,
        a: `${APP_NAME} is a vibrant coffee destination dedicated to crafting exceptional coffee experiences. We offer a wide range of premium coffee blends, beverages, and treats, all prepared with passion and expertise.`,
      },
      {
        q: `Where is ${APP_NAME} located?`,
        a: 'We have shops across New York, Brooklyn and Queens. Open the Shop tab to see the ones nearest to you.',
      },
      {
        q: `What types of coffee ${APP_NAME} serve?`,
        a: 'Espresso drinks, lattes, cold brews and seasonal specials — plus baked goods, sandwiches and cakes.',
      },
      {
        q: 'Can I customize my coffee order?',
        a: 'Yes. Pick hot or iced, choose a size, and add milk, syrup and toppings on any coffee page.',
      },
      { q: `Is Wi-Fi available in ${APP_NAME} shop?`, a: 'Yes, free Wi-Fi is available in every shop.' },
      {
        q: `Do ${APP_NAME} have a loyalty program?`,
        a: `Yes. You earn ${APP_NAME} Points on every order (100 points = $1.00) and can use them at checkout.`,
      },
    ],
  },
  {
    key: 'account',
    label: 'Account',
    items: [
      { q: 'How do I change my password?', a: 'Go to Account → Security → Change Password.' },
      { q: 'How do I update my profile?', a: 'Go to Account → Personal Info, edit your details and tap Save.' },
      { q: 'How do I delete my account?', a: 'Contact us from Account → About → Contact us and we will help you.' },
    ],
  },
  {
    key: 'orders',
    label: 'Orders',
    items: [
      { q: 'Can I cancel an order?', a: 'Yes, active orders can be cancelled from the Orders tab or the order details page.' },
      { q: 'How do I pick up my order?', a: 'Choose a pick-up time at checkout and show your order at the counter.' },
      { q: 'Do you deliver?', a: 'Yes. Choose Delivery at checkout and pick one of your saved addresses.' },
    ],
  },
  {
    key: 'payment',
    label: 'Payment',
    items: [
      { q: 'Which payment methods are supported?', a: `${APP_NAME} Wallet, PayPal, Google Pay, Apple Pay and major cards.` },
      { q: 'How do I top up my wallet?', a: 'Open the Wallet tab, tap Top Up, enter an amount and choose a method.' },
    ],
  },
  {
    key: 'coffee',
    label: 'Coffee',
    items: [
      { q: 'Do you have decaf?', a: 'Yes, any coffee can be made decaf — add it in the order notes.' },
      { q: 'Are there dairy-free options?', a: 'Yes, choose Soy or Almond milk when customising your drink.' },
    ],
  },
];

export const ABOUT_LINKS = [
  'Terms and Conditions',
  'Privacy Policy',
  'Job Vacancy',
  'Contact us',
  'Partner',
  'Accessibility',
  'Feedback',
  'Rate us',
  'Visit Our Website',
  'Follow us on Social Media',
];

/** Shown on About. Keep in sync with android versionName / iOS CFBundleShortVersionString. */
export const APP_VERSION = '1.0.0';
