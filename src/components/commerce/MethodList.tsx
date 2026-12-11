import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import PaymentIcon from './PaymentIcon';
import { useAppTheme } from '../../context/ThemeContext';
import { formatPrice } from '../../data/coffee';
import type { PaymentMethod, PaymentMethodId } from '../../data/payments';

/** Selectable list of payment / top-up methods (selected = green border + check). */
export default function MethodList({
  methods,
  selected,
  onSelect,
  walletBalance,
}: {
  methods: PaymentMethod[];
  selected: PaymentMethodId | null;
  onSelect: (id: PaymentMethodId) => void;
  walletBalance?: number;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.list}>
      {methods.map(m => {
        const active = m.id === selected;
        return (
          <Pressable
            key={m.id}
            onPress={() => onSelect(m.id)}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            accessibilityLabel={m.short}
            style={[
              styles.row,
              { backgroundColor: colors.surface, borderColor: active ? colors.primary : colors.border },
            ]}>
            <PaymentIcon kind={m.kind} />
            <Text style={[styles.label, { color: colors.text }]}>{m.label}</Text>
            {m.id === 'wallet' && walletBalance !== undefined ? (
              <Text style={[styles.balance, { color: colors.text }]}>{formatPrice(walletBalance)}</Text>
            ) : null}
            <View style={styles.check}>{active ? <Check size={20} color={colors.primary} strokeWidth={3} /> : null}</View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderWidth: 1.5,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 72,
  },
  label: { flex: 1, fontSize: 16, fontWeight: '800' },
  balance: { fontSize: 16, fontWeight: '800' },
  check: { width: 22, alignItems: 'flex-end' },
});
