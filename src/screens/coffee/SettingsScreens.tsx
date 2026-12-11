import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Mail,
  Pencil,
  Search,
} from 'lucide-react-native';
import ScreenHeader from '../../components/coffee/ScreenHeader';
import PillButton from '../../components/auth/PillButton';
import CoffeeLogo from '../../components/auth/CoffeeLogo';
import DatePickerSheet from '../../components/auth/DatePickerSheet';
import CountryPicker, { COUNTRIES, Country } from '../../components/auth/CountryPicker';
import { AuthField } from '../../components/auth/FormControls';
import { Rule, Sheet } from '../../components/commerce/Ui';
import { APP_NAME, useAppTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import { useStore } from '../../context/StoreContext';
import {
  ABOUT_LINKS,
  APP_VERSION,
  FAQ_TOPICS,
  GENDERS,
  LANGUAGES,
  NOTIFICATION_SETTINGS,
  SECURITY_SETTINGS,
} from '../../data/account';
import { EMAIL_RE } from '../auth/authShared';
import useKeyboardPadding from '../../hooks/useKeyboardPadding';
import {
  DEFAULT_DOB,
  formatDob,
  isValidDob,
  MIN_DOB,
  parseDob,
  pickProfilePhoto,
  toDob,
} from '../../utils/profileInput';
import type { RootStackParamList } from '../../navigation/types';

/* ------------------------------------------------------------------ */
/* Shared                                                              */
/* ------------------------------------------------------------------ */

function Screen({
  title,
  onBack,
  children,
  footer,
}: {
  title: string;
  onBack: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const { colors, isDark } = useAppTheme();
  const { padding, onLayout } = useKeyboardPadding();
  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <View style={[styles.root, { paddingBottom: padding }]} onLayout={onLayout}>
        <ScreenHeader title={title} onBack={onBack} />
        {children}
        {footer ? <View style={[styles.footer, { borderTopColor: colors.divider }]}>{footer}</View> : null}
      </View>
    </SafeAreaView>
  );
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  const { colors } = useAppTheme();
  return (
    <Pressable onPress={() => onChange(!value)} style={styles.toggleRow} accessibilityRole="switch" accessibilityState={{ checked: value }}>
      <Text style={[styles.toggleLabel, { color: colors.text }]}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.primary, false: colors.dotInactive }}
        thumbColor="#FFFFFF"
      />
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/* Personal Info                                                       */
/* ------------------------------------------------------------------ */

function splitPhone(phone: string): { country: Country; number: string } {
  const match = [...COUNTRIES]
    .sort((a, b) => b.dial.length - a.dial.length)
    .find(c => phone.startsWith(c.dial + ' '));
  return match ? { country: match, number: phone.slice(match.dial.length).trim() } : { country: COUNTRIES[0], number: phone };
}

export function PersonalInfoScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'PersonalInfo'>) {
  const { colors } = useAppTheme();
  const { profile, updateProfile } = useApp();
  const initialPhone = splitPhone(profile.mobile);

  const [avatarUri, setAvatarUri] = useState(profile.avatarUri);
  const [name, setName] = useState(`${profile.firstName} ${profile.lastName}`.trim());
  const [email, setEmail] = useState(profile.email);
  const [country, setCountry] = useState<Country>(initialPhone.country);
  const [phone, setPhone] = useState(initialPhone.number);
  const [dob, setDob] = useState(profile.dob ?? '');
  const [gender, setGender] = useState(profile.gender ?? '');
  const [countryOpen, setCountryOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [genderOpen, setGenderOpen] = useState(false);

  const emailOk = EMAIL_RE.test(email.trim());
  const dobOk = !dob || isValidDob(dob);
  const valid = name.trim().length >= 2 && emailOk && dobOk;

  const save = () => {
    if (!valid) {
      return;
    }
    const [firstName, ...rest] = name.trim().split(/\s+/);
    // TODO: save to the backend.
    updateProfile({
      firstName,
      lastName: rest.join(' '),
      nickname: firstName,
      email: email.trim(),
      mobile: phone.trim() ? `${country.dial} ${phone.trim()}` : '',
      dob,
      gender,
      avatarUri,
    });
    Alert.alert('Saved', 'Your profile has been updated.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
  };

  return (
    <Screen title="Personal Info" onBack={() => navigation.goBack()} footer={<PillButton title="Save" onPress={save} disabled={!valid} />}>
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <View style={styles.avatarWrap}>
          <Pressable onPress={() => pickProfilePhoto(setAvatarUri)} accessibilityRole="button" accessibilityLabel="Change profile photo">
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              {avatarUri ? (
                <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
              ) : (
                <Text style={styles.avatarText}>
                  {name
                    .split(/\s+/)
                    .map(s => s[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </Text>
              )}
            </View>
            <View style={[styles.editBadge, { backgroundColor: colors.primary, borderColor: colors.background }]}>
              <Pencil size={12} color="#FFFFFF" strokeWidth={2.75} />
            </View>
          </Pressable>
        </View>

        <AuthField label="Full Name" value={name} onChangeText={setName} placeholder="Full Name" autoCapitalize="words" />
        <AuthField
          label="Email"
          icon={<Mail size={18} color={colors.placeholder} />}
          value={email}
          onChangeText={setEmail}
          error={email && !emailOk ? 'Enter a valid email address' : undefined}
          placeholder="Email"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <AuthField
          label="Phone Number"
          icon={
            <Pressable onPress={() => setCountryOpen(true)} hitSlop={8} style={styles.countryBtn} accessibilityLabel={`Country code ${country.dial}`}>
              <Text style={styles.flag}>{country.flag}</Text>
              <ChevronDown size={14} color={colors.textMuted} />
              <Text style={[styles.dial, { color: colors.text }]}>{country.dial}</Text>
            </Pressable>
          }
          value={phone}
          onChangeText={t => setPhone(t.replace(/[^\d ]/g, ''))}
          placeholder="Phone Number"
          keyboardType="phone-pad"
          maxLength={18}
        />
        <AuthField
          label="Date of Birth"
          value={dob}
          onChangeText={t => setDob(formatDob(t))}
          error={!dobOk ? 'Enter a valid date (MM/DD/YYYY)' : undefined}
          placeholder="MM/DD/YYYY"
          keyboardType="number-pad"
          maxLength={10}
          right={
            <Pressable onPress={() => setDateOpen(true)} hitSlop={12} accessibilityLabel="Pick date of birth from calendar">
              <CalendarDays size={20} color={colors.placeholder} />
            </Pressable>
          }
        />
        <Text style={[styles.fieldLabel, { color: colors.text }]}>Gender</Text>
        <Pressable
          onPress={() => setGenderOpen(true)}
          style={[styles.select, { backgroundColor: colors.surface }]}
          accessibilityRole="button"
          accessibilityLabel={`Gender ${gender || 'not set'}`}>
          <Text style={[styles.selectText, { color: gender ? colors.text : colors.placeholder }]}>{gender || 'Select gender'}</Text>
          <ChevronDown size={18} color={colors.textMuted} />
        </Pressable>
      </ScrollView>

      <CountryPicker visible={countryOpen} selected={country} onSelect={setCountry} onClose={() => setCountryOpen(false)} />
      <DatePickerSheet
        visible={dateOpen}
        value={parseDob(dob) ?? DEFAULT_DOB}
        minimumDate={MIN_DOB}
        maximumDate={new Date()}
        onConfirm={d => setDob(toDob(d))}
        onClose={() => setDateOpen(false)}
      />
      <Sheet visible={genderOpen} title="Gender" onClose={() => setGenderOpen(false)}>
        {GENDERS.map(g => (
          <Pressable
            key={g}
            onPress={() => {
              setGender(g);
              setGenderOpen(false);
            }}
            style={styles.sheetRow}
            accessibilityRole="radio"
            accessibilityState={{ selected: g === gender }}>
            <Text style={[styles.sheetRowText, { color: colors.text }]}>{g}</Text>
            {g === gender ? <Check size={20} color={colors.primary} strokeWidth={3} /> : null}
          </Pressable>
        ))}
      </Sheet>
    </Screen>
  );
}

/* ------------------------------------------------------------------ */
/* Notification settings                                               */
/* ------------------------------------------------------------------ */

export function NotificationSettingsScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'NotificationSettings'>) {
  const { settings, setNotificationSetting } = useStore();
  return (
    <Screen title="Notification" onBack={() => navigation.goBack()}>
      <ScrollView contentContainerStyle={styles.list}>
        {NOTIFICATION_SETTINGS.map(s => (
          <ToggleRow
            key={s.key}
            label={s.label}
            value={settings.notifications[s.key] ?? false}
            onChange={v => setNotificationSetting(s.key, v)}
          />
        ))}
      </ScrollView>
    </Screen>
  );
}

/* ------------------------------------------------------------------ */
/* Security                                                            */
/* ------------------------------------------------------------------ */

export function SecurityScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Security'>) {
  const { colors } = useAppTheme();
  const { profile } = useApp();
  const { settings, setSecuritySetting } = useStore();
  return (
    <Screen title="Security" onBack={() => navigation.goBack()}>
      <ScrollView contentContainerStyle={styles.list}>
        {SECURITY_SETTINGS.map(s => (
          <ToggleRow
            key={s.key}
            label={s.label}
            value={settings.security[s.key] ?? false}
            onChange={v => setSecuritySetting(s.key, v)}
          />
        ))}
        <Pressable
          onPress={() => Alert.alert('Device Management', 'Managing signed-in devices is coming soon.')}
          style={styles.toggleRow}
          accessibilityRole="button">
          <Text style={[styles.toggleLabel, { color: colors.text }]}>Device Management</Text>
          <ChevronRight size={20} color={colors.text} />
        </Pressable>
        <PillButton
          title="Change Password"
          variant="secondary"
          onPress={() => navigation.navigate('CreateNewPassword', { email: profile.email, mode: 'change' })}
          style={styles.changePw}
        />
      </ScrollView>
    </Screen>
  );
}

/* ------------------------------------------------------------------ */
/* Language                                                            */
/* ------------------------------------------------------------------ */

export function LanguageScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Language'>) {
  const { colors } = useAppTheme();
  const { settings, setLanguage } = useStore();
  return (
    <Screen title="Language" onBack={() => navigation.goBack()}>
      <FlatList
        data={LANGUAGES}
        keyExtractor={l => l.code}
        contentContainerStyle={styles.langList}
        renderItem={({ item }) => {
          const active = item.code === settings.language;
          return (
            <Pressable
              onPress={() => setLanguage(item.code)}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              style={[
                styles.langRow,
                { backgroundColor: colors.surface, borderColor: active ? colors.primary : colors.border },
              ]}>
              <View style={[styles.flagBox, { backgroundColor: colors.surfaceAlt }]}>
                <Text style={styles.flagBig}>{item.flag}</Text>
              </View>
              <Text style={[styles.langLabel, { color: colors.text }]}>{item.label}</Text>
              {active ? <Check size={20} color={colors.primary} strokeWidth={3} /> : null}
            </Pressable>
          );
        }}
      />
    </Screen>
  );
}

/* ------------------------------------------------------------------ */
/* Help Center                                                         */
/* ------------------------------------------------------------------ */

export function HelpCenterScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'HelpCenter'>) {
  const { colors } = useAppTheme();
  const [topic, setTopic] = useState(FAQ_TOPICS[0].key);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string | null>(FAQ_TOPICS[0].items[0].q);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    // Searching looks across every topic; otherwise show the chosen tab.
    const pool = q ? FAQ_TOPICS.flatMap(t => t.items) : FAQ_TOPICS.find(t => t.key === topic)?.items ?? [];
    return q ? pool.filter(f => `${f.q} ${f.a}`.toLowerCase().includes(q)) : pool;
  }, [topic, query]);

  return (
    <Screen title="Help Center" onBack={() => navigation.goBack()}>
      <View>
        <FlatList
          horizontal
          data={FAQ_TOPICS}
          keyExtractor={t => t.key}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          renderItem={({ item }) => {
            const active = item.key === topic;
            return (
              <Pressable
                onPress={() => {
                  setTopic(item.key);
                  setOpen(item.items[0]?.q ?? null); // first answer open, like the design
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[
                  styles.chip,
                  active ? { backgroundColor: colors.primary, borderColor: colors.primary } : { borderColor: colors.border },
                ]}>
                <Text style={[styles.chipText, { color: active ? colors.onPrimary : colors.text }]}>{item.label}</Text>
              </Pressable>
            );
          }}
        />
      </View>
      <View style={[styles.search, { backgroundColor: colors.surface }]}>
        <Search size={18} color={colors.placeholder} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search"
          placeholderTextColor={colors.placeholder}
          selectionColor={colors.primary}
          style={[styles.searchInput, { color: colors.text }]}
        />
      </View>
      <FlatList
        data={items}
        keyExtractor={f => f.q}
        contentContainerStyle={styles.faqList}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => {
          const expanded = open === item.q;
          const Chevron = expanded ? ChevronUp : ChevronDown;
          return (
            <View style={[styles.faq, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Pressable
                onPress={() => setOpen(expanded ? null : item.q)}
                style={styles.faqHead}
                accessibilityRole="button"
                accessibilityState={{ expanded }}>
                <Text style={[styles.faqQ, { color: colors.text }]}>{item.q}</Text>
                <Chevron size={20} color={colors.text} />
              </Pressable>
              {expanded ? (
                <>
                  <Rule />
                  <Text style={[styles.faqA, { color: colors.textMuted }]}>{item.a}</Text>
                </>
              ) : null}
            </View>
          );
        }}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textMuted }]}>No answers found.</Text>}
      />
    </Screen>
  );
}

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

export function AboutScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'About'>) {
  const { colors } = useAppTheme();
  return (
    <Screen title={`About ${APP_NAME}`} onBack={() => navigation.goBack()}>
      <ScrollView contentContainerStyle={styles.list}>
        <View style={styles.aboutTop}>
          <CoffeeLogo size={96} color={colors.primary} />
          <Text style={[styles.version, { color: colors.text }]}>
            {APP_NAME} v{APP_VERSION}
          </Text>
        </View>
        <Rule />
        {ABOUT_LINKS.map(l => (
          <Pressable key={l} onPress={() => Alert.alert(l, 'Coming soon.')} style={styles.toggleRow} accessibilityRole="button">
            <Text style={[styles.toggleLabel, { color: colors.text }]}>{l}</Text>
            <ChevronRight size={20} color={colors.text} />
          </Pressable>
        ))}
      </ScrollView>
    </Screen>
  );
}

const AVATAR = 112;

const styles = StyleSheet.create({
  root: { flex: 1 },
  footer: { borderTopWidth: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 },
  form: { paddingHorizontal: 24, paddingBottom: 24 },
  list: { paddingHorizontal: 24, paddingBottom: 32 },
  avatarWrap: { alignItems: 'center', marginTop: 4 },
  avatar: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: AVATAR / 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: { width: '100%', height: '100%' },
  avatarText: { color: '#FFFFFF', fontSize: 36, fontWeight: '900' },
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
  fieldLabel: { fontSize: 16, fontWeight: '700', marginTop: 20, marginBottom: 10 },
  select: {
    height: 56,
    borderRadius: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: { fontSize: 15, fontWeight: '600' },
  sheetRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 52 },
  sheetRowText: { fontSize: 16, fontWeight: '700' },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 56 },
  toggleLabel: { flex: 1, fontSize: 16, fontWeight: '700', marginRight: 12 },
  changePw: { marginTop: 16 },
  langList: { paddingHorizontal: 24, paddingBottom: 32, gap: 12 },
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderWidth: 1.5,
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 68,
  },
  flagBox: { width: 48, height: 36, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  flagBig: { fontSize: 26 },
  langLabel: { flex: 1, fontSize: 16, fontWeight: '800' },
  chips: { paddingHorizontal: 24, gap: 10, paddingBottom: 12 },
  chip: { height: 38, paddingHorizontal: 18, borderRadius: 19, borderWidth: 1.5, justifyContent: 'center' },
  chipText: { fontSize: 14, fontWeight: '700' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 50,
    borderRadius: 14,
    marginHorizontal: 24,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: 0 },
  faqList: { paddingHorizontal: 24, paddingBottom: 32, gap: 12 },
  faq: { borderRadius: 16, borderWidth: 1, padding: 16 },
  faqHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  faqQ: { flex: 1, fontSize: 15, fontWeight: '800' },
  faqA: { fontSize: 13, lineHeight: 20 },
  empty: { textAlign: 'center', marginTop: 60, fontSize: 15 },
  aboutTop: { alignItems: 'center', paddingVertical: 20 },
  version: { fontSize: 18, fontWeight: '800', marginTop: 14 },
});
