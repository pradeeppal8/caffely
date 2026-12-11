import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CreditCard, Wallet } from 'lucide-react-native';
import { AppleIcon, GoogleIcon } from '../auth/BrandIcons';
import type { PaymentKind } from '../../data/payments';
import { useAppTheme } from '../../context/ThemeContext';

/** Round logo for a payment method (wallet, PayPal, Google Pay, Apple Pay, card brands). */
export default function PaymentIcon({ kind, size = 44 }: { kind: PaymentKind; size?: number }) {
  const { colors } = useAppTheme();
  const circle = { width: size, height: size, borderRadius: size / 2 };

  switch (kind) {
    case 'wallet':
      return (
        <View style={[styles.center, circle, styles.walletShape, { backgroundColor: colors.primary }]}>
          <Wallet size={size * 0.5} color="#FFFFFF" />
        </View>
      );
    case 'paypal':
      return (
        <View style={[styles.center, circle, styles.white]}>
          <Text style={[styles.paypal, { fontSize: size * 0.55 }]}>
            P<Text style={styles.paypalLight}>P</Text>
          </Text>
        </View>
      );
    case 'googlepay':
      return (
        <View style={[styles.center, circle, styles.white]}>
          <GoogleIcon size={size * 0.55} />
        </View>
      );
    case 'applepay':
      return (
        <View style={[styles.center, circle, styles.black]}>
          <AppleIcon size={size * 0.5} color="#FFFFFF" />
        </View>
      );
    case 'mastercard':
      return (
        <View style={[styles.center, circle, styles.black]}>
          <View style={styles.mcRow}>
            <View style={[{ width: size * 0.34, height: size * 0.34, borderRadius: size }, styles.mcRed]} />
            <View
              style={[
                { width: size * 0.34, height: size * 0.34, borderRadius: size, marginLeft: -size * 0.12 },
                styles.mcOrange,
              ]}
            />
          </View>
        </View>
      );
    case 'visa':
      return (
        <View style={[styles.center, circle, styles.visaBg]}>
          <Text style={[styles.brandText, { fontSize: size * 0.26 }]}>VISA</Text>
        </View>
      );
    case 'amex':
      return (
        <View style={[styles.center, circle, styles.amexBg]}>
          <Text style={[styles.brandText, { fontSize: size * 0.2 }]}>AMEX</Text>
        </View>
      );
    case 'jcb':
      return (
        <View style={[styles.center, circle, styles.jcbBg]}>
          <Text style={[styles.brandText, { fontSize: size * 0.26 }]}>JCB</Text>
        </View>
      );
    default:
      return (
        <View style={[styles.center, circle, { backgroundColor: colors.surfaceAlt }]}>
          <CreditCard size={size * 0.5} color={colors.text} />
        </View>
      );
  }
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  walletShape: { borderRadius: 12 },
  white: { backgroundColor: '#FFFFFF' },
  black: { backgroundColor: '#111111' },
  paypal: { color: '#003087', fontWeight: '900', fontStyle: 'italic', letterSpacing: -6 },
  paypalLight: { color: '#009CDE' },
  mcRow: { flexDirection: 'row' },
  mcRed: { backgroundColor: '#EB001B' },
  mcOrange: { backgroundColor: '#F79E1B', opacity: 0.92 },
  visaBg: { backgroundColor: '#1A1F71' },
  amexBg: { backgroundColor: '#2E77BC' },
  jcbBg: { backgroundColor: '#0E4C96' },
  brandText: { color: '#FFFFFF', fontWeight: '900', fontStyle: 'italic' },
});
