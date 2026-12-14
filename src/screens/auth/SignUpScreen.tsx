import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Mail } from 'lucide-react-native';
import AuthFormLayout, { AuthDivider } from '../../components/auth/AuthFormLayout';
import { AuthField, Checkbox, PasswordField } from '../../components/auth/FormControls';
import PillButton from '../../components/auth/PillButton';
import { APP_NAME, useAppTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import type { RootStackParamList } from '../../navigation/types';
import { EMAIL_RE, MIN_PASSWORD } from './authShared';

type Props = NativeStackScreenProps<RootStackParamList, 'SignUp'>;

export default function SignUpScreen({ navigation, route }: Props) {
  const { colors } = useAppTheme();
  const { signIn, inviteCode } = useApp();
  const passwordRef = useRef<TextInput>(null);
  const referralRef = useRef<TextInput>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referral, setReferral] = useState(route.params?.referral ?? inviteCode ?? '');

  // A referral link opened while this screen is already showing.
  useEffect(() => {
    if (route.params?.referral) {
      setReferral(route.params.referral);
    }
  }, [route.params?.referral]);
  const [agreed, setAgreed] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });

  const emailOk = EMAIL_RE.test(email.trim());
  const passwordOk = password.length >= MIN_PASSWORD;
  const valid = emailOk && passwordOk && agreed;

  const submit = () => {
    setTouched({ email: true, password: true });
    if (!valid) {
      return;
    }
    Keyboard.dismiss();
    // TODO: create the account on the backend here (send `referral.trim()` if present).
    signIn({ email: email.trim() });
    navigation.navigate('CompleteProfile');
  };

  return (
    <AuthFormLayout
      title="Create Account 👩‍💻"
      subtitle="Sign up to unlock the world of coffee."
      onBack={() => navigation.goBack()}
      footer={<PillButton title="Sign up" onPress={submit} disabled={!valid} />}>
      <AuthField
        label="Email"
        icon={<Mail size={18} color={colors.placeholder} />}
        value={email}
        onChangeText={setEmail}
        onBlur={() => setTouched(t => ({ ...t, email: true }))}
        error={touched.email && email.length > 0 && !emailOk ? 'Enter a valid email address' : undefined}
        placeholder="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <PasswordField
        ref={passwordRef}
        label="Password"
        value={password}
        onChangeText={setPassword}
        onBlur={() => setTouched(t => ({ ...t, password: true }))}
        error={
          touched.password && password.length > 0 && !passwordOk
            ? `Use at least ${MIN_PASSWORD} characters`
            : undefined
        }
        placeholder="Password"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        onSubmitEditing={() => referralRef.current?.focus()}
      />
      <AuthField
        ref={referralRef}
        label="Referral Code (optional)"
        value={referral}
        onChangeText={t => setReferral(t.toUpperCase())}
        placeholder="Referral Code"
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={16}
        returnKeyType="done"
        onSubmitEditing={submit}
      />

      <View style={styles.terms}>
        <Checkbox
          checked={agreed}
          onChange={setAgreed}
          label={
            <Text style={[styles.termsText, { color: colors.text }]}>
              I agree to {APP_NAME}{' '}
              <Text style={{ color: colors.primary }}>Terms & Conditions</Text>.
            </Text>
          }
        />
      </View>

      <AuthDivider />

      <View style={styles.center}>
        <Text style={[styles.muted, { color: colors.textMuted }]}>Already have an account?</Text>
        <Pressable onPress={() => navigation.replace('PasswordSignIn')} hitSlop={8}>
          <Text style={[styles.link, { color: colors.primary }]}>  Sign in</Text>
        </Pressable>
      </View>
    </AuthFormLayout>
  );
}

const styles = StyleSheet.create({
  terms: { marginTop: 24 },
  termsText: { fontSize: 15, fontWeight: '700', flexShrink: 1 },
  center: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  muted: { fontSize: 14 },
  link: { fontSize: 15, fontWeight: '700' },
});
