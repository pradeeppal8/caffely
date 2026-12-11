import React, { useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  Bell,
  Bike,
  ChevronRight,
  Coffee,
  Coins,
  CreditCard,
  Eye,
  FileText,
  Gift,
  Info,
  Languages,
  LogOut,
  LucideIcon,
  MapPin,
  QrCode,
  ShieldCheck,
  TicketPercent,
  UserRound,
} from 'lucide-react-native';
import CoffeeLogo from '../../components/auth/CoffeeLogo';
import PillButton from '../../components/auth/PillButton';
import { Sheet } from '../../components/commerce/Ui';
import { useStore } from '../../context/StoreContext';
import { languageLabel } from '../../data/account';
import { APP_NAME, useAppTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';

type RowProps = {
  Icon: LucideIcon;
  label: string;
  value?: string;
  onPress?: () => void;
  right?: React.ReactNode;
  danger?: boolean;
};

function Row({ Icon, label, value, onPress, right, danger }: RowProps) {
  const { colors } = useAppTheme();
  const color = danger ? colors.danger : colors.text;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={right ? undefined : 'button'}
      style={({ pressed }) => [styles.row, pressed && onPress && { backgroundColor: colors.surface }]}>
      <Icon size={22} color={color} strokeWidth={1.8} />
      <Text style={[styles.rowLabel, { color }]}>{label}</Text>
      {value ? <Text style={[styles.rowValue, { color: colors.text }]}>{value}</Text> : null}
      {right ?? (danger ? null : <ChevronRight size={20} color={colors.text} />)}
    </Pressable>
  );
}

function SectionHeader({ title }: { title: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>{title}</Text>
      <View style={[styles.sectionLine, { backgroundColor: colors.divider }]} />
    </View>
  );
}

const soon = (what: string) => () => Alert.alert(what, 'Coming soon.');

export default function AccountScreen() {
  const { colors, isDark, toggle } = useAppTheme();
  const { profile, signOut } = useApp();
  const navigation = useNavigation();

  const fullName = `${profile.firstName} ${profile.lastName}`.trim() || 'Coffee Lover';
  const initials = fullName
    .split(/\s+/)
    .map(p => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const { settings } = useStore();
  const [logoutOpen, setLogoutOpen] = useState(false);

  const logout = () => {
    setLogoutOpen(false);
    signOut();
    navigation.reset({ index: 0, routes: [{ name: 'AuthWelcome' }] });
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <View style={styles.header}>
        <CoffeeLogo size={28} color={colors.primary} />
        <Text style={[styles.headerTitle, { color: colors.text }]}>Account</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* profile */}
        <View style={styles.profile}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            {profile.avatarUri ? (
              <Image source={{ uri: profile.avatarUri }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>{initials}</Text>
            )}
          </View>
          <View style={styles.flex}>
            <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
              {fullName}
            </Text>
            <Text style={[styles.email, { color: colors.textMuted }]} numberOfLines={1}>
              {profile.email}
            </Text>
          </View>
          <Pressable onPress={soon('My QR code')} hitSlop={10} accessibilityLabel="My QR code">
            <QrCode size={26} color={colors.text} />
          </Pressable>
        </View>
        <View style={[styles.rule, { backgroundColor: colors.divider }]} />

        <Row
          Icon={TicketPercent}
          label="Vouchers & Discounts"
          onPress={() => navigation.navigate('Vouchers')}
        />
        <Row Icon={Coins} label={`${APP_NAME} Points`} onPress={() => navigation.navigate('Points')} />
        <Row Icon={Gift} label={`${APP_NAME} Rewards`} onPress={() => navigation.navigate('Rewards')} />
        <Row
          Icon={Coffee}
          label="Favorite Coffee"
          onPress={() => navigation.navigate('FavoriteCoffee')}
        />
        <Row Icon={MapPin} label="Saved Address" onPress={() => navigation.navigate('SavedAddress')} />
        <Row Icon={CreditCard} label="Payment Methods" onPress={() => navigation.navigate('PaymentMethods')} />

        <SectionHeader title="General" />
        <Row Icon={UserRound} label="Personal Info" onPress={() => navigation.navigate('PersonalInfo')} />
        <Row Icon={Bell} label="Notification" onPress={() => navigation.navigate('NotificationSettings')} />
        <Row Icon={Bike} label="Driver Mode" onPress={() => navigation.navigate('DriverMode')} />
        <Row Icon={ShieldCheck} label="Security" onPress={() => navigation.navigate('Security')} />
        <Row
          Icon={Languages}
          label="Language"
          value={languageLabel(settings.language)}
          onPress={() => navigation.navigate('Language')}
        />
        <Row
          Icon={Eye}
          label="Dark Mode"
          onPress={toggle}
          right={
            <Switch
              value={isDark}
              onValueChange={toggle}
              trackColor={{ true: colors.primary, false: colors.dotInactive }}
              thumbColor="#FFFFFF"
              accessibilityLabel="Dark mode"
            />
          }
        />

        <SectionHeader title="About" />
        <Row Icon={FileText} label="Help Center" onPress={() => navigation.navigate('HelpCenter')} />
        <Row Icon={Info} label={`About ${APP_NAME}`} onPress={() => navigation.navigate('About')} />

        <Row Icon={LogOut} label="Logout" danger onPress={() => setLogoutOpen(true)} />
      </ScrollView>

      <Sheet
        visible={logoutOpen}
        title="Logout"
        titleColor={colors.danger}
        onClose={() => setLogoutOpen(false)}
        footer={
          <View style={styles.logoutActions}>
            <PillButton title="Cancel" variant="secondary" onPress={() => setLogoutOpen(false)} style={styles.flex} />
            <PillButton title="Yes, Logout" onPress={logout} style={styles.flex} />
          </View>
        }>
        <Text style={[styles.logoutText, { color: colors.text }]}>Are you sure you want to log out?</Text>
      </Sheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  logoutActions: { flexDirection: 'row', gap: 12 },
  logoutText: { fontSize: 16, textAlign: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerTitle: { fontSize: 22, fontWeight: '800' },
  headerSpacer: { width: 22 },
  content: { paddingBottom: 24 },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginRight: 16,
  },
  avatarImage: { width: '100%', height: '100%' },
  avatarText: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
  name: { fontSize: 18, fontWeight: '800' },
  email: { fontSize: 13, marginTop: 6 },
  rule: { height: 1, marginHorizontal: 24, marginTop: 20, marginBottom: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    height: 56,
    gap: 16,
  },
  rowLabel: { flex: 1, fontSize: 16, fontWeight: '700' },
  rowValue: { fontSize: 15, fontWeight: '600' },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 12,
    marginBottom: 4,
  },
  sectionTitle: { fontSize: 14, fontWeight: '600', marginRight: 12 },
  sectionLine: { flex: 1, height: 1 },
});
