import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  Bell,
  ChevronRight,
  Info,
  LogOut,
  LucideIcon,
  MapPin,
  Radio,
  UserRound,
} from 'lucide-react-native';
import Diamond from '../../components/Diamond';
import Logo from '../../components/Logo';
import { TAB_BAR_SPACE } from '../../components/TabBar';
import { colors, radius } from '../../theme';
import { useApp } from '../../context/AppContext';

export default function MoreScreen() {
  const navigation = useNavigation();
  const { profile, isGuest, signOut } = useApp();
  const initials = `${profile.firstName[0] ?? ''}${profile.lastName[0] ?? ''}`.toUpperCase();

  const items: { label: string; icon: LucideIcon; onPress?: () => void }[] = [
    { label: 'My profile', icon: UserRound, onPress: () => navigation.navigate('Profile') },
    { label: 'Notifications', icon: Bell },
    { label: 'Live stream', icon: Radio },
    { label: 'Mosque location', icon: MapPin },
    { label: 'About', icon: Info },
  ];

  const logout = () => {
    signOut();
    navigation.reset({ index: 0, routes: [{ name: 'AuthWelcome' }] });
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>More</Text>

        <Pressable
          style={styles.profile}
          onPress={() => (isGuest ? logout() : navigation.navigate('Profile'))}>
          <Diamond size={44} color={colors.green800}>
            <Text style={styles.initials}>{isGuest ? 'G' : initials}</Text>
          </Diamond>
          <View style={styles.flex}>
            <Text style={styles.name}>
              {isGuest ? 'Guest' : `${profile.firstName} ${profile.lastName}`}
            </Text>
            <Text style={styles.email}>{isGuest ? 'Sign in to save your data' : profile.email}</Text>
          </View>
          <ChevronRight size={18} color={colors.textMuted} />
        </Pressable>

        <View style={styles.list}>
          {items.map((it, i) => (
            <Pressable
              key={it.label}
              onPress={it.onPress}
              style={[styles.item, i < items.length - 1 && styles.itemBorder]}>
              <it.icon size={18} color={colors.green800} />
              <Text style={styles.itemText}>{it.label}</Text>
              <ChevronRight size={16} color={colors.textFaint} />
            </Pressable>
          ))}
        </View>

        <Pressable style={[styles.list, styles.item]} onPress={logout}>
          <LogOut size={18} color={colors.red} />
          <Text style={[styles.itemText, styles.red]}>{isGuest ? 'Sign in' : 'Sign out'}</Text>
        </Pressable>

        <View style={styles.footer}>
          <Logo color={colors.textFaint} size={10} />
          <Text style={styles.version}>Version 1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  content: { padding: 20, paddingBottom: TAB_BAR_SPACE + 16 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: 14,
    marginTop: 16,
  },
  initials: { color: colors.goldLight, fontWeight: '800', fontSize: 15 },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  email: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  list: { backgroundColor: colors.white, borderRadius: radius.lg, marginTop: 16 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  itemBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  itemText: { flex: 1, fontSize: 15, color: colors.text, fontWeight: '500' },
  red: { color: colors.red },
  footer: { alignItems: 'center', marginTop: 32, gap: 6 },
  version: { fontSize: 11, color: colors.textFaint },
});
