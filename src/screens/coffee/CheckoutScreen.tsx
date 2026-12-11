import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StatusBar, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ChevronRight,
  Clock,
  Coins,
  CreditCard,
  MapPin,
  Plus,
  ShoppingBag,
  SquareCheck,
  Store,
  TicketPercent,
} from 'lucide-react-native';
import ScreenHeader from '../../components/coffee/ScreenHeader';
import PillButton from '../../components/auth/PillButton';
import SuccessModal from '../../components/auth/SuccessModal';
import PaymentIcon from '../../components/commerce/PaymentIcon';
import TimeWheel from '../../components/commerce/TimeWheel';
import { OrderLines, PricingRows } from '../../components/commerce/OrderParts';
import { ActionRow, Card, CardTitle, Rule, Segmented, Sheet } from '../../components/commerce/Ui';
import { useAppTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import { useStore } from '../../context/StoreContext';
import { findShop, formatPrice } from '../../data/coffee';
import { clockLabel, computePricing, dayWithDate, FulfilmentMode, PickupTime } from '../../data/orderMath';
import { POINTS_PER_DOLLAR, VOUCHERS } from '../../data/rewards';
import { SUCCESS_REDIRECT_MS } from '../auth/authShared';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Checkout'>;

const MODES: { key: FulfilmentMode; label: string }[] = [
  { key: 'pickup', label: 'Pick up' },
  { key: 'delivery', label: 'Delivery' },
];

const READY_IN_MIN = 15;

function pickupText(p: PickupTime | null) {
  if (!p) {
    return { title: 'Choose pick up time', sub: 'Take order directly at the shop' };
  }
  if (p.kind === 'now') {
    return { title: 'Pick up now', sub: `Estimated ready in ${READY_IN_MIN} mins` };
  }
  return { title: `Pick up at ${clockLabel(p.at)}`, sub: dayWithDate(p.at) };
}

/** Earliest allowed pick-up time, rounded up to the next 5 minutes. */
function earliestPickup() {
  const d = new Date(Date.now() + READY_IN_MIN * 60000);
  d.setSeconds(0, 0);
  d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5);
  return d;
}

export default function CheckoutScreen({ navigation }: Props) {
  const { colors, isDark } = useAppTheme();
  const { profile } = useApp();
  const { basket, checkout, setCheckout, pointsBalance, removeLine, placeOrder, findPayment, primaryAddress } =
    useStore();

  const [pickupSheet, setPickupSheet] = useState(false);
  const [timeSheet, setTimeSheet] = useState(false);
  const [pickupChoice, setPickupChoice] = useState<'now' | 'later'>('now');
  const [wheel, setWheel] = useState(() => {
    const d = earliestPickup();
    return { h: d.getHours(), m: d.getMinutes() };
  });
  const [placedId, setPlacedId] = useState<string | null>(null);

  const shop = basket.shopId ? findShop(basket.shopId) : undefined;
  const voucher = VOUCHERS.find(v => v.id === checkout.voucherId) ?? null;
  const pricing = useMemo(
    () =>
      computePricing({
        lines: basket.lines,
        mode: checkout.mode,
        voucher,
        usePoints: checkout.usePoints,
        pointsBalance,
      }),
    [basket.lines, checkout.mode, voucher, checkout.usePoints, pointsBalance],
  );
  const payment = findPayment(checkout.paymentId);
  const pickup = pickupText(checkout.pickup);
  const deliveryAddress = primaryAddress?.line ?? (profile.address || 'Add your address');

  const openPickup = () => {
    setPickupChoice(checkout.pickup?.kind ?? 'now');
    setPickupSheet(true);
  };

  const confirmPickup = () => {
    if (pickupChoice === 'now') {
      setCheckout({ pickup: { kind: 'now' } });
      setPickupSheet(false);
    } else {
      setPickupSheet(false);
      setTimeSheet(true);
    }
  };

  const setTime = () => {
    const at = new Date();
    at.setHours(wheel.h, wheel.m, 0, 0);
    // A time that has already passed today means tomorrow.
    if (at.getTime() < Date.now() + READY_IN_MIN * 60000) {
      at.setDate(at.getDate() + 1);
    }
    setCheckout({ pickup: { kind: 'later', at } });
    setTimeSheet(false);
  };

  const submit = () => {
    const result = placeOrder(deliveryAddress);
    if (!result.ok) {
      Alert.alert('Cannot place order', result.error);
      return;
    }
    setPlacedId(result.orderId);
    setTimeout(() => {
      navigation.reset({
        index: 1,
        routes: [
          { name: 'CoffeeMain', params: { screen: 'Orders' } },
          { name: 'OrderDetail', params: { orderId: result.orderId } },
        ],
      });
    }, SUCCESS_REDIRECT_MS);
  };

  // Order placed: the basket is already empty, so show only the success popup
  // (otherwise the totals behind it would briefly read $0.00).
  if (placedId) {
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Checkout" onBack={() => {}} />
        <SuccessModal
          visible
          icon="check"
          title="Order Successful!"
          message={'Your order has been placed.\nYou will be directed to your order.'}
        />
      </SafeAreaView>
    );
  }

  if (basket.lines.length === 0) {
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Checkout" onBack={() => navigation.goBack()} />
        <View style={styles.empty}>
          <ShoppingBag size={44} color={colors.primary} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>Your basket is empty</Text>
          <PillButton title="Browse Shops" onPress={() => navigation.navigate('NearbyShops')} style={styles.emptyBtn} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <ScreenHeader title="Checkout" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Segmented options={MODES} value={checkout.mode} onChange={mode => setCheckout({ mode })} />

        {/* where / when */}
        <Card style={styles.gap}>
          {checkout.mode === 'pickup' ? (
            <>
              <ActionRow
                icon={<Clock size={20} color={colors.text} />}
                title={pickup.title}
                subtitle={pickup.sub}
                onPress={openPickup}
              />
              <Rule />
              <Text style={[styles.caption, { color: colors.textMuted }]}>Take your order at:</Text>
              <ActionRow
                icon={<Store size={20} color={colors.text} />}
                title={shop?.name ?? ''}
                subtitle={shop?.address}
              />
              <View style={styles.distance}>
                <MapPin size={13} color={colors.primary} />
                <Text style={[styles.distanceText, { color: colors.textMuted }]}>
                  {shop?.distance} from your location
                </Text>
              </View>
            </>
          ) : (
            <>
              <Text style={[styles.caption, { color: colors.textMuted }]}>Your order is delivered from:</Text>
              <ActionRow icon={<Store size={20} color={colors.text} />} title={shop?.name ?? ''} subtitle={shop?.address} />
              <Rule />
              <Text style={[styles.caption, { color: colors.textMuted }]}>To your address:</Text>
              <ActionRow
                icon={<MapPin size={20} color={colors.text} />}
                title={primaryAddress?.label ?? 'Home'}
                subtitle={deliveryAddress}
                onPress={() => navigation.navigate('SavedAddress')}
              />
            </>
          )}
        </Card>

        {/* items */}
        <Card style={styles.gap}>
          <CardTitle
            right={
              <Pressable
                onPress={() => navigation.navigate('ShopDetail', { shopId: basket.shopId ?? 's1' })}
                style={[styles.addMore, { borderColor: colors.primary }]}
                accessibilityRole="button">
                <Plus size={14} color={colors.primary} strokeWidth={3} />
                <Text style={[styles.addMoreText, { color: colors.primary }]}>Add more</Text>
              </Pressable>
            }>
            Order Details
          </CardTitle>
          <OrderLines
            lines={basket.lines}
            onEdit={lineId => {
              const line = basket.lines.find(l => l.lineId === lineId);
              if (line) {
                navigation.navigate('ProductDetail', { itemId: line.itemId, lineId });
              }
            }}
            onRemove={lineId =>
              Alert.alert('Remove item?', undefined, [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Remove', style: 'destructive', onPress: () => removeLine(lineId) },
              ])
            }
          />
        </Card>

        {/* discounts */}
        <Card style={styles.gap}>
          <CardTitle>Order Discount</CardTitle>
          <ActionRow
            icon={<TicketPercent size={20} color={colors.text} />}
            title={voucher ? voucher.title : 'Use Vouchers'}
            subtitle={
              voucher
                ? pricing.discount > 0
                  ? `${voucher.percent}% off · - ${formatPrice(pricing.discount)}`
                  : `Needs a minimum of ${formatPrice(voucher.minTransaction)}`
                : 'Save orders with promos'
            }
            onPress={() => navigation.navigate('VouchersAvailable')}
          />
          <Rule />
          <ActionRow
            icon={<Coins size={20} color={colors.text} />}
            title={`${pointsBalance} Points`}
            subtitle={`${POINTS_PER_DOLLAR} points equals $1.00`}
            right={
              <Switch
                value={checkout.usePoints}
                onValueChange={usePoints => setCheckout({ usePoints })}
                disabled={pointsBalance <= 0}
                trackColor={{ true: colors.primary, false: colors.dotInactive }}
                thumbColor="#FFFFFF"
                accessibilityLabel="Use points"
              />
            }
          />
        </Card>

        {/* payment method */}
        <Card style={styles.gap}>
          <CardTitle>Payment Method</CardTitle>
          <ActionRow
            icon={payment ? <PaymentIcon kind={payment.kind} size={42} /> : <CreditCard size={20} color={colors.text} />}
            title={payment ? payment.label : 'Choose Payment'}
            subtitle={payment ? payment.short : 'Choose your payment method'}
            onPress={() => navigation.navigate('ChoosePayment')}
          />
        </Card>

        {/* totals */}
        <Card style={styles.gap}>
          <CardTitle>Payment Details</CardTitle>
          <PricingRows pricing={pricing} />
        </Card>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: colors.divider }]}>
        <PillButton title="Place Order" onPress={submit} disabled={!checkout.paymentId || !!placedId} />
      </View>

      {/* pick up time: now / later */}
      <Sheet
        visible={pickupSheet}
        title="Choose pick up time"
        onClose={() => setPickupSheet(false)}
        footer={<PillButton title="Confirm" onPress={confirmPickup} />}>
        {(
          [
            { key: 'now', Icon: SquareCheck, title: 'Pick up now', sub: `Estimated ready in ${READY_IN_MIN} mins.` },
            { key: 'later', Icon: Clock, title: 'Pick up later', sub: 'Set your pick up time.' },
          ] as const
        ).map(o => {
          const active = pickupChoice === o.key;
          return (
            <Pressable
              key={o.key}
              onPress={() => setPickupChoice(o.key)}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              style={[
                styles.option,
                { backgroundColor: colors.surface, borderColor: active ? colors.primary : colors.border },
              ]}>
              <View style={[styles.optionIcon, { borderColor: colors.border }]}>
                <o.Icon size={20} color={colors.text} />
              </View>
              <View style={styles.flex}>
                <Text style={[styles.optionTitle, { color: colors.text }]}>{o.title}</Text>
                <Text style={[styles.optionSub, { color: colors.textMuted }]}>{o.sub}</Text>
              </View>
              {o.key === 'later' ? <ChevronRight size={20} color={colors.text} /> : null}
            </Pressable>
          );
        })}
      </Sheet>

      {/* pick up time: exact time */}
      <Sheet
        visible={timeSheet}
        title="Set your pick up time"
        onClose={() => setTimeSheet(false)}
        footer={<PillButton title="Set Time" onPress={setTime} />}>
        <Text style={[styles.today, { color: colors.text }]}>{dayWithDate(new Date())}</Text>
        <TimeWheel hour={wheel.h} minute={wheel.m} onChange={(h, m) => setWheel({ h, m })} />
      </Sheet>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  content: { paddingHorizontal: 24, paddingBottom: 24 },
  gap: { marginTop: 16 },
  caption: { fontSize: 13, marginBottom: 10 },
  distance: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8, marginLeft: 58 },
  distanceText: { fontSize: 12 },
  addMore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 12,
    height: 30,
  },
  addMoreText: { fontSize: 13, fontWeight: '700' },
  footer: { borderTopWidth: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTitle: { fontSize: 16, fontWeight: '800' },
  optionSub: { fontSize: 12, marginTop: 4 },
  today: { fontSize: 16, fontWeight: '700', textAlign: 'center', marginBottom: 12 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyTitle: { fontSize: 20, fontWeight: '800', marginTop: 16 },
  emptyBtn: { marginTop: 24, alignSelf: 'stretch' },
});
