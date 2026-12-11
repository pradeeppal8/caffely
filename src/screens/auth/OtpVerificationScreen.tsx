import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Delete } from 'lucide-react-native';
import AuthFormLayout from '../../components/auth/AuthFormLayout';
import { useAppTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';
import { maskEmail, OTP_LENGTH, OTP_RESEND_SECONDS } from './authShared';

type Props = NativeStackScreenProps<RootStackParamList, 'OtpVerification'>;

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', 'del'] as const;
type Key = (typeof KEYS)[number];

/** Built-in number pad, so the OTP screen never shows the system keyboard (as in the design). */
function Keypad({ onKey }: { onKey: (k: Key) => void }) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.keypad,
        { backgroundColor: colors.surfaceAlt, paddingBottom: insets.bottom + 8 },
      ]}>
      {KEYS.map(k => (
        <Pressable
          key={k}
          onPress={() => onKey(k)}
          disabled={k === '*'}
          accessibilityRole="button"
          accessibilityLabel={k === 'del' ? 'Delete' : k}
          style={({ pressed }) => [
            styles.key,
            pressed && { backgroundColor: colors.border },
          ]}>
          {k === 'del' ? (
            <Delete size={24} color={colors.text} />
          ) : (
            <Text style={[styles.keyText, { color: colors.text }]}>{k}</Text>
          )}
        </Pressable>
      ))}
    </View>
  );
}

export default function OtpVerificationScreen({ navigation, route }: Props) {
  const { colors } = useAppTheme();
  const { email } = route.params;

  const [code, setCode] = useState('');
  const [seconds, setSeconds] = useState(OTP_RESEND_SECONDS);
  const verifyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Resend countdown.
  useEffect(() => {
    if (seconds <= 0) {
      return;
    }
    const t = setTimeout(() => setSeconds(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  useEffect(
    () => () => {
      if (verifyTimer.current) {
        clearTimeout(verifyTimer.current);
      }
    },
    [],
  );

  const onKey = (k: Key) => {
    if (k === '*') {
      return;
    }
    if (k === 'del') {
      setCode(c => c.slice(0, -1));
      return;
    }
    if (code.length >= OTP_LENGTH) {
      return;
    }
    const next = code + k;
    setCode(next);
    if (next.length === OTP_LENGTH) {
      // TODO: verify `next` with the backend before continuing.
      verifyTimer.current = setTimeout(
        () => navigation.replace('CreateNewPassword', { email }),
        350,
      );
    }
  };

  const resend = () => {
    // TODO: call the "resend OTP" API here.
    setCode('');
    setSeconds(OTP_RESEND_SECONDS);
  };

  return (
    <AuthFormLayout
      title="OTP code verification 🔐"
      subtitle={
        <>
          We have sent an OTP code to your email{' '}
          <Text style={{ color: colors.text }}>{maskEmail(email)}</Text>. Enter the OTP code
          below to verify.
        </>
      }
      onBack={() => navigation.goBack()}
      footerBare
      footer={<Keypad onKey={onKey} />}>
      <View style={styles.boxes} accessibilityLabel={`OTP code, ${code.length} of ${OTP_LENGTH} digits entered`}>
        {Array.from({ length: OTP_LENGTH }, (_, i) => {
          const active = i === code.length;
          return (
            <View
              key={i}
              style={[
                styles.box,
                { backgroundColor: colors.surface, borderColor: colors.surface },
                active && { borderColor: colors.primary, backgroundColor: colors.inputFocus },
              ]}>
              <Text style={[styles.boxText, { color: colors.text }]}>{code[i] ?? ''}</Text>
            </View>
          );
        })}
      </View>

      <View style={styles.resend}>
        <Text style={[styles.resendText, { color: colors.text }]}>Didn't receive email?</Text>
        {seconds > 0 ? (
          <Text style={[styles.resendText, styles.resendGap, { color: colors.text }]}>
            You can resend code in <Text style={{ color: colors.primary }}>{seconds}</Text> s
          </Text>
        ) : (
          <Pressable onPress={resend} hitSlop={8} style={styles.resendGap}>
            <Text style={[styles.resendLink, { color: colors.primary }]}>Resend code</Text>
          </Pressable>
        )}
      </View>
    </AuthFormLayout>
  );
}

const styles = StyleSheet.create({
  boxes: { flexDirection: 'row', gap: 14, marginTop: 40 },
  box: {
    flex: 1,
    maxWidth: 84,
    height: 64,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxText: { fontSize: 24, fontWeight: '800' },
  resend: { alignItems: 'center', marginTop: 40 },
  resendText: { fontSize: 15 },
  resendGap: { marginTop: 16 },
  resendLink: { fontSize: 15, fontWeight: '700' },
  keypad: { flexDirection: 'row', flexWrap: 'wrap', paddingTop: 8, paddingHorizontal: 8 },
  key: {
    width: '33.333%',
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  keyText: { fontSize: 24, fontWeight: '600' },
});
