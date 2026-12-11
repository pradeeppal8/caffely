// Mock data — replace with your API responses.

export type Prayer = { name: string; begins: string; jamaah?: string };

export const prayers: Prayer[] = [
  { name: 'Fajr', begins: '05:15', jamaah: '05:45' },
  { name: 'Sunrise', begins: '06:58' },
  { name: 'Dhuhr', begins: '12:20', jamaah: '13:00' },
  { name: 'Asr', begins: '14:45', jamaah: '15:15' },
  { name: 'Maghrib', begins: '16:42', jamaah: '16:47' },
  { name: 'Isha', begins: '18:15', jamaah: '19:30' },
];

export const jumuah = { name: "Jumu'ah", begins: '13:15' };

export type Campaign = {
  id: string;
  title: string;
  description: string;
  raised: number;
  goal: number;
  donors: number;
  daysLeft: number;
  image: string;
  badge?: string;
};

export const campaigns: Campaign[] = [
  {
    id: 'c1',
    title: 'Masjid Extension',
    description: 'A new prayer hall, wudu facilities and a classroom for our growing community.',
    raised: 18400,
    goal: 25000,
    donors: 214,
    daysLeft: 12,
    image: 'https://picsum.photos/seed/masjid-build/800/500',
    badge: 'Featured',
  },
  {
    id: 'c2',
    title: 'Winter Warmth Appeal',
    description: 'Blankets, coats and hot meals for families in need this winter.',
    raised: 6250,
    goal: 10000,
    donors: 96,
    daysLeft: 20,
    image: 'https://picsum.photos/seed/winter-appeal/800/500',
    badge: 'Urgent',
  },
  {
    id: 'c3',
    title: 'Madrasah Books Fund',
    description: "Qur'an and Islamic studies books for every student in our weekend school.",
    raised: 2100,
    goal: 3500,
    donors: 48,
    daysLeft: 30,
    image: 'https://picsum.photos/seed/madrasah-books/800/500',
  },
];

export type TodayItem = {
  id: string;
  time: string;
  suffix: string;
  title: string;
  subtitle: string;
  live?: boolean;
};

export const today: TodayItem[] = [
  { id: 't1', time: '2:45', suffix: 'PM', title: 'Tafsir Class', subtitle: 'Main hall · Sh. Yusuf', live: true },
  { id: 't2', time: '5:30', suffix: 'PM', title: 'Youth Halaqah', subtitle: 'Aged 13–18 · Youth room' },
  { id: 't3', time: '7:45', suffix: 'PM', title: "Qur'an Circle", subtitle: 'Brothers & sisters · Library' },
];

export const programme = {
  title: "Qur'an Reading Programme",
  subtitle: '30 Oct – 28 Nov · 6pm – 7pm',
  progress: 0.46,
};

export type EventItem = {
  id: string;
  title: string;
  tag: string;
  tagColor: string;
  tagBg: string;
  date: string;
  time: string;
  image: string;
};

export const events: EventItem[] = [
  {
    id: 'e1',
    title: '10K Run for Palestine',
    tag: 'Charity',
    tagColor: '#1B5A41',
    tagBg: '#D6EEE1',
    date: 'Sat 2 Nov',
    time: '9am – 1pm',
    image: 'https://picsum.photos/seed/charity-run/300/300',
  },
  {
    id: 'e2',
    title: 'Community Clean Up',
    tag: 'Volunteering',
    tagColor: '#1E5BA8',
    tagBg: '#DDE9F8',
    date: 'Sun 3 Nov',
    time: '10am – 2pm',
    image: 'https://picsum.photos/seed/clean-up/300/300',
  },
  {
    id: 'e3',
    title: 'Guest Speaker Evening',
    tag: 'Lecture',
    tagColor: '#8A5A00',
    tagBg: '#FBF1D6',
    date: 'Fri 8 Nov',
    time: '7pm – 9pm',
    image: 'https://picsum.photos/seed/lecture-night/300/300',
  },
  {
    id: 'e4',
    title: 'Manchester Marathon for Gaza',
    tag: 'Sport',
    tagColor: '#7A3E9D',
    tagBg: '#EFE3F6',
    date: 'Sun 10 Nov',
    time: '8am – 3pm',
    image: 'https://picsum.photos/seed/marathon-run/300/300',
  },
];

export const notice = {
  title: 'Car park closed for resurfacing',
  body: "Please use the overflow car park on Bury New Road for Jumu'ah.",
};
