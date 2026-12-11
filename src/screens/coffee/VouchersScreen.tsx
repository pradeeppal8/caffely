import React, { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Clock, Wallet } from 'lucide-react-native';
import ScreenHeader from '../../components/coffee/ScreenHeader';
import { useAppTheme } from '../../context/ThemeContext';
import { formatPrice } from '../../data/coffee';
import { formatDate, Voucher, VOUCHERS } from '../../data/rewards';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Vouchers'>;

export function VoucherCard({
  v,
  onUse,
  used,
  disabled,
}: {
  v: Voucher;
  onUse: () => void;
  /** Selected at checkout: shows an outlined "Used" button. */
  used?: boolean;
  /** Order total is below the voucher's minimum. */
  disabled?: boolean;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface }]}>
      <Text style={[styles.title, { color: colors.text }]}>{v.title}</Text>
      <Text style={[styles.body, { color: colors.textMuted }]} numberOfLines={1}>
        {v.body}
      </Text>
      <View style={[styles.rule, { backgroundColor: colors.divider }]} />
      <View style={styles.footer}>
        <View style={styles.meta}>
          <Clock size={16} color={colors.textMuted} />
          <View>
            <Text style={[styles.metaLabel, { color: colors.textMuted }]}>Valid until</Text>
            <Text style={[styles.metaValue, { color: colors.text }]}>{formatDate(v.validUntil)}</Text>
          </View>
        </View>
        <View style={styles.meta}>
          <Wallet size={16} color={colors.textMuted} />
          <View>
            <Text style={[styles.metaLabel, { color: colors.textMuted }]}>Min transaction</Text>
            <Text style={[styles.metaValue, { color: colors.text }]}>{formatPrice(v.minTransaction)}</Text>
          </View>
        </View>
        <Pressable
          onPress={onUse}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityState={{ selected: used, disabled }}
          accessibilityLabel={`${used ? 'Remove' : 'Use'} ${v.title}`}
          style={({ pressed }) => [
            styles.use,
            used
              ? [styles.usedBtn, { borderColor: colors.textMuted }]
              : { backgroundColor: pressed ? colors.primaryPressed : colors.primary },
            disabled && styles.disabled,
          ]}>
          <Text style={[styles.useText, used && { color: colors.text }]}>{used ? 'Used' : 'Use'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function VouchersScreen({ navigation }: Props) {
  const { colors, isDark } = useAppTheme();
  const [query, setQuery] = useState('');

  const vouchers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? VOUCHERS.filter(v => `${v.title} ${v.body}`.toLowerCase().includes(q))
      : VOUCHERS;
  }, [query]);

  const use = (v: Voucher) =>
    // TODO: attach the voucher to the basket once checkout exists.
    Alert.alert('Voucher selected', `"${v.title}" will be applied at checkout.`);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <ScreenHeader title="Vouchers & Discounts" onBack={() => navigation.goBack()} onSearch={setQuery} />
      <FlatList
        data={vouchers}
        keyExtractor={v => v.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => <VoucherCard v={item} onUse={() => use(item)} />}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.textMuted }]}>No vouchers found.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { paddingHorizontal: 24, paddingBottom: 32, gap: 16 },
  card: { borderRadius: 18, padding: 18 },
  title: { fontSize: 17, fontWeight: '800' },
  body: { fontSize: 13, marginTop: 8 },
  rule: { height: 1, marginVertical: 14 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  metaLabel: { fontSize: 11 },
  metaValue: { fontSize: 13, fontWeight: '700', marginTop: 2 },
  use: { paddingHorizontal: 22, height: 36, borderRadius: 18, justifyContent: 'center' },
  useText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  usedBtn: { borderWidth: 1.5 },
  disabled: { opacity: 0.4 },
  empty: { textAlign: 'center', marginTop: 80, fontSize: 15 },
});
