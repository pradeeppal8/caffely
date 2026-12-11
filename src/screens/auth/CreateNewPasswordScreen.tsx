import React, { useRef, useState } from 'react';
import { TextInput } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AuthFormLayout from '../../components/auth/AuthFormLayout';
import { PasswordField } from '../../components/auth/FormControls';
import PillButton from '../../components/auth/PillButton';
import SuccessModal from '../../components/auth/SuccessModal';
import { useApp } from '../../context/AppContext';
import type { RootStackParamList } from '../../navigation/types';
import { MIN_PASSWORD, useSuccessRedirect } from './authShared';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateNewPassword'>;

export default function CreateNewPasswordScreen({ navigation, route }: Props) {
  const { signIn } = useApp();
  const confirmRef = useRef<TextInput>(null);
  const { success, start } = useSuccessRedirect();
  const changing = route.params.mode === 'change';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [touched, setTouched] = useState({ password: false, confirm: false });

  const passwordOk = password.length >= MIN_PASSWORD;
  const matches = confirm.length > 0 && confirm === password;
  const valid = passwordOk && matches;

  const submit = () => {
    setTouched({ password: true, confirm: true });
    if (!valid || success) {
      return;
    }
    // TODO: send the new password to the backend here.
    start(() => {
      if (changing) {
        navigation.goBack();
        return;
      }
      signIn({ email: route.params.email });
      navigation.reset({ index: 0, routes: [{ name: 'CoffeeMain' }] });
    });
  };

  return (
    <AuthFormLayout
      title="Create new password 🔒"
      subtitle="Create your new password. If you forget it, then you have to do forgot password."
      onBack={() => navigation.goBack()}
      footer={<PillButton title="Continue" onPress={submit} disabled={!valid} />}>
      <PasswordField
        label="New Password"
        value={password}
        onChangeText={setPassword}
        onBlur={() => setTouched(t => ({ ...t, password: true }))}
        error={
          touched.password && !passwordOk
            ? `Use at least ${MIN_PASSWORD} characters`
            : undefined
        }
        placeholder="New Password"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        onSubmitEditing={() => confirmRef.current?.focus()}
      />
      <PasswordField
        ref={confirmRef}
        label="Confirm New Password"
        value={confirm}
        onChangeText={setConfirm}
        onBlur={() => setTouched(t => ({ ...t, confirm: true }))}
        error={touched.confirm && confirm.length > 0 && !matches ? 'Passwords do not match' : undefined}
        placeholder="Confirm New Password"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="done"
        onSubmitEditing={submit}
      />

      <SuccessModal
        visible={success}
        icon="lock"
        title={changing ? 'Password Changed!' : 'Reset Password\nSuccessful!'}
        message={changing ? 'Your new password is saved.' : 'Please wait...\nYou will be directed to the homepage.'}
      />
    </AuthFormLayout>
  );
}
