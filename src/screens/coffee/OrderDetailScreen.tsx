import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Clock, MapPin, Store, Truck } from 'lucide-react-native';
import ScreenHeader from '../../components/coffee/ScreenHeader';
import PillButton from '../../components/auth/PillButton';
import { OrderLines, PricingRows } from '../../components/commerce/OrderParts';
import { ActionRow, Badge, Card, CardTitle, CopyKV, KV, Rule } from '../../components/commerce/Ui';
import { APP_NAME, useAppTheme } from '../../context/ThemeContext';
import { useStore } from '../../context/StoreContext';
import { findShop, formatPrice } from '../../data/coffee';
import { clockLabel, dayWithDate } from '../../data/orderMath';
import { formatDate } from '../../data/rewards';
import { confirmCancel, openTracking } from './orderActions';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'OrderDetail'>;

export default function OrderDetailScreen({ navigation, route }: Props) {
  const { colors, isDark } = useAppTheme();
  const { orders, cancelOrder, setOrderRemind } = useStore();
  const order = orders.find(o => o.id === route.params.orderId);

  if (!order) {
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Order Details" onBack={() => navigation.goBack()} />
        <Text style={[styles.missing, { color: colors.textMuted }]}>Order not found.</Text>
      </SafeAreaView>
    );
  }

  const shop = findShop(order.shopId);
  const active = order.status === 'active';
  const isPickup = order.mode === 'pickup';
  const pickupAt = order.pickup?.kind === 'later' ? order.pickup.at : null;

  const status =
    order.status === 'canceled' ? (
      <Badge label="Canceled" tone="danger" />
    ) : (
      <Badge label="Paid" tone="solid" />
    );

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <ScreenHeader title="Order Details" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card>
          {isPickup ? (
            <>
              <ActionRow
                icon={<Clock size={20} color={colors.text} />}
                title={pickupAt ? `Pick up at ${clockLabel(pickupAt)}` : 'Pick up now'}
                subtitle={pickupAt ? dayWithDate(pickupAt) : 'Estimated ready in 15 mins'}
              />
              <Rule />
              <Text style={[styles.caption, { color: colors.textMuted }]}>Take your order at:</Text>
              <ActionRow icon={<Store size={20} color={colors.text} />} title={shop?.name ?? ''} subtitle={shop?.address} />
            </>
          ) : (
            <>
              <Text style={[styles.caption, { color: colors.textMuted }]}>Your order is delivered from:</Text>
              <ActionRow icon={<Store size={20} color={colors.text} />} title={shop?.name ?? ''} subtitle={shop?.address} />
              <Rule />
              <Text style={[styles.caption, { color: colors.textMuted }]}>To your address:</Text>
              <ActionRow icon={<MapPin size={20} color={colors.text} />} title="Home" subtitle={order.deliveryAddress} />
            </>
          )}
        </Card>

        <Card style={styles.gap}>
          <CardTitle>Order Details</CardTitle>
          <OrderLines lines={order.lines} />
        </Card>

        {!isPickup ? (
          <Card style={styles.gap}>
            <CardTitle>Delivery</CardTitle>
            <View style={styles.courier}>
              <View style={[styles.courierIcon, { backgroundColor: colors.primary }]}>
                <Truck size={18} color="#FFFFFF" />
              </View>
              <Text style={[styles.courierName, { color: colors.text }]}>{APP_NAME} Courier</Text>
            </View>
          </Card>
        ) : null}

        <Card style={styles.gap}>
          <CardTitle>Payment Details</CardTitle>
          <PricingRows pricing={order.pricing} />
        </Card>

        <Card style={styles.gap}>
          <CardTitle>Transaction Details</CardTitle>
          <KV label="Amount" value={formatPrice(order.pricing.total)} />
          <KV label="Payment Method" value={order.paymentLabel} />
          <KV label="Status" right={status} />
          <KV label="Date" value={formatDate(order.createdAt)} />
          <KV label="Time" value={clockLabel(order.createdAt)} />
          <CopyKV label="Order ID" value={order.id} />
          <CopyKV label="Transaction ID" value={order.transactionId} />
          <CopyKV label="Reference ID" value={order.referenceId} />
        </Card>

        {active && isPickup ? (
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
      </ScrollView>

      {active ? (
        <View style={[styles.footer, { borderTopColor: colors.divider }]}>
          {!isPickup ? <PillButton title="Track Driver" onPress={() => openTracking(navigation, order.id)} /> : null}
          <PillButton
            title="Cancel Order"
            variant="ghost"
            onPress={() => confirmCancel(() => cancelOrder(order.id))}
          />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 24, paddingBottom: 24 },
  gap: { marginTop: 16 },
  caption: { fontSize: 13, marginBottom: 10 },
  courier: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  courierIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  courierName: { fontSize: 15, fontWeight: '800' },
  remind: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  remindText: { fontSize: 15, fontWeight: '600' },
  footer: { borderTopWidth: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12, gap: 12 },
  missing: { textAlign: 'center', marginTop: 80, fontSize: 15 },
});
