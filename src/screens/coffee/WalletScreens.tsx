import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Svg, { Path } from 'react-native-svg';
import { ArrowLeft, ChevronRight, Delete, Search, Wallet as WalletIcon } from 'lucide-react-native';
import CoffeeLogo from '../../components/auth/CoffeeLogo';
import PillButton from '../../components/auth/PillButton';
import SuccessModal from '../../components/auth/SuccessModal';
import ScreenHeader from '../../components/coffee/ScreenHeader';
import MethodList from '../../components/commerce/MethodList';
import { MethodHeader } from './ChoosePaymentScreen';
import { useAppTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import { useStore, WalletTx } from '../../context/StoreContext';
import { formatPrice } from '../../data/coffee';
import type { PaymentMethodId } from '../../data/payments';
import { formatDateTime } from '../../data/rewards';
import type { RootStackParamList } from '../../navigation/types';

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

const signed = (n: number) => `${n < 0 ? '-' : '+'} ${formatPrice(Math.abs(n))}`;

function TxRow({ tx }: { tx: WalletTx }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.txRow}>
      <View style={styles.flex}>
        <Text style={[styles.txTitle, { color: colors.text }]} numberOfLines={1}>
          {tx.title}
        </Text>
        <Text style={[styles.txSub, { color: colors.textMuted }]}>{formatDateTime(tx.at)}</Text>
      </View>
      <View style={styles.txRight}>
        <Text style={[styles.txTitle, { color: tx.amount > 0 ? colors.primary : colors.text }]}>
          {signed(tx.amount)}
        </Text>
        <Text style={[styles.txSub, { color: colors.textMuted }]}>{tx.method}</Text>
      </View>
    </View>
  );
}

function TxSeparator() {
  const { colors } = useAppTheme();
  return <View style={[styles.sep, { backgroundColor: colors.divider }]} />;
}

/* ------------------------------------------------------------------ */
/* Wallet tab                                                          */
/* ------------------------------------------------------------------ */

const PREVIEW = 6;

export function WalletScreen() {
  const { colors, isDark } = useAppTheme();
  const { profile } = useApp();
  const { walletBalance, transactions } = useStore();
  const navigation = useNavigation();
  const name = `${profile.firstName} ${profile.lastName}`.trim();

  return (
    <SafeAreaView edges={['top']} style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <View style={styles.header}>
        <CoffeeLogo size={28} color={colors.primary} />
        <Text style={[styles.headerTitle, { color: colors.text }]}>Wallet</Text>
        <Pressable
          onPress={() => navigation.navigate('TransactionHistory')}
          hitSlop={12}
          accessibilityLabel="Search transactions">
          <Search size={24} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.card, { backgroundColor: colors.primary }]}>
          <Svg style={StyleSheet.absoluteFill} viewBox="0 0 340 190" preserveAspectRatio="none">
            <Path d="M170 0 L250 0 L210 80 Z" fill="#FFFFFF" opacity={0.08} />
            <Path d="M110 190 L180 70 L250 190 Z" fill="#FFFFFF" opacity={0.06} />
            <Path d="M250 40 L340 0 L340 140 Z" fill="#000000" opacity={0.06} />
          </Svg>
          <View style={styles.cardTop}>
            <Text style={styles.cardName} numberOfLines={1}>
              {name}
            </Text>
            <View style={styles.brands}>
              <View style={styles.mc}>
                <View style={[styles.mcDot, styles.mcRed]} />
                <View style={[styles.mcDot, styles.mcOrange]} />
              </View>
              <Text style={styles.visa}>VISA</Text>
              <View style={[styles.chip, styles.chipBlue]} />
              <View style={[styles.chip, styles.chipNavy]} />
            </View>
          </View>
          <Text style={styles.balanceLabel}>Your balance</Text>
          <View style={styles.cardBottom}>
            <Text style={styles.balance} numberOfLines={1} adjustsFontSizeToFit>
              {formatPrice(walletBalance)}
            </Text>
            <Pressable
              onPress={() => navigation.navigate('TopUpAmount')}
              style={styles.topUp}
              accessibilityRole="button">
              <WalletIcon size={16} color="#1A1C22" />
              <Text style={styles.topUpText}>Top Up</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionHead}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Transaction History</Text>
          <Pressable
            onPress={() => navigation.navigate('TransactionHistory')}
            hitSlop={10}
            style={styles.viewAll}
            accessibilityRole="button">
            <Text style={[styles.viewAllText, { color: colors.primary }]}>View All</Text>
            <ChevronRight size={18} color={colors.primary} strokeWidth={2.5} />
          </Pressable>
        </View>
        {transactions.slice(0, PREVIEW).map((tx, i) => (
          <View key={tx.id}>
            {i > 0 ? <TxSeparator /> : null}
            <TxRow tx={tx} />
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

/* ------------------------------------------------------------------ */
/* Transaction History                                                 */
/* ------------------------------------------------------------------ */

export function TransactionHistoryScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'TransactionHistory'>) {
  const { colors, isDark } = useAppTheme();
  const { transactions } = useStore();
  const [query, setQuery] = useState('');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? transactions.filter(t => `${t.title} ${t.method}`.toLowerCase().includes(q)) : transactions;
  }, [transactions, query]);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <ScreenHeader title="Transaction History" onBack={() => navigation.goBack()} onSearch={setQuery} />
      <FlatList
        data={list}
        keyExtractor={t => t.id}
        contentContainerStyle={styles.historyList}
        ItemSeparatorComponent={TxSeparator}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => <TxRow tx={item} />}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textMuted }]}>No transactions found.</Text>}
      />
    </SafeAreaView>
  );
}

/* ------------------------------------------------------------------ */
/* Top Up Amount (custom number pad)                                   */
/* ------------------------------------------------------------------ */

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'] as const;
const MIN_TOP_UP = 1;
const MAX_TOP_UP = 10000;

export function TopUpAmountScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'TopUpAmount'>) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { walletBalance } = useStore();
  const [raw, setRaw] = useState('');

  const amount = Number(raw || '0');
  const valid = amount >= MIN_TOP_UP && amount <= MAX_TOP_UP;

  const press = (k: (typeof KEYS)[number]) => {
    setRaw(r => {
      if (k === 'del') {
        return r.slice(0, -1);
      }
      if (k === '.') {
        return r.includes('.') ? r : (r || '0') + '.';
      }
      const [whole, dec] = r.split('.');
      if (dec !== undefined && dec.length >= 2) {
        return r; // max 2 decimals
      }
      if (dec === undefined && whole.length >= 5) {
        return r; // max 99,999 before validation
      }
      return r === '0' ? k : r + k;
    });
  };

  const display = raw ? (raw.includes('.') ? raw : `${raw}.00`) : '0.00';

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
      <View style={[styles.amountTop, { backgroundColor: colors.primary, paddingTop: insets.top + 12 }]}>
        <View style={styles.amountHeader}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Back">
            <ArrowLeft size={26} color="#FFFFFF" />
          </Pressable>
          <Text style={styles.amountHeaderTitle}>Top Up Amount</Text>
          <View style={styles.spacer} />
        </View>
        <View style={styles.amountCenter}>
          <View style={styles.amountRow} accessibilityLabel={`Amount ${display} dollars`}>
            <Text style={[styles.amountText, !raw && styles.amountPlaceholder]}>{display}</Text>
            <View style={styles.cursor} />
            <Text style={styles.currency}>$</Text>
          </View>
          <Text style={styles.available}>Available balance: {formatPrice(walletBalance)}</Text>
          {raw && !valid ? (
            <Text style={styles.limit}>
              Enter between {formatPrice(MIN_TOP_UP)} and {formatPrice(MAX_TOP_UP)}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={[styles.padArea, { paddingBottom: insets.bottom + 8 }]}>
        <PillButton
          title="Continue"
          disabled={!valid}
          onPress={() => navigation.navigate('TopUpMethod', { amount: Math.round(amount * 100) / 100 })}
          style={styles.continue}
        />
        <View style={styles.keypad}>
          {KEYS.map(k => (
            <Pressable
              key={k}
              onPress={() => press(k)}
              accessibilityRole="button"
              accessibilityLabel={k === 'del' ? 'Delete' : k === '.' ? 'Decimal point' : k}
              style={({ pressed }) => [styles.key, pressed && { backgroundColor: colors.surface }]}>
              {k === 'del' ? (
                <Delete size={24} color={colors.text} />
              ) : (
                <Text style={[styles.keyText, { color: colors.text }]}>{k}</Text>
              )}
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Choose Top Up Method                                                */
/* ------------------------------------------------------------------ */

export function TopUpMethodScreen({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'TopUpMethod'>) {
  const { colors, isDark } = useAppTheme();
  const { topUp, paymentMethods } = useStore();
  const { amount } = route.params;
  const [method, setMethod] = useState<PaymentMethodId | null>('mastercard');
  const [done, setDone] = useState(false);

  const confirm = () => {
    if (!method) {
      return;
    }
    // TODO: charge the selected method through the payments API before crediting the wallet.
    topUp(amount, method);
    setDone(true);
  };

  const finish = () => {
    setDone(false);
    navigation.pop(2); // back to the Wallet tab
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <MethodHeader
        title="Choose Top Up Method"
        onBack={() => navigation.goBack()}
        onAdd={() => navigation.navigate('AddPayment')}
      />
      <ScrollView contentContainerStyle={styles.methodContent}>
        <MethodList
          methods={paymentMethods.filter(m => m.kind !== 'wallet')}
          selected={method}
          onSelect={setMethod}
        />
      </ScrollView>
      <View style={[styles.footer, { borderTopColor: colors.divider }]}>
        <PillButton
          title={`Confirm Top Up - ${formatPrice(amount)}`}
          disabled={!method || done}
          onPress={confirm}
        />
      </View>

      <SuccessModal
        visible={done}
        icon="check"
        title="Top Up Successful!"
        message={`The amount of ${formatPrice(amount)} has been added to your wallet.`}
        onRequestClose={finish}
        actions={<PillButton title="OK" onPress={finish} />}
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
  },
  headerTitle: { fontSize: 22, fontWeight: '800' },
  content: { paddingHorizontal: 24, paddingBottom: 24 },
  card: { borderRadius: 22, padding: 22, overflow: 'hidden' },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardName: { color: '#FFFFFF', fontSize: 17, fontWeight: '800', flexShrink: 1 },
  brands: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  mc: { flexDirection: 'row' },
  mcDot: { width: 16, height: 16, borderRadius: 8 },
  mcRed: { backgroundColor: '#EB001B' },
  mcOrange: { backgroundColor: '#F79E1B', marginLeft: -6, opacity: 0.92 },
  visa: { color: '#FFFFFF', fontSize: 13, fontWeight: '900', fontStyle: 'italic' },
  chip: { width: 22, height: 15, borderRadius: 3 },
  chipBlue: { backgroundColor: '#2E77BC' },
  chipNavy: { backgroundColor: '#0E4C96' },
  balanceLabel: { color: '#FFFFFF', fontSize: 13, marginTop: 28, opacity: 0.9 },
  cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },
  balance: { color: '#FFFFFF', fontSize: 36, fontWeight: '900', flexShrink: 1, marginRight: 12 },
  topUp: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 16,
    height: 38,
  },
  topUpText: { color: '#1A1C22', fontSize: 14, fontWeight: '800' },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 28,
    marginBottom: 6,
  },
  sectionTitle: { fontSize: 20, fontWeight: '800' },
  viewAll: { flexDirection: 'row', alignItems: 'center' },
  viewAllText: { fontSize: 15, fontWeight: '700', marginRight: 4 },
  txRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, gap: 12 },
  txRight: { alignItems: 'flex-end' },
  txTitle: { fontSize: 16, fontWeight: '800' },
  txSub: { fontSize: 12, marginTop: 8 },
  sep: { height: 1 },
  historyList: { paddingHorizontal: 24, paddingBottom: 32 },
  empty: { textAlign: 'center', marginTop: 80, fontSize: 15 },
  amountTop: { flex: 1, paddingHorizontal: 24 },
  amountHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  amountHeaderTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
  spacer: { width: 26 },
  amountCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  amountRow: { flexDirection: 'row', alignItems: 'center' },
  amountText: { color: '#FFFFFF', fontSize: 56, fontWeight: '900' },
  amountPlaceholder: { opacity: 0.6 },
  cursor: { width: 2, height: 52, backgroundColor: '#FFFFFF', marginHorizontal: 6 },
  currency: { color: '#FFFFFF', fontSize: 26, fontWeight: '800', alignSelf: 'flex-start', marginTop: 10 },
  available: { color: '#FFFFFF', fontSize: 14, marginTop: 14, opacity: 0.95 },
  limit: { color: '#FFFFFF', fontSize: 12, marginTop: 8, opacity: 0.85 },
  padArea: { paddingHorizontal: 16, paddingTop: 20 },
  continue: { marginHorizontal: 8 },
  keypad: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 },
  key: { width: '33.333%', height: 62, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  keyText: { fontSize: 24, fontWeight: '600' },
  methodContent: { paddingHorizontal: 24, paddingBottom: 24 },
  footer: { borderTopWidth: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 },
});
