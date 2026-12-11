/** Demo courier assigned to delivery orders (replace with the dispatch API). */
export const DRIVER = {
  name: 'Rayford Chenail',
  initials: 'RC',
  phone: '+1-202-555-0161',
  rating: 4.8,
  lifetimeRating: 4.9,
  orders: 627,
  years: 5,
  memberSince: 'July 25, 2020',
  vehicle: 'Yamaha MX King',
  plate: 'HSW 4736 XK',
  /** Avatar background (lavender, like the design). */
  color: '#A79CF5',
};

export const TIP_AMOUNTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** Mood choices after delivery (emoji + label for screen readers). */
export const MOODS: { emoji: string; label: string }[] = [
  { emoji: '😍', label: 'Love it' },
  { emoji: '😀', label: 'Happy' },
  { emoji: '😎', label: 'Cool' },
  { emoji: '😆', label: 'Delighted' },
  { emoji: '😖', label: 'Upset' },
  { emoji: '😮', label: 'Surprised' },
  { emoji: '😢', label: 'Sad' },
  { emoji: '😵‍💫', label: 'Confused' },
  { emoji: '😭', label: 'Crying' },
  { emoji: '😌', label: 'Relieved' },
  { emoji: '😟', label: 'Worried' },
  { emoji: '😡', label: 'Angry' },
];

/** Points granted for a delivered order. */
export const DELIVERY_POINTS = 25;
