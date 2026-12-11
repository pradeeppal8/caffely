import React, { useState } from 'react';
import { Alert, FlatList, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CalendarDays, ScanLine, X } from 'lucide-react-native';
import PillButton from '../../components/auth/PillButton';
import { AuthField } from '../../components/auth/FormControls';
import PaymentIcon from '../../components/commerce/PaymentIcon';
import { Rule } from '../../components/commerce/Ui';
import { MethodHeader } from './ChoosePaymentScreen';
import { useAppTheme } from '../../context/ThemeContext';
import { useStore } from '../../context/StoreContext';
import {
  cardKind,
  expiryValid,
  formatCardNumber,
  formatExpiry,
  luhnValid,
  PaymentKind,
} from '../../data/payments';
import useKeyboardPadding from '../../hooks/useKeyboardPadding';
import type { RootStackParamList } from '../../navigation/types';

/* ------------------------------------------------------------------ */
/* Payment Methods (Account)                                           */
/* ------------------------------------------------------------------ */

export function PaymentMethodsScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'PaymentMethods'>) {
  const { colors, isDark } = useAppTheme();
  const { paymentMethods } = useStore();
  // The wallet is managed on the Wallet tab; this list is external methods + cards.
  const methods = paymentMethods.filter(m => m.kind !== 'wallet');

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <MethodHeader title="Payment Methods" onBack={() => navigation.goBack()} onAdd={() => navigation.navigate('AddPayment')} />
      <FlatList
        data={methods}
        keyExtractor={m => m.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <PaymentIcon kind={item.kind} />
            <Text style={[styles.label, { color: colors.text }]} numberOfLines={1}>
              {item.label}
            </Text>
            <Text style={[styles.connected, { color: colors.primary }]}>Connected</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

/* ------------------------------------------------------------------ */
/* Add New Payment                                                     */
/* ------------------------------------------------------------------ */

const SUPPORTED: PaymentKind[] = ['mastercard', 'visa', 'amex', 'jcb'];

export function AddPaymentScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'AddPayment'>) {
  const { colors, isDark } = useAppTheme();
  const { addCard } = useStore();
  const { padding, onLayout } = useKeyboardPadding();

  const [number, setNumber] = useState('');
  const [holder, setHolder] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [touched, setTouched] = useState({ number: false, expiry: false, cvv: false });

  const kind = cardKind(number);
  const cvvLength = kind === 'amex' ? 4 : 3;
  const numberOk = luhnValid(number) && SUPPORTED.includes(kind);
  const expiryOk = expiryValid(expiry);
  const cvvOk = cvv.length === cvvLength;
  const valid = numberOk && holder.trim().length >= 2 && expiryOk && cvvOk;

  const save = () => {
    if (!valid) {
      return;
    }
    // TODO: tokenize the card with your payment provider; never send raw numbers to your own server.
    addCard({ number, holder, expiry });
    navigation.goBack();
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <View style={[styles.root, { paddingBottom: padding }]} onLayout={onLayout}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Close">
            <X size={26} color={colors.text} />
          </Pressable>
          <Text style={[styles.title, { color: colors.text }]}>Add New Payment</Text>
          <Pressable
            onPress={() => Alert.alert('Scan card', 'Card scanning is coming soon.')}
            hitSlop={12}
            accessibilityLabel="Scan card">
            <ScanLine size={24} color={colors.text} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <AuthField
            label="Card Number"
            value={number}
            onChangeText={t => setNumber(formatCardNumber(t))}
            onBlur={() => setTouched(s => ({ ...s, number: true }))}
            error={
              touched.number && number && !numberOk
                ? SUPPORTED.includes(kind)
                  ? 'Card number is not valid'
                  : 'This card type is not supported'
                : undefined
            }
            placeholder="0000 0000 0000 0000"
            keyboardType="number-pad"
            autoComplete="cc-number"
            maxLength={23}
            right={kind !== 'card' ? <PaymentIcon kind={kind} size={28} /> : undefined}
          />
          <AuthField
            label="Account Holder Name"
            value={holder}
            onChangeText={setHolder}
            placeholder="Name on card"
            autoCapitalize="words"
            autoComplete="name"
          />
          <View style={styles.twoCol}>
            <View style={styles.flex}>
              <AuthField
                label="Expiry Date"
                value={expiry}
                onChangeText={t => setExpiry(formatExpiry(t))}
                onBlur={() => setTouched(s => ({ ...s, expiry: true }))}
                error={touched.expiry && expiry && !expiryOk ? 'Invalid date' : undefined}
                placeholder="MM/YY"
                keyboardType="number-pad"
                autoComplete="cc-exp"
                maxLength={5}
                right={<CalendarDays size={18} color={colors.placeholder} />}
              />
            </View>
            <View style={styles.flex}>
              <AuthField
                label="CVV"
                value={cvv}
                onChangeText={t => setCvv(t.replace(/\D/g, '').slice(0, cvvLength))}
                onBlur={() => setTouched(s => ({ ...s, cvv: true }))}
                error={touched.cvv && cvv && !cvvOk ? `${cvvLength} digits` : undefined}
                placeholder={kind === 'amex' ? '0000' : '000'}
                keyboardType="number-pad"
                secureTextEntry
                maxLength={4}
                // Mark as a card code, not a password — otherwise Android offers to
                // "Save password to Google Password Manager" after Save.
                autoComplete="cc-csc"
                textContentType="none"
                importantForAutofill="no"
              />
            </View>
          </View>

          <Rule style={styles.rule} />
          <Text style={[styles.supported, { color: colors.text }]}>Supported Payments:</Text>
          <View style={styles.logos}>
            {SUPPORTED.map(k => (
              <PaymentIcon key={k} kind={k} size={40} />
            ))}
          </View>
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: colors.divider }]}>
          <PillButton title="Save" onPress={save} disabled={!valid} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  list: { paddingHorizontal: 24, paddingBottom: 32, gap: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 72,
  },
  label: { flex: 1, fontSize: 16, fontWeight: '800' },
  connected: { fontSize: 14, fontWeight: '700' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: { fontSize: 20, fontWeight: '800' },
  form: { paddingHorizontal: 24, paddingBottom: 24 },
  twoCol: { flexDirection: 'row', gap: 16 },
  rule: { marginTop: 24 },
  supported: { fontSize: 15, fontWeight: '700' },
  logos: { flexDirection: 'row', gap: 12, marginTop: 14 },
  footer: { borderTopWidth: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 },
});
