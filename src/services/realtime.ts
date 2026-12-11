import { io, Socket } from 'socket.io-client';
import { SERVER_URL } from '../config';

export type Role = 'customer' | 'driver';

export type ChatMessage = {
  id: string;
  from: Role;
  text?: string;
  /** data: URI of a photo. */
  image?: string;
  at: number;
};

export type RoomSummary = {
  id: string;
  title: string;
  customerName: string;
  updatedAt: number;
  last: ChatMessage | null;
};

/** One socket per role (a phone can switch to Driver Mode). */
const sockets: Partial<Record<Role, Socket>> = {};

export function getSocket(role: Role): Socket {
  let s = sockets[role];
  if (!s) {
    s = io(SERVER_URL, {
      auth: { role },
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
    });
    sockets[role] = s;
  }
  if (!s.connected) {
    s.connect();
  }
  return s;
}

/** Chat room for an order's delivery. */
export const deliveryRoomId = (orderId: string) => `delivery-${orderId}`;

export const newMessageId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
