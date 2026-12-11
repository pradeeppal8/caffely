import React, { useMemo, useState } from 'react';
import { FlatList, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import ScreenHeader from '../../components/coffee/ScreenHeader';
import PillButton from '../../components/auth/PillButton';
import { VoucherCard } from './VouchersScreen';
import { useAppTheme } from '../../context/ThemeContext';
import { useStore } from '../../context/StoreContext';
import { basketSubtotal } from '../../data/orderMath';
import { VOUCHERS } from '../../data/rewards';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'VouchersAvailable'>;

/** Pick one voucher for the current checkout. */
export default function VouchersAvailableScreen({ navigation }: Props) {
  const { colors, isDark } = useAppTheme();
  const { basket, checkout, setCheckout } = useStore();
  const [selected, setSelected] = useState<string | null>(checkout.voucherId);
  const [query, setQuery] = useState('');
  const subtotal = basketSubtotal(basket.lines);

  const vouchers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? VOUCHERS.filter(v => `${v.title} ${v.body}`.toLowerCase().includes(q)) : VOUCHERS;
  }, [query]);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <ScreenHeader title="Vouchers Available" onBack={() => navigation.goBack()} onSearch={setQuery} />
      <FlatList
        data={vouchers}
        keyExtractor={v => v.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <VoucherCard
            v={item}
            used={selected === item.id}
            disabled={subtotal < item.minTransaction}
            onUse={() => setSelected(s => (s === item.id ? null : item.id))}
          />
        )}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textMuted }]}>No vouchers found.</Text>}
      />
      <View style={[styles.footer, { borderTopColor: colors.divider }]}>
        <PillButton
          title="OK"
          onPress={() => {
            setCheckout({ voucherId: selected });
            navigation.goBack();
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { paddingHorizontal: 24, paddingBottom: 24, gap: 16 },
  empty: { textAlign: 'center', marginTop: 80, fontSize: 15 },
  footer: { borderTopWidth: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 },
});
