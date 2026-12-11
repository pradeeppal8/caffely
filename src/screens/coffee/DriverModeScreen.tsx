import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, StatusBar, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Bike, MessageCircle, Phone, Video, WifiOff } from 'lucide-react-native';
import ScreenHeader from '../../components/coffee/ScreenHeader';
import { Card } from '../../components/commerce/Ui';
import { useAppTheme } from '../../context/ThemeContext';
import { useCalls } from '../../context/CallContext';
import { SERVER_URL } from '../../config';
import { getSocket, RoomSummary } from '../../services/realtime';
import type { RootStackParamList } from '../../navigation/types';

const clock = (t: number) => {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

/**
 * Turns this phone into the delivery driver's app (demo of the driver side).
 * Lists every delivery conversation on the server; chat and call the customer.
 */
export default function DriverModeScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'DriverMode'>) {
  const { colors, isDark } = useAppTheme();
  const { driverMode, setDriverMode, startCall } = useCalls();
  const [rooms, setRooms] = useState<RoomSummary[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!driverMode) {
      setRooms([]);
      return;
    }
    const s = getSocket('driver');
    const load = () => {
      setConnected(true);
      s.emit('rooms:list', null, (list: RoomSummary[]) => setRooms(list));
    };
    const onUpdate = (r: RoomSummary) =>
      setRooms(list => [r, ...list.filter(x => x.id !== r.id)].sort((a, b) => b.updatedAt - a.updatedAt));
    const onDisconnect = () => setConnected(false);
    if (s.connected) {
      load();
    }
    s.on('connect', load);
    s.on('disconnect', onDisconnect);
    s.on('rooms:update', onUpdate);
    return () => {
      s.off('connect', load);
      s.off('disconnect', onDisconnect);
      s.off('rooms:update', onUpdate);
    };
  }, [driverMode]);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <ScreenHeader title="Driver Mode" onBack={() => navigation.goBack()} />
      <View style={styles.content}>
        <Card>
          <View style={styles.toggleRow}>
            <Bike size={24} color={colors.primary} />
            <View style={styles.flex}>
              <Text style={[styles.toggleTitle, { color: colors.text }]}>I'm the driver on this phone</Text>
              <Text style={[styles.toggleSub, { color: colors.textMuted }]}>
                Receive customer chats and calls for deliveries.
              </Text>
            </View>
            <Switch
              value={driverMode}
              onValueChange={setDriverMode}
              trackColor={{ true: colors.primary, false: colors.dotInactive }}
              thumbColor="#FFFFFF"
            />
          </View>
        </Card>

        {driverMode && !connected ? (
          <View style={[styles.offline, { backgroundColor: colors.surface }]}>
            <WifiOff size={16} color={colors.danger} />
            <Text style={[styles.offlineText, { color: colors.textMuted }]}>Connecting to {SERVER_URL}…</Text>
          </View>
        ) : null}
      </View>

      <FlatList
        data={rooms}
        keyExtractor={r => r.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Card>
            <Pressable
              onPress={() =>
                navigation.navigate('Chat', { roomId: item.id, role: 'driver', peerName: item.customerName, title: item.title })
              }
              accessibilityRole="button">
              <Text style={[styles.name, { color: colors.text }]}>{item.customerName}</Text>
              <Text style={[styles.title, { color: colors.textMuted }]} numberOfLines={1}>
                {item.title}
              </Text>
              {item.last ? (
                <Text style={[styles.last, { color: colors.text }]} numberOfLines={1}>
                  {item.last.from === 'driver' ? 'You: ' : ''}
                  {item.last.image ? '📷 Photo' : item.last.text} · {clock(item.last.at)}
                </Text>
              ) : null}
            </Pressable>
            <View style={styles.actions}>
              <Pressable
                onPress={() =>
                  navigation.navigate('Chat', { roomId: item.id, role: 'driver', peerName: item.customerName, title: item.title })
                }
                style={[styles.action, { borderColor: colors.primary }]}
                accessibilityLabel={`Chat with ${item.customerName}`}>
                <MessageCircle size={20} color={colors.primary} />
              </Pressable>
              <Pressable
                onPress={() => startCall({ roomId: item.id, role: 'driver', video: false, peerName: item.customerName })}
                style={[styles.action, { borderColor: colors.primary }]}
                accessibilityLabel={`Call ${item.customerName}`}>
                <Phone size={20} color={colors.primary} />
              </Pressable>
              <Pressable
                onPress={() => startCall({ roomId: item.id, role: 'driver', video: true, peerName: item.customerName })}
                style={[styles.action, { borderColor: colors.primary }]}
                accessibilityLabel={`Video call ${item.customerName}`}>
                <Video size={20} color={colors.primary} />
              </Pressable>
            </View>
          </Card>
        )}
        ListEmptyComponent={
          driverMode ? (
            <Text style={[styles.empty, { color: colors.textMuted }]}>
              No deliveries yet. On the customer phone, open an active Delivery order and tap Track Driver.
            </Text>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  content: { paddingHorizontal: 24, gap: 12 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  toggleTitle: { fontSize: 16, fontWeight: '800' },
  toggleSub: { fontSize: 12, marginTop: 4 },
  offline: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 12 },
  offlineText: { flex: 1, fontSize: 12 },
  list: { padding: 24, gap: 14 },
  name: { fontSize: 17, fontWeight: '800' },
  title: { fontSize: 12, marginTop: 4 },
  last: { fontSize: 14, marginTop: 10 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 14 },
  action: { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', fontSize: 14, lineHeight: 21, marginTop: 40, paddingHorizontal: 20 },
});
