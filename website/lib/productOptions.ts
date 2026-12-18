/**
 * Drink options on the product page and what they add to the price (₹).
 * The backend (backend/src/publicRoutes.js → OPTION_PRICES) has the same table and is the one
 * that really charges — keep both in sync.
 */
export type DrinkOptions = { size: string; milk: string; sweetness: string; colour?: string };

/** Takeaway-cup colours (product page "Colour"): each has its own cup picture. No extra price. */
export const CUP_COLOURS = [
  { name: 'Kraft Brown', hex: '#AB6635', image: '/images/cups/cup_m1.png' },
  { name: 'Green', hex: '#41A152', image: '/images/cups/cup_m2.png' },
  { name: 'Yellow', hex: '#CABC38', image: '/images/cups/cup_m3.png' },
  { name: 'Blue', hex: '#443FB2', image: '/images/cups/cup_m4.png' },
  { name: 'Grey', hex: '#717171', image: '/images/cups/cup_m5.png' },
  { name: 'Purple', hex: '#95429C', image: '/images/cups/cup_m6.png' },
  { name: 'Orange', hex: '#C37D30', image: '/images/cups/cup_m7.png' },
  { name: 'Mocha', hex: '#624436', image: '/images/cups/cup_m8.png' },
  { name: 'Sand', hex: '#CFB46B', image: '/images/cups/cup_m9.png' },
  { name: 'Lime', hex: '#6EA647', image: '/images/cups/cup_m10.png' },
  { name: 'Red', hex: '#B03D3B', image: '/images/cups/cup_m11.png' },
  { name: 'Teal', hex: '#468B96', image: '/images/cups/cup_m12.png' },
];
/** The cup colour a product comes in (its own cup picture), or the first colour. */
export const defaultColour = (image: string) => CUP_COLOURS.find(c => c.image === image)?.name ?? CUP_COLOURS[0].name;

export const OPTION_GROUPS: { key: keyof DrinkOptions; label: string; choices: { value: string; extra: number }[] }[] = [
  {
    key: 'size',
    label: 'Size',
    choices: [
      { value: 'Regular (300ml)', extra: -30 },
      { value: 'Medium (400ml)', extra: 0 },
      { value: 'Large (500ml)', extra: 40 },
    ],
  },
  {
    key: 'milk',
    label: 'Milk Type',
    choices: [
      { value: 'Whole Milk', extra: 0 },
      { value: 'Oat Milk', extra: 40 },
      { value: 'Almond Milk', extra: 40 },
    ],
  },
  {
    key: 'sweetness',
    label: 'Sweetness',
    choices: [
      { value: 'Standard', extra: 0 },
      { value: 'Less Sweet', extra: 0 },
      { value: 'Extra Sweet', extra: 0 },
    ],
  },
];

export const DEFAULT_OPTIONS: DrinkOptions = { size: 'Medium (400ml)', milk: 'Whole Milk', sweetness: 'Standard' };

/** Extra price for the chosen options (₹). */
export const optionsExtra = (o: DrinkOptions) =>
  OPTION_GROUPS.reduce((sum, g) => sum + (g.choices.find(c => c.value === o[g.key])?.extra ?? 0), 0);

/** "Large (500ml) · Oat Milk · Less Sweet" */
export const optionsLabel = (o: DrinkOptions) =>
  [...OPTION_GROUPS.map(g => o[g.key]), o.colour ? `${o.colour} cup` : ''].filter(Boolean).join(' · ');
