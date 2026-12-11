import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Check, X } from 'lucide-react-native';
import Diamond from '../components/Diamond';
import MosqueIcon from '../components/MosqueIcon';
import Button from '../components/Button';
import { colors, radius } from '../theme';
import { useApp } from '../context/AppContext';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'SignIn'>;
type Method = 'email' | 'mobile';

const BENEFITS = [
  'Prayer times & salah reminders in one place',
  'Your donations saved across all your devices',
  'Event bookings and course tracking',
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function SignInScreen({ navigation }: Props) {
  const { continueAsGuest } = useApp();
  const [method, setMethod] = useState<Method>('email');
  const [value, setValue] = useState('');
  const [touched, setTouched] = useState(false);

  const digits = value.replace(/\D/g, '');
  const valid = method === 'email' ? EMAIL_RE.test(value.trim()) : digits.length >= 10;

  const switchMethod = (m: Method) => {
    setMethod(m);
    setValue('');
    setTouched(false);
  };

  const sendCode = () => {
    setTouched(true);
    if (!valid) {
      return;
    }
    navigation.navigate('EnterCode', { destination: value.trim(), method });
  };

  const guest = () => {
    continueAsGuest();
    navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.green50} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Pressable
            style={styles.close}
            hitSlop={12}
            onPress={() => navigation.goBack()}
            accessibilityLabel="Close">
            <X size={16} color={colors.textMuted} />
          </Pressable>

          <View style={styles.header}>
            <Diamond size={58}>
              <MosqueIcon size={28} color={colors.green800} />
            </Diamond>
            <Text style={styles.title}>Sign in</Text>
            <Text style={styles.subtitle}>
              We’ll send you a login code. No password to remember.
            </Text>
          </View>

          <View style={styles.segment}>
            {(['email', 'mobile'] as Method[]).map(m => {
              const active = method === m;
              return (
                <Pressable
                  key={m}
                  onPress={() => switchMethod(m)}
                  style={[styles.segmentItem, active && styles.segmentActive]}>
                  <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                    {m === 'email' ? 'Email' : 'Mobile Number'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>{method === 'email' ? 'Email address' : 'Mobile number'}</Text>
          <TextInput
            value={value}
            onChangeText={setValue}
            onBlur={() => setTouched(true)}
            placeholder={method === 'email' ? 'name@example.com' : '07700 900123'}
            placeholderTextColor={colors.textFaint}
            keyboardType={method === 'email' ? 'email-address' : 'phone-pad'}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete={method === 'email' ? 'email' : 'tel'}
            returnKeyType="send"
            onSubmitEditing={sendCode}
            style={[styles.input, touched && !valid && styles.inputError]}
          />
          {touched && !valid && (
            <Text style={styles.error}>
              {method === 'email' ? 'Enter a valid email address' : 'Enter a valid mobile number'}
            </Text>
          )}

          <Button title="Send code" onPress={sendCode} style={styles.sendBtn} />

          <View style={styles.benefits}>
            {BENEFITS.map(b => (
              <View key={b} style={styles.benefit}>
                <Check size={14} color={colors.green700} strokeWidth={2.5} />
                <Text style={styles.benefitText}>{b}</Text>
              </View>
            ))}
          </View>

          <View style={styles.bottom}>
            <Pressable onPress={guest} hitSlop={8}>
              <Text style={styles.guest}>Continue as guest</Text>
            </Pressable>
            <Text style={styles.legal}>
              By continuing you agree to the mosque’s privacy notice.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.green50 },
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 24 },
  close: {
    alignSelf: 'flex-end',
    marginTop: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: { alignItems: 'center', marginTop: 8 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text, marginTop: 16 },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    paddingHorizontal: 24,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    padding: 4,
    marginTop: 24,
  },
  segmentItem: {
    flex: 1,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: { backgroundColor: colors.green800 },
  segmentText: { fontSize: 14, fontWeight: '600', color: colors.text },
  segmentTextActive: { color: colors.white },
  label: { fontSize: 13, color: colors.textMuted, marginTop: 20, marginBottom: 6 },
  input: {
    height: 48,
    backgroundColor: colors.white,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    fontSize: 15,
    color: colors.text,
  },
  inputError: { borderColor: colors.red },
  error: { color: colors.red, fontSize: 12, marginTop: 6 },
  sendBtn: { marginTop: 16 },
  benefits: { marginTop: 20, gap: 8 },
  benefit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: radius.pill,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  benefitText: { fontSize: 13, color: colors.text, flex: 1 },
  bottom: { marginTop: 'auto', paddingTop: 32, alignItems: 'center' },
  guest: { fontSize: 16, fontWeight: '700', color: colors.green800 },
  legal: { fontSize: 12, color: colors.textMuted, marginTop: 10, textAlign: 'center' },
});
