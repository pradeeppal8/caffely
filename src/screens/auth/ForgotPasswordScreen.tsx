import React, { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Mail } from 'lucide-react-native';
import AuthFormLayout from '../../components/auth/AuthFormLayout';
import { AuthField } from '../../components/auth/FormControls';
import PillButton from '../../components/auth/PillButton';
import { useAppTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';
import { EMAIL_RE } from './authShared';

type Props = NativeStackScreenProps<RootStackParamList, 'ForgotPassword'>;

export default function ForgotPasswordScreen({ navigation, route }: Props) {
  const { colors } = useAppTheme();
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [touched, setTouched] = useState(false);

  const valid = EMAIL_RE.test(email.trim());

  const submit = () => {
    setTouched(true);
    if (!valid) {
      return;
    }
    // TODO: call the "send reset OTP" API here.
    navigation.navigate('OtpVerification', { email: email.trim() });
  };

  return (
    <AuthFormLayout
      title="Reset your password 🔑"
      subtitle="Please enter your email and we will send an OTP code in the next step to reset your password."
      onBack={() => navigation.goBack()}
      footer={<PillButton title="Continue" onPress={submit} disabled={!valid} />}>
      <AuthField
        label="Email"
        icon={<Mail size={18} color={colors.placeholder} />}
        value={email}
        onChangeText={setEmail}
        onBlur={() => setTouched(true)}
        error={touched && email.length > 0 && !valid ? 'Enter a valid email address' : undefined}
        placeholder="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={submit}
      />
    </AuthFormLayout>
  );
}
