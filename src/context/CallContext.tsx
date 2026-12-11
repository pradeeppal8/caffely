import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import InCallManager from 'react-native-incall-manager';
import { Phone, PhoneOff, Video } from 'lucide-react-native';
import { useAppTheme } from './ThemeContext';
import { useApp } from './AppContext';
import { useStore } from './StoreContext';
import { DRIVER } from '../data/driver';
import { findShop } from '../data/coffee';
import { deliveryRoomId, getSocket, Role, RoomSummary } from '../services/realtime';
import { navigationRef } from '../navigation/navigationRef';

type Invite = { roomId: string; callId: string; video: boolean; name?: string };
type Incoming = Invite & { role: Role; callerName: string };

type CallState = {
  /** This phone also acts as the delivery driver (Account -> Driver Mode). */
  driverMode: boolean;
  setDriverMode: (on: boolean) => void;
  /** Start an outgoing voice/video call in a room. */
  startCall: (p: { roomId: string; role: Role; video: boolean; peerName: string }) => void;
};

const CallContext = createContext<CallState | null>(null);

const newCallId = () => `call-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export function CallProvider({ children }: { children: React.ReactNode }) {
  const { colors } = useAppTheme();
  const { profile } = useApp();
  const { orders } = useStore();
  const [driverMode, setDriverMode] = useState(false);
  const [incoming, setIncoming] = useState<Incoming | null>(null);
  const customerName = `${profile.firstName} ${profile.lastName}`.trim();

  // Customer: stay in the chat room of every active delivery so the driver can reach us.
  const activeDeliveries = useMemo(
    () => orders.filter(o => o.mode === 'delivery' && o.status === 'active'),
    [orders],
  );

  useEffect(() => {
    // In Driver Mode this phone is the driver — leave customer rooms so it never rings itself.
    if (activeDeliveries.length === 0 || driverMode) {
      return;
    }
    const s = getSocket('customer');
    const joinAll = () =>
      activeDeliveries.forEach(o =>
        s.emit('room:join', {
          roomId: deliveryRoomId(o.id),
          title: `${o.id} · ${findShop(o.shopId)?.name ?? ''}`,
          customerName,
        }),
      );
    joinAll();
    s.on('connect', joinAll); // re-join after reconnects
    const onInvite = (p: Invite) =>
      setIncoming({ ...p, role: 'customer', callerName: DRIVER.name });
    s.on('call:invite', onInvite);
    return () => {
      s.off('connect', joinAll);
      s.off('call:invite', onInvite);
      activeDeliveries.forEach(o => s.emit('room:leave', { roomId: deliveryRoomId(o.id) }));
    };
  }, [activeDeliveries, customerName, driverMode]);

  // Driver: join every delivery room and ring on customer calls.
  useEffect(() => {
    if (!driverMode) {
      return;
    }
    const s = getSocket('driver');
    const join = (r: RoomSummary) => s.emit('room:join', { roomId: r.id });
    const joinAll = () => s.emit('rooms:list', null, (list: RoomSummary[]) => list.forEach(join));
    joinAll();
    s.on('connect', joinAll);
    s.on('rooms:update', join);
    const onInvite = (p: Invite) =>
      setIncoming({ ...p, role: 'driver', callerName: p.name ?? 'Customer' });
    s.on('call:invite', onInvite);
    return () => {
      s.off('connect', joinAll);
      s.off('rooms:update', join);
      s.off('call:invite', onInvite);
    };
  }, [driverMode]);

  // Ring while an invite is pending; stop if the caller hangs up first.
  useEffect(() => {
    if (!incoming) {
      return;
    }
    try {
      InCallManager.startRingtone('_DEFAULT_', [0, 500, 1000], 'default', 30);
    } catch {}
    const s = getSocket(incoming.role);
    const onEnd = (p: { callId: string }) => p.callId === incoming.callId && setIncoming(null);
    s.on('call:end', onEnd);
    return () => {
      s.off('call:end', onEnd);
      try {
        InCallManager.stopRingtone();
      } catch {}
    };
  }, [incoming]);

  const accept = () => {
    if (!incoming || !navigationRef.isReady()) {
      return;
    }
    const call = incoming;
    setIncoming(null);
    navigationRef.navigate('Call', {
      roomId: call.roomId,
      role: call.role,
      video: call.video,
      incoming: true,
      callId: call.callId,
      peerName: call.callerName,
    });
  };

  const decline = () => {
    if (incoming) {
      getSocket(incoming.role).emit('call:decline', { roomId: incoming.roomId, callId: incoming.callId });
    }
    setIncoming(null);
  };

  const startCall = useCallback<CallState['startCall']>(p => {
    if (!navigationRef.isReady()) {
      return;
    }
    navigationRef.navigate('Call', { ...p, incoming: false, callId: newCallId() });
  }, []);

  const value = useMemo(() => ({ driverMode, setDriverMode, startCall }), [driverMode, startCall]);

  return (
    <CallContext.Provider value={value}>
      {children}
      <Modal visible={!!incoming} transparent animationType="fade" onRequestClose={decline}>
        <View style={styles.backdrop}>
          <View style={[styles.card, { backgroundColor: colors.dialog }]}>
            <View style={[styles.avatar, { backgroundColor: DRIVER.color }]}>
              <Text style={styles.avatarText}>
                {(incoming?.callerName ?? '?')
                  .split(/\s+/)
                  .map(w => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </Text>
            </View>
            <Text style={[styles.name, { color: colors.text }]}>{incoming?.callerName}</Text>
            <View style={styles.kindRow}>
              {incoming?.video ? <Video size={16} color={colors.textMuted} /> : <Phone size={16} color={colors.textMuted} />}
              <Text style={[styles.kind, { color: colors.textMuted }]}>
                Incoming {incoming?.video ? 'video' : 'voice'} call…
              </Text>
            </View>
            <View style={styles.actions}>
              <Pressable onPress={decline} style={[styles.btn, styles.decline]} accessibilityLabel="Decline call">
                <PhoneOff size={26} color="#FFFFFF" />
              </Pressable>
              <Pressable onPress={accept} style={[styles.btn, { backgroundColor: colors.primary }]} accessibilityLabel="Accept call">
                {incoming?.video ? <Video size={26} color="#FFFFFF" /> : <Phone size={26} color="#FFFFFF" />}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </CallContext.Provider>
  );
}

export function useCalls() {
  const ctx = useContext(CallContext);
  if (!ctx) {
    throw new Error('useCalls must be used inside CallProvider');
  }
  return ctx;
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', alignItems: 'center', justifyContent: 'center', padding: 40 },
  card: { width: '100%', maxWidth: 340, borderRadius: 28, alignItems: 'center', padding: 28 },
  avatar: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#FFFFFF', fontSize: 32, fontWeight: '900' },
  name: { fontSize: 22, fontWeight: '800', marginTop: 18 },
  kindRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  kind: { fontSize: 14 },
  actions: { flexDirection: 'row', gap: 40, marginTop: 28 },
  btn: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  decline: { backgroundColor: '#F75555' },
});
