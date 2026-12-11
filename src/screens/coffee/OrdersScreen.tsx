import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StatusBar, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { ChevronRight, ClipboardList, Search, Store, X } from 'lucide-react-native';
import CoffeeLogo from '../../components/auth/CoffeeLogo';
import PillButton from '../../components/auth/PillButton';
import { ItemThumb } from '../../components/commerce/OrderParts';
import { Badge, Card, Rule, Segmented } from '../../components/commerce/Ui';
import { useAppTheme } from '../../context/ThemeContext';
import { Order, OrderStatus, useStore } from '../../context/StoreContext';
import { findMenuItem, findShop, formatPrice } from '../../data/coffee';
import { formatDateTime } from '../../data/rewards';
import { confirmCancel, openTracking } from './orderActions';

const TABS: { key: OrderStatus; label: string }[] = [
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
  { key: 'canceled', label: 'Canceled' },
];

export function orderTitle(o: Order) {
  const first = findMenuItem(o.lines[0]?.itemId ?? '')?.name ?? 'Order';
  const more = o.lines.length - 1;
  return more > 0 ? `${first} + ${more} more` : first;
}

function OrderCard({ order }: { order: Order }) {
  const { colors } = useAppTheme();
  const navigation = useNavigation();
  const { cancelOrder, setOrderRemind } = useStore();
  const shop = findShop(order.shopId);
  const active = order.status === 'active';

  return (
    <Card>
      <Pressable
        onPress={() => navigation.navigate('OrderDetail', { orderId: order.id })}
        style={styles.cardTop}
        accessibilityRole="button">
        <ItemThumb itemId={order.lines[0]?.itemId ?? 'm1'} size={84} />
        <View style={styles.flex}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {orderTitle(order)}
          </Text>
          <View style={styles.shopRow}>
            <Store size={13} color={colors.textMuted} />
            <Text style={[styles.shop, { color: colors.textMuted }]} numberOfLines={1}>
              {shop?.name}
            </Text>
          </View>
          <View style={styles.badges}>
            <Badge label={order.mode === 'pickup' ? 'Pick up' : 'Delivery'} />
            {order.status === 'canceled' ? <Badge label="Canceled" tone="danger" /> : null}
            {order.status === 'completed' ? <Badge label="Completed" tone="solid" /> : null}
          </View>
        </View>
        <ChevronRight size={22} color={colors.text} />
      </Pressable>

      {active ? <Rule /> : null}
      {active && order.mode === 'pickup' ? (
        <View style={styles.remind}>
          <Text style={[styles.remindText, { color: colors.text }]}>Remind me 30 minutes earlier</Text>
          <Switch
            value={order.remind}
            onValueChange={v => setOrderRemind(order.id, v)}
            trackColor={{ true: colors.primary, false: colors.dotInactive }}
            thumbColor="#FFFFFF"
          />
        </View>
      ) : null}
      {active && order.mode === 'delivery' ? (
        <View style={styles.actions}>
          <PillButton
            title="Cancel Order"
            variant="ghost"
            onPress={() => confirmCancel(() => cancelOrder(order.id))}
            style={styles.actionBtn}
          />
          <PillButton title="Track Driver" onPress={() => openTracking(navigation, order.id)} style={styles.actionBtn} />
        </View>
      ) : null}
      {!active ? (
        <Text style={[styles.meta, { color: colors.textMuted }]}>
          {formatDateTime(order.createdAt)} · {formatPrice(order.pricing.total)}
        </Text>
      ) : null}
    </Card>
  );
}

export default function OrdersScreen() {
  const { colors, isDark } = useAppTheme();
  const { orders } = useStore();
  const [tab, setTab] = useState<OrderStatus>('active');
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders
      .filter(o => o.status === tab)
      .filter(o => !q || `${orderTitle(o)} ${findShop(o.shopId)?.name ?? ''}`.toLowerCase().includes(q));
  }, [orders, tab, query]);

  return (
    <SafeAreaView edges={['top']} style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <View style={styles.header}>
        {searching ? (
          <View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
            <Search size={18} color={colors.placeholder} />
            <TextInput
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder="Search orders"
              placeholderTextColor={colors.placeholder}
              selectionColor={colors.primary}
              style={[styles.searchInput, { color: colors.text }]}
            />
            <Pressable
              onPress={() => {
                setSearching(false);
                setQuery('');
              }}
              hitSlop={10}
              accessibilityLabel="Close search">
              <X size={18} color={colors.text} />
            </Pressable>
          </View>
        ) : (
          <>
            <CoffeeLogo size={28} color={colors.primary} />
            <Text style={[styles.title, { color: colors.text }]}>Orders</Text>
            <Pressable onPress={() => setSearching(true)} hitSlop={12} accessibilityLabel="Search orders">
              <Search size={24} color={colors.text} />
            </Pressable>
          </>
        )}
      </View>

      <Segmented options={TABS} value={tab} onChange={setTab} style={styles.tabs} />

      <FlatList
        data={list}
        keyExtractor={o => o.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => <OrderCard order={item} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <ClipboardList size={44} color={colors.primary} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No {tab} orders</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
    minHeight: 64,
  },
  title: { fontSize: 22, fontWeight: '800' },
  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    gap: 10,
  },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: 0 },
  tabs: { marginHorizontal: 24 },
  list: { padding: 24, gap: 16, flexGrow: 1 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  name: { fontSize: 17, fontWeight: '800' },
  shopRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  shop: { fontSize: 12, flexShrink: 1 },
  badges: { flexDirection: 'row', gap: 8, marginTop: 10 },
  remind: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  remindText: { fontSize: 15, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 12 },
  actionBtn: { flex: 1, height: 48, paddingHorizontal: 12 },
  meta: { fontSize: 12, marginTop: 12 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyTitle: { fontSize: 18, fontWeight: '800', marginTop: 14 },
});
