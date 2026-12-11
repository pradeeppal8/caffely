import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react-native';
import Diamond from '../components/Diamond';
import Button from '../components/Button';
import { colors, radius } from '../theme';
import { Profile, useApp } from '../context/AppContext';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

function Field({ label, style, ...rest }: TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput placeholderTextColor={colors.textFaint} style={[styles.input, style]} {...rest} />
    </View>
  );
}

export default function ProfileScreen({ navigation }: Props) {
  const { profile, updateProfile, signOut } = useApp();
  const [form, setForm] = useState<Profile>(profile);
  const [editingAddress, setEditingAddress] = useState(false);

  const set = (key: keyof Profile) => (v: string) => setForm(f => ({ ...f, [key]: v }));
  const dirty = JSON.stringify(form) !== JSON.stringify(profile);
  const initials = `${form.firstName[0] ?? ''}${form.lastName[0] ?? ''}`.toUpperCase() || '?';

  const save = () => {
    updateProfile(form);
    setEditingAddress(false);
    Alert.alert('Saved', 'Your profile has been updated.');
  };

  const doSignOut = () => {
    signOut();
    navigation.reset({ index: 0, routes: [{ name: 'AuthWelcome' }] });
  };

  const confirmDelete = () =>
    Alert.alert(
      'Delete account?',
      'This permanently removes your profile, donations history and bookings.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: doSignOut },
      ],
    );

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.cream} />
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.headerSide}>
          <ChevronLeft size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>My profile</Text>
        <Pressable onPress={save} disabled={!dirty} hitSlop={12} style={styles.headerSideRight}>
          <Text style={[styles.save, !dirty && styles.saveDisabled]}>Save</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.avatarWrap}>
            <Diamond size={76} color={colors.green800}>
              <Text style={styles.initials}>{initials}</Text>
            </Diamond>
          </View>

          <Field
            label="What should we call you?"
            value={form.nickname}
            onChangeText={set('nickname')}
            placeholder="Nickname"
          />

          <View style={styles.row}>
            <View style={styles.flex}>
              <Field label="First name" value={form.firstName} onChangeText={set('firstName')} />
            </View>
            <View style={styles.flex}>
              <Field label="Last name" value={form.lastName} onChangeText={set('lastName')} />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputRow}>
              <TextInput
                value={form.email}
                onChangeText={v => setForm(f => ({ ...f, email: v, emailVerified: v === profile.email && profile.emailVerified }))}
                keyboardType="email-address"
                autoCapitalize="none"
                style={[styles.input, styles.flex, styles.noBorder]}
              />
              {form.emailVerified && (
                <View style={styles.verified}>
                  <Check size={11} color={colors.green800} strokeWidth={3} />
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              )}
            </View>
          </View>

          <Field
            label="Mobile number"
            value={form.mobile}
            onChangeText={set('mobile')}
            placeholder="Add a mobile number"
            keyboardType="phone-pad"
          />

          <Pressable style={styles.addressCard} onPress={() => setEditingAddress(e => !e)}>
            <View style={styles.flex}>
              <Text style={styles.addressTitle}>Home address</Text>
              {editingAddress ? (
                <TextInput
                  value={form.address}
                  onChangeText={set('address')}
                  multiline
                  autoFocus
                  style={styles.addressInput}
                />
              ) : (
                <Text style={styles.addressText} numberOfLines={2}>
                  {form.address || 'Add your address for Gift Aid'}
                </Text>
              )}
            </View>
            <ChevronRight
              size={18}
              color={colors.textMuted}
              style={editingAddress ? styles.rotated : undefined}
            />
          </Pressable>

          <Button
            title="Sign out"
            variant="outlineDanger"
            onPress={doSignOut}
            style={styles.signOut}
          />
          <Pressable onPress={confirmDelete} style={styles.deleteBtn}>
            <Text style={styles.deleteText}>Delete my account</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 52,
  },
  headerSide: { width: 60 },
  headerSideRight: { width: 60, alignItems: 'flex-end' },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '700', color: colors.text },
  save: { fontSize: 15, fontWeight: '700', color: colors.green800 },
  saveDisabled: { opacity: 0.4 },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  avatarWrap: { alignItems: 'center', marginVertical: 12 },
  initials: { color: colors.goldLight, fontSize: 28, fontWeight: '800' },
  row: { flexDirection: 'row', gap: 12 },
  field: { marginTop: 14 },
  label: { fontSize: 12, color: colors.textMuted, marginBottom: 6, fontWeight: '500' },
  input: {
    height: 46,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    fontSize: 14,
    color: colors.text,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingRight: 8,
  },
  noBorder: { borderWidth: 0 },
  verified: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.green100,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  verifiedText: { fontSize: 11, color: colors.green800, fontWeight: '700' },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginTop: 18,
    gap: 8,
  },
  addressTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  addressText: { fontSize: 12, color: colors.textMuted, marginTop: 3 },
  addressInput: {
    fontSize: 13,
    color: colors.text,
    marginTop: 6,
    padding: 8,
    borderRadius: radius.sm,
    backgroundColor: colors.cream,
    minHeight: 56,
    textAlignVertical: 'top',
  },
  rotated: { transform: [{ rotate: '90deg' }] },
  signOut: { marginTop: 32 },
  deleteBtn: { alignItems: 'center', paddingVertical: 16 },
  deleteText: { color: colors.red, fontSize: 14, fontWeight: '600' },
});
