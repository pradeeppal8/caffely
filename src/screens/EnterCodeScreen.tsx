import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ChevronLeft, Lock } from 'lucide-react-native';
import Diamond from '../components/Diamond';
import Button from '../components/Button';
import { colors, radius } from '../theme';
import { useApp } from '../context/AppContext';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'EnterCode'>;
type Status = 'idle' | 'checking' | 'correct' | 'incorrect';

const CODE_LENGTH = 6;
const RESEND_SECONDS = 30;
// Demo only — replace with a call to your auth API.
const DEMO_CODE = '482106';

export default function EnterCodeScreen({ navigation, route }: Props) {
  const { destination, method } = route.params;
  const { signIn } = useApp();
  const inputRef = useRef<TextInput>(null);
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [seconds, setSeconds] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (seconds <= 0) {
      return;
    }
    const t = setTimeout(() => setSeconds(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  useEffect(() => {
    if (code.length < CODE_LENGTH) {
      setStatus('idle');
      return;
    }
    setStatus('checking');
    // Simulate server verification
    const t = setTimeout(() => setStatus(code === DEMO_CODE ? 'correct' : 'incorrect'), 400);
    return () => clearTimeout(t);
  }, [code]);

  const onChange = (text: string) => setCode(text.replace(/\D/g, '').slice(0, CODE_LENGTH));

  const focusInput = () => {
    if (status === 'incorrect') {
      setCode('');
    }
    inputRef.current?.focus();
  };

  const verify = () => {
    signIn(method === 'email' ? { email: destination } : { mobile: destination });
    navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
  };

  const resend = () => {
    setSeconds(RESEND_SECONDS);
    setCode('');
    inputRef.current?.focus();
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.green50} />
      <View style={styles.content}>
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={12}
          style={styles.back}
          accessibilityLabel="Back">
          <ChevronLeft size={22} color={colors.text} />
        </Pressable>

        <View style={styles.header}>
          <Diamond size={58}>
            <Lock size={26} color={colors.green800} strokeWidth={1.8} />
          </Diamond>
          <Text style={styles.title}>Enter your code</Text>
          <Text style={styles.subtitle}>
            We sent a 6-digit code to <Text style={styles.bold}>{destination}</Text>
          </Text>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
            <Text style={styles.change}>Change</Text>
          </Pressable>
        </View>

        <Pressable onPress={focusInput} style={styles.boxes}>
          {Array.from({ length: CODE_LENGTH }).map((_, i) => {
            const digit = code[i] ?? '';
            const isActive = i === code.length && status === 'idle';
            return (
              <View
                key={i}
                style={[
                  styles.box,
                  isActive && styles.boxActive,
                  status === 'correct' && styles.boxCorrect,
                  status === 'incorrect' && styles.boxIncorrect,
                ]}>
                <Text
                  style={[
                    styles.digit,
                    (status === 'correct' || status === 'incorrect') && styles.digitFilled,
                  ]}>
                  {digit}
                </Text>
              </View>
            );
          })}
        </Pressable>

        <TextInput
          ref={inputRef}
          value={code}
          onChangeText={onChange}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          maxLength={CODE_LENGTH}
          autoFocus
          style={styles.hiddenInput}
          caretHidden
        />

        {status === 'incorrect' && (
          <Text style={styles.error}>That code isn’t right. Tap the boxes to try again.</Text>
        )}

        <View style={styles.row}>
          <Text style={styles.muted}>Didn’t get it? Check spam</Text>
          {seconds > 0 ? (
            <Text style={styles.resendMuted}>Resend in 0:{seconds.toString().padStart(2, '0')}</Text>
          ) : (
            <Pressable onPress={resend} hitSlop={8}>
              <Text style={styles.resend}>Resend code</Text>
            </Pressable>
          )}
        </View>

        <Button
          title="Verify"
          onPress={verify}
          disabled={status !== 'correct'}
          style={styles.verify}
        />

        {__DEV__ && <Text style={styles.devHint}>Demo code: {DEMO_CODE}</Text>}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.green50 },
  content: { flex: 1, paddingHorizontal: 24 },
  back: { marginTop: 8, width: 32, height: 32, justifyContent: 'center' },
  header: { alignItems: 'center', marginTop: 8 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text, marginTop: 16 },
  subtitle: { fontSize: 14, color: colors.textMuted, marginTop: 8, textAlign: 'center' },
  bold: { fontWeight: '700', color: colors.text },
  change: {
    color: colors.green800,
    fontWeight: '600',
    marginTop: 6,
    textDecorationLine: 'underline',
  },
  boxes: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 28 },
  box: {
    width: 46,
    height: 56,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: { borderColor: colors.green700, borderWidth: 2 },
  boxCorrect: { backgroundColor: colors.green800, borderColor: colors.green800 },
  boxIncorrect: { backgroundColor: colors.red, borderColor: colors.red },
  digit: { fontSize: 22, fontWeight: '700', color: colors.text },
  digitFilled: { color: colors.white },
  hiddenInput: { position: 'absolute', opacity: 0, width: 1, height: 1 },
  error: { color: colors.red, fontSize: 13, marginTop: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  muted: { fontSize: 12, color: colors.textMuted },
  resendMuted: { fontSize: 12, color: colors.text, fontWeight: '600' },
  resend: { fontSize: 12, color: colors.green800, fontWeight: '700' },
  verify: { marginTop: 24 },
  devHint: { textAlign: 'center', color: colors.textFaint, fontSize: 11, marginTop: 16 },
});
