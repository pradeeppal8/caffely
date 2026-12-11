import { APP_NAME } from '../context/ThemeContext';

export type NotificationIcon = 'update' | 'security' | 'payment' | 'promo';

export type AppNotification = {
  id: string;
  title: string;
  body?: string;
  createdAt: Date;
  read: boolean;
  /** Either a line icon in a circle... */
  icon?: NotificationIcon;
  /** ...or a product thumbnail (cup sleeve colour). */
  productSleeve?: string;
};

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** Today at hh:mm, shifted back `daysAgo` days. */
function at(daysAgo: number, h: number, m: number) {
  const d = new Date(Date.now() - daysAgo * DAY);
  d.setHours(h, m, 0, 0);
  return d;
}

/** Demo feed — replace with the notifications API. */
export function demoNotifications(): AppNotification[] {
  return [
    {
      id: 'n1',
      title: 'New Update Available!',
      body: `Update ${APP_NAME} and get a better coffee experience!`,
      createdAt: at(0, 9, 40),
      read: false,
      icon: 'update',
    },
    {
      id: 'n2',
      title: 'Your order "Classic Brew" is ready to be picked up!',
      createdAt: at(0, 8, 20),
      read: false,
      productSleeve: '#B8754F',
    },
    {
      id: 'n3',
      title: 'Enable 2-Factor Authentication',
      body: 'Use 2-factor authentication for multiple layers of security on your account.',
      createdAt: at(1, 14, 45),
      read: true,
      icon: 'security',
    },
    {
      id: 'n4',
      title: 'Your order "Minty Fresh Brew" is being delivered to your place!',
      createdAt: at(1, 9, 58),
      read: true,
      productSleeve: '#5DBE6E',
    },
    {
      id: 'n5',
      title: 'Multiple Payment Updates!',
      body: 'Now you can add a credit card for coffee payments.',
      createdAt: at(4, 16, 34),
      read: true,
      icon: 'payment',
    },
    {
      id: 'n6',
      title: 'Christmas & New Year Offer!',
      body: "Limited time promo to order your favorite coffee on special Christmas and New Year's days.",
      createdAt: at(4, 10, 12),
      read: true,
      icon: 'promo',
    },
  ];
}

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** "Today" / "Yesterday" / "Dec 20, 2023" */
export function dayLabel(d: Date, now = new Date()) {
  if (sameDay(d, now)) {
    return 'Today';
  }
  if (sameDay(d, new Date(now.getTime() - DAY))) {
    return 'Yesterday';
  }
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** "09:40 AM" */
export function timeLabel(d: Date) {
  const h = d.getHours();
  const hh = String(h % 12 || 12).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm} ${h < 12 ? 'AM' : 'PM'}`;
}

/** Newest first, grouped by day for a SectionList. */
export function groupByDay(items: AppNotification[]) {
  const sorted = [...items].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  const sections: { title: string; data: AppNotification[] }[] = [];
  for (const n of sorted) {
    const title = dayLabel(n.createdAt);
    const last = sections[sections.length - 1];
    if (last && last.title === title) {
      last.data.push(n);
    } else {
      sections.push({ title, data: [n] });
    }
  }
  return sections;
}
