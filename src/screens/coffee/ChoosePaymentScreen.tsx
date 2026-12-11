import React, { useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Plus } from 'lucide-react-native';
import PillButton from '../../components/auth/PillButton';
import MethodList from '../../components/commerce/MethodList';
import { useAppTheme } from '../../context/ThemeContext';
import { useStore } from '../../context/StoreContext';
import type { PaymentMethodId } from '../../data/payments';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ChoosePayment'>;

/** "← Title +" header; + opens Add New Payment. */
export function MethodHeader({ title, onBack, onAdd }: { title: string; onBack: () => void; onAdd: () => void }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.header}>
      <Pressable onPress={onBack} hitSlop={12} accessibilityLabel="Back">
        <ArrowLeft size={26} color={colors.text} />
      </Pressable>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Pressable
        onPress={onAdd}
        hitSlop={12}
        accessibilityLabel="Add payment method">
        <Plus size={26} color={colors.text} />
      </Pressable>
    </View>
  );
}

export default function ChoosePaymentScreen({ navigation }: Props) {
  const { colors, isDark } = useAppTheme();
  const { checkout, setCheckout, walletBalance, paymentMethods } = useStore();
  const [selected, setSelected] = useState<PaymentMethodId | null>(checkout.paymentId ?? 'wallet');

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <MethodHeader
        title="Choose Payment Method"
        onBack={() => navigation.goBack()}
        onAdd={() => navigation.navigate('AddPayment')}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <MethodList
          methods={paymentMethods}
          selected={selected}
          onSelect={setSelected}
          walletBalance={walletBalance}
        />
      </ScrollView>
      <View style={[styles.footer, { borderTopColor: colors.divider }]}>
        <PillButton
          title="OK"
          disabled={!selected}
          onPress={() => {
            setCheckout({ paymentId: selected });
            navigation.goBack();
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
  },
  title: { fontSize: 20, fontWeight: '800' },
  content: { paddingHorizontal: 24, paddingBottom: 24 },
  footer: { borderTopWidth: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 },
});
