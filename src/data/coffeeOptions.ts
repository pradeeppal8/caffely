export type Temperature = 'hot' | 'iced';
export type SizeKey = 'tall' | 'grande' | 'venti';

export type AddOn = { id: string; name: string; price: number };

export type AddOnGroup = {
  key: 'milk' | 'syrup' | 'topping';
  title: string;
  /** Max selections in this group. */
  max: number;
  options: AddOn[];
};

export const TEMPERATURES: { key: Temperature; label: string }[] = [
  { key: 'hot', label: 'Hot' },
  { key: 'iced', label: 'Iced' },
];

export const SIZES: { key: SizeKey; label: string; price: number }[] = [
  { key: 'tall', label: 'Tall', price: 0 },
  { key: 'grande', label: 'Grande', price: 0.5 },
  { key: 'venti', label: 'Venti', price: 1 },
];

export const ADD_ON_GROUPS: AddOnGroup[] = [
  {
    key: 'milk',
    title: 'Milk',
    max: 1,
    options: [
      { id: 'whole', name: 'Whole Milk', price: 1 },
      { id: 'skim', name: 'Skim Milk', price: 0.5 },
      { id: 'soy', name: 'Soy Milk', price: 0.5 },
      { id: 'almond', name: 'Almond Milk', price: 1 },
    ],
  },
  {
    key: 'syrup',
    title: 'Syrup',
    max: 1,
    options: [
      { id: 'aren', name: 'Aren', price: 1 },
      { id: 'caramel', name: 'Caramel', price: 1 },
      { id: 'hazelnut', name: 'Hazelnut', price: 1 },
      { id: 'pandan', name: 'Pandan', price: 1 },
      { id: 'irish', name: 'Irish', price: 1 },
      { id: 'pecan', name: 'Pecan', price: 1 },
      { id: 'manuka', name: 'Manuka Honey', price: 1 },
      { id: 'vanilla', name: 'Vanilla', price: 1 },
    ],
  },
  {
    key: 'topping',
    title: 'Topping',
    max: 1,
    options: [
      { id: 'cinnamon', name: 'Cinnamon', price: 0.5 },
      { id: 'nutmeg', name: 'Nutmeg', price: 0.5 },
      { id: 'cocoa', name: 'Cocoa Powder', price: 0.5 },
      { id: 'crumble', name: 'Crumble', price: 0.5 },
      { id: 'seasalt', name: 'Sea Salt Cream', price: 0.5 },
      { id: 'milo', name: 'Milo Powder', price: 0.5 },
      { id: 'caramelsauce', name: 'Caramel Sauce', price: 0.5 },
    ],
  },
];

export const formatAddOn = (n: number) => `+ $${n.toFixed(2)}`;
