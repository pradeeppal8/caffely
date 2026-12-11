import React, { useRef, useState } from 'react';
import { Image, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  DEFAULT_DOB,
  formatDob,
  isValidDob,
  MIN_DOB,
  parseDob,
  pickProfilePhoto,
  toDob,
} from '../../utils/profileInput';
import DatePickerSheet from '../../components/auth/DatePickerSheet';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CalendarDays, ChevronDown, Pencil, UserRound } from 'lucide-react-native';
import AuthFormLayout from '../../components/auth/AuthFormLayout';
import { AuthField } from '../../components/auth/FormControls';
import PillButton from '../../components/auth/PillButton';
import CountryPicker, { COUNTRIES, Country } from '../../components/auth/CountryPicker';
import { useAppTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'CompleteProfile'>;

export default function CompleteProfileScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const { updateProfile } = useApp();
  const phoneRef = useRef<TextInput>(null);
  const dobRef = useRef<TextInput>(null);

  const [name, setName] = useState('');
  const [country, setCountry] = useState<Country>(COUNTRIES[0]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [dateOpen, setDateOpen] = useState(false);
  const [avatarUri, setAvatarUri] = useState<string | undefined>();
  const [touched, setTouched] = useState({ phone: false, dob: false });

  const changePhoto = () => pickProfilePhoto(setAvatarUri);

  const openCalendar = () => {
    Keyboard.dismiss();
    setDateOpen(true);
  };

  const phoneDigits = phone.replace(/\D/g, '');
  const nameOk = name.trim().length >= 2;
  const phoneOk = phoneDigits.length >= 6 && phoneDigits.length <= 14;
  const dobOk = isValidDob(dob);
  const valid = nameOk && phoneOk && dobOk;

  const finish = () => {
    setTouched({ phone: true, dob: true });
    if (!valid) {
      return;
    }
    Keyboard.dismiss();
    const [firstName, ...rest] = name.trim().split(/\s+/);
    // TODO: save the profile (and avatar) on the backend here.
    updateProfile({
      firstName,
      lastName: rest.join(' '),
      nickname: firstName,
      mobile: `${country.dial} ${phone.trim()}`,
      dob,
      avatarUri,
    });
    navigation.reset({ index: 0, routes: [{ name: 'AllSet' }] });
  };

  return (
    <AuthFormLayout
      title="Complete Your Profile 👤"
      subtitle="Add the finishing touches to your profile. Let's make your coffee experience more social!"
      onBack={() => navigation.goBack()}
      footer={<PillButton title="Finish" onPress={finish} disabled={!valid} />}>
      <View style={styles.avatarWrap}>
        <Pressable
          onPress={changePhoto}
          accessibilityRole="button"
          accessibilityLabel="Change profile photo">
          <View style={[styles.avatar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
            ) : (
              <UserRound size={56} color={colors.placeholder} />
            )}
          </View>
          <View style={[styles.editBadge, { backgroundColor: colors.primary, borderColor: colors.background }]}>
            <Pencil size={12} color="#FFFFFF" strokeWidth={2.75} />
          </View>
        </Pressable>
      </View>

      <AuthField
        label="Full Name"
        value={name}
        onChangeText={setName}
        placeholder="Full Name"
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        onSubmitEditing={() => phoneRef.current?.focus()}
      />

      <AuthField
        ref={phoneRef}
        label="Phone Number"
        icon={
          <Pressable
            onPress={() => setPickerOpen(true)}
            hitSlop={8}
            style={styles.countryBtn}
            accessibilityRole="button"
            accessibilityLabel={`Country code ${country.name} ${country.dial}`}>
            <Text style={styles.flag}>{country.flag}</Text>
            <ChevronDown size={14} color={colors.textMuted} />
            <Text style={[styles.dial, { color: colors.text }]}>{country.dial}</Text>
          </Pressable>
        }
        value={phone}
        onChangeText={t => setPhone(t.replace(/[^\d ]/g, ''))}
        onBlur={() => setTouched(t => ({ ...t, phone: true }))}
        error={touched.phone && phone.length > 0 && !phoneOk ? 'Enter a valid phone number' : undefined}
        placeholder="Phone Number"
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        maxLength={18}
        returnKeyType="next"
        onSubmitEditing={() => dobRef.current?.focus()}
      />

      <AuthField
        ref={dobRef}
        label="Date of Birth"
        value={dob}
        onChangeText={t => setDob(formatDob(t))}
        onBlur={() => setTouched(t => ({ ...t, dob: true }))}
        error={touched.dob && dob.length > 0 && !dobOk ? 'Enter a valid date (MM/DD/YYYY)' : undefined}
        placeholder="MM/DD/YYYY"
        keyboardType="number-pad"
        maxLength={10}
        returnKeyType="done"
        onSubmitEditing={finish}
        right={
          <Pressable
            onPress={openCalendar}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Pick date of birth from calendar">
            <CalendarDays size={20} color={dateOpen ? colors.primary : colors.placeholder} />
          </Pressable>
        }
      />

      <DatePickerSheet
        visible={dateOpen}
        value={parseDob(dob) ?? DEFAULT_DOB}
        minimumDate={MIN_DOB}
        maximumDate={new Date()}
        onConfirm={d => {
          setDob(toDob(d));
          setTouched(t => ({ ...t, dob: true }));
        }}
        onClose={() => setDateOpen(false)}
      />

      <CountryPicker
        visible={pickerOpen}
        selected={country}
        onSelect={setCountry}
        onClose={() => setPickerOpen(false)}
      />
    </AuthFormLayout>
  );
}

const styles = StyleSheet.create({
  avatarWrap: { alignItems: 'center', marginTop: 16, marginBottom: 4 },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: { width: '100%', height: '100%' },
  editBadge: {
    position: 'absolute',
    right: 2,
    bottom: 4,
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countryBtn: { flexDirection: 'row', alignItems: 'center' },
  flag: { fontSize: 20, marginRight: 4 },
  dial: { fontSize: 15, fontWeight: '600', marginLeft: 10 },
});
