import React, { createContext, useContext, useMemo, useState } from 'react';
import { AppNotification, demoNotifications } from '../data/notifications';

type NotificationsState = {
  items: AppNotification[];
  /** How many are still unread (badge on the Home bell). */
  unread: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
};

const NotificationsContext = createContext<NotificationsState | null>(null);

/** Notification feed shared by the Home bell badge and the Notifications screen. */
export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState(demoNotifications);
  const value = useMemo<NotificationsState>(
    () => ({
      items,
      unread: items.filter(n => !n.read).length,
      markRead: id => setItems(list => list.map(n => (n.id === id ? { ...n, read: true } : n))),
      markAllRead: () => setItems(list => list.map(n => ({ ...n, read: true }))),
    }),
    [items],
  );
  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) {
    throw new Error('useNotifications must be used inside NotificationsProvider');
  }
  return ctx;
}
