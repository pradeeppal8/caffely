import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Mail } from 'lucide-react-native';
import AuthFormLayout, { AuthDivider } from '../../components/auth/AuthFormLayout';
import { AuthField, Checkbox, PasswordField } from '../../components/auth/FormControls';
import PillButton from '../../components/auth/PillButton';
import SuccessModal from '../../components/auth/SuccessModal';
import { useAppTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import type { RootStackParamList } from '../../navigation/types';
import { EMAIL_RE, MIN_PASSWORD, useSuccessRedirect } from './authShared';

type Props = NativeStackScreenProps<RootStackParamList, 'PasswordSignIn'>;

export default function PasswordSignInScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const { signIn } = useApp();
  const passwordRef = useRef<TextInput>(null);
  const { success, start } = useSuccessRedirect();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);

  const valid = EMAIL_RE.test(email.trim()) && password.length >= MIN_PASSWORD;

  const submit = () => {
    if (!valid || success) {
      return;
    }
    start(() => {
      signIn({ email: email.trim() });
      navigation.reset({ index: 0, routes: [{ name: 'CoffeeMain' }] });
    });
  };

  return (
    <AuthFormLayout
      title="Welcome back 👋"
      subtitle="Please enter your email & password to sign in."
      onBack={() => navigation.goBack()}
      footer={<PillButton title="Sign in" onPress={submit} disabled={!valid} />}>
      <AuthField
        label="Email"
        icon={<Mail size={18} color={colors.placeholder} />}
        value={email}
        onChangeText={setEmail}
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
        placeholder="Password"
        autoComplete="password"
        textContentType="password"
        returnKeyType="done"
        onSubmitEditing={submit}
      />

      <View style={styles.row}>
        <Checkbox checked={remember} onChange={setRemember} label="Remember me" />
        <Pressable
          hitSlop={8}
          onPress={() => navigation.navigate('ForgotPassword', { email: email.trim() })}>
          <Text style={[styles.link, { color: colors.primary }]}>Forgot password?</Text>
        </Pressable>
      </View>

      <AuthDivider />

      <View style={styles.center}>
        <Text style={[styles.muted, { color: colors.textMuted }]}>Don't have an account?</Text>
        <Pressable onPress={() => navigation.replace('SignUp')} hitSlop={8}>
          <Text style={[styles.link, { color: colors.primary }]}>  Sign up</Text>
        </Pressable>
      </View>

      <SuccessModal
        visible={success}
        title="Sign in Successful!"
        message={'Please wait...\nYou will be directed to the homepage.'}
      />
    </AuthFormLayout>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  center: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  muted: { fontSize: 14 },
  link: { fontSize: 15, fontWeight: '700' },
});
