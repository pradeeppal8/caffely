export const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export const orderDate = (d: string) =>
  new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** Coffee photo for a menu item (falls back to the product's own image). */
const PHOTOS: Record<string, string> = {
  'classic brew': 'p-black',
  'minty fresh brew': 'gallery-1',
  'sunshine latte': '../home/cappuccino',
  'blueberry bliss': 'p-iced2',
  'smoky espresso': '../home/espresso',
  'raspberry rose latte': 'p-latte2',
  'caramel cloud': 'p-iced',
  'mocha magic': '../home/chai-latte',
  'vanilla velvet': '../home/macchiato',
  'matcha dream': 'gallery-9',
  'berry bliss': 'gallery-5',
  'ocean breeze iced coffee': 'gallery-3',
};
export const productPhoto = (name: string, fallback: string) => {
  const key = PHOTOS[name.toLowerCase()];
  return key ? `/images/photos/${key}.jpg` : fallback;
};
