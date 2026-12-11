import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pencil, ShoppingBag, Trash2 } from 'lucide-react-native';
import ProductImage from '../coffee/ProductImage';
import { KV, Rule } from './Ui';
import { useAppTheme } from '../../context/ThemeContext';
import { useStore } from '../../context/StoreContext';
import { findMenuItem, formatPrice } from '../../data/coffee';
import {
  basketCount,
  basketSubtotal,
  BasketLine,
  lineBreakdown,
  lineTotal,
  Pricing,
  temperatureLabel,
} from '../../data/orderMath';

export function ItemThumb({ itemId, size = 72 }: { itemId: string; size?: number }) {
  const { colors } = useAppTheme();
  const item = findMenuItem(itemId);
  return (
    <View
      style={[
        styles.thumb,
        { width: size, height: size, backgroundColor: colors.isDark ? colors.surfaceAlt : colors.background },
      ]}>
      <ProductImage item={item} size={size * 0.82} />
    </View>
  );
}

const plus = (n: number) => `+ ${formatPrice(n)}`;

/** Line items with their price breakdown, used in Checkout and Order Details. */
export function OrderLines({
  lines,
  onEdit,
  onRemove,
}: {
  lines: BasketLine[];
  onEdit?: (lineId: string) => void;
  onRemove?: (lineId: string) => void;
}) {
  const { colors } = useAppTheme();
  return (
    <View>
      {lines.map((line, idx) => {
        const item = findMenuItem(line.itemId);
        const rows = lineBreakdown(line);
        return (
          <View key={line.lineId}>
            {idx > 0 ? <Rule /> : null}
            <View style={styles.lineRow}>
              <ItemThumb itemId={line.itemId} />
              <View style={styles.flex}>
                <View style={styles.lineHead}>
                  <Text style={[styles.lineName, { color: colors.text }]} numberOfLines={2}>
                    {line.qty}x {item?.name}
                  </Text>
                  {onEdit ? (
                    <Pressable onPress={() => onEdit(line.lineId)} hitSlop={8} accessibilityLabel="Edit item">
                      <Pencil size={18} color={colors.primary} />
                    </Pressable>
                  ) : null}
                  {onRemove ? (
                    <Pressable onPress={() => onRemove(line.lineId)} hitSlop={8} accessibilityLabel="Remove item">
                      <Trash2 size={18} color={colors.danger} />
                    </Pressable>
                  ) : null}
                </View>
                {line.temperature ? (
                  <Text style={[styles.temp, { color: colors.textMuted }]}>{temperatureLabel(line.temperature)}</Text>
                ) : null}
                <View style={styles.breakdown}>
                  {rows.map((r, i) => (
                    <KV key={r.label} label={r.label} value={i === 0 ? formatPrice(r.amount) : plus(r.amount)} />
                  ))}
                  {line.qty > 1 ? <KV label="Quantity" value={`× ${line.qty}`} /> : null}
                  <KV label="Subtotal" value={formatPrice(lineTotal(line))} strong />
                </View>
              </View>
            </View>
            {line.notes ? (
              <View style={styles.notes}>
                <Text style={[styles.notesLabel, { color: colors.textMuted }]}>Notes</Text>
                <Text style={[styles.notesText, { color: colors.text }]}>{line.notes}</Text>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

export function PricingRows({ pricing }: { pricing: Pricing }) {
  const { colors } = useAppTheme();
  return (
    <View>
      <KV label="Grand Subtotal" value={formatPrice(pricing.subtotal)} />
      <KV label="Service Fee" value={formatPrice(pricing.serviceFee)} />
      {pricing.deliveryFee > 0 ? <KV label="Delivery Fee" value={formatPrice(pricing.deliveryFee)} /> : null}
      {pricing.discount > 0 ? (
        <KV label="Discount" value={`- ${formatPrice(pricing.discount)}`} valueStyle={{ color: colors.primary }} />
      ) : null}
      {pricing.pointsUsed > 0 ? (
        <KV
          label={`${pricing.pointsUsed} Points Used`}
          value={`- ${formatPrice(pricing.pointsValue)}`}
          valueStyle={{ color: colors.primary }}
        />
      ) : null}
      <Rule />
      <KV label="Total Payment" value={formatPrice(pricing.total)} strong />
    </View>
  );
}

/** Floating green "basket" bar shown while the basket has items. */
export function BasketBar({ bottomInset = true }: { bottomInset?: boolean }) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { basket } = useStore();
  if (basket.lines.length === 0) {
    return null;
  }
  const count = basketCount(basket.lines);
  return (
    <View style={[styles.barWrap, { paddingBottom: (bottomInset ? insets.bottom : 0) + 12 }]} pointerEvents="box-none">
      <Pressable
        onPress={() => navigation.navigate('Checkout')}
        accessibilityRole="button"
        accessibilityLabel={`Checkout, ${count} items, ${formatPrice(basketSubtotal(basket.lines))}`}
        style={({ pressed }) => [styles.bar, { backgroundColor: pressed ? colors.primaryPressed : colors.primary }]}>
        <View style={styles.bagIcon}>
          <ShoppingBag size={20} color="#FFFFFF" />
          <View style={styles.bagCount}>
            <Text style={[styles.bagCountText, { color: colors.primary }]}>{count}</Text>
          </View>
        </View>
        <View style={styles.flex}>
          <Text style={styles.barLabel}>Total Price</Text>
          <Text style={styles.barTotal}>{formatPrice(basketSubtotal(basket.lines))}</Text>
        </View>
        <View style={styles.barBtn}>
          <Text style={[styles.barBtnText, { color: colors.primary }]}>Checkout</Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  thumb: { borderRadius: 12, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  lineRow: { flexDirection: 'row', gap: 14 },
  lineHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  lineName: { flex: 1, fontSize: 16, fontWeight: '800' },
  temp: { fontSize: 12, marginTop: 4 },
  breakdown: { marginTop: 8 },
  notes: { marginTop: 12 },
  notesLabel: { fontSize: 12 },
  notesText: { fontSize: 14, fontWeight: '700', marginTop: 4 },
  barWrap: { position: 'absolute', left: 16, right: 16, bottom: 0 },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 14,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  bagIcon: { width: 28, alignItems: 'center' },
  bagCount: {
    position: 'absolute',
    top: -8,
    right: -8,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  bagCountText: { fontSize: 10, fontWeight: '900' },
  barLabel: { color: '#FFFFFF', fontSize: 12, opacity: 0.9 },
  barTotal: { color: '#FFFFFF', fontSize: 20, fontWeight: '900', marginTop: 2 },
  barBtn: { backgroundColor: '#FFFFFF', borderRadius: 999, paddingHorizontal: 22, height: 42, justifyContent: 'center' },
  barBtnText: { fontSize: 15, fontWeight: '800' },
});
