import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Moon, Sun } from 'lucide-react-native';
import CoffeeLogo from '../../components/auth/CoffeeLogo';
import PillButton from '../../components/auth/PillButton';
import { AppleIcon, FacebookIcon, GoogleIcon, TwitterIcon } from '../../components/auth/BrandIcons';
import { APP_NAME, useAppTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import { pickGoogleAccount } from '../../services/googleAccount';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'AuthWelcome'>;

export default function AuthWelcomeScreen({ navigation }: Props) {
  const { colors, isDark, toggle } = useAppTheme();
  const { signIn, updateProfile } = useApp();
  const [busy, setBusy] = useState(false);

  /** Google: the phone's account chooser → signed in with that email → Home. */
  const continueWithGoogle = async () => {
    if (busy) {
      return;
    }
    setBusy(true);
    try {
      const email = await pickGoogleAccount();
      if (!email) {
        return; // closed the chooser
      }
      // Name from the email until the user edits the profile: pradeep.pal@gmail.com → Pradeep Pal
      const parts = email.split('@')[0].split(/[._-]+/).filter(Boolean);
      const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
      signIn({ email });
      updateProfile({
        firstName: cap(parts[0] ?? 'Coffee'),
        lastName: parts.slice(1).map(cap).join(' '),
        nickname: cap(parts[0] ?? 'Coffee'),
      });
      navigation.reset({ index: 0, routes: [{ name: 'CoffeeMain' }] });
    } catch (e) {
      Alert.alert('Continue with Google', (e as Error).message || 'Could not open your Google accounts.');
    } finally {
      setBusy(false);
    }
  };

  const social = (provider: string) =>
    provider === 'Google'
      ? continueWithGoogle()
      : Alert.alert(`Continue with ${provider}`, `${provider} sign-in is not connected yet.`);

  const providers = [
    { name: 'Google', icon: <GoogleIcon /> },
    { name: 'Apple', icon: <AppleIcon color={colors.text} /> },
    { name: 'Facebook', icon: <FacebookIcon /> },
    { name: 'Twitter', icon: <TwitterIcon /> },
  ];

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <View style={styles.topBar}>
        <Pressable
          onPress={toggle}
          hitSlop={10}
          style={[styles.themeToggle, { backgroundColor: colors.surface }]}
          accessibilityRole="button"
          accessibilityLabel={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
          {isDark ? <Sun size={18} color={colors.text} /> : <Moon size={18} color={colors.text} />}
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <CoffeeLogo size={92} color={colors.primary} cutoutColor={colors.background} />
          <Text style={[styles.brand, { color: colors.text }]}>{APP_NAME}</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Let's dive in into your account!
          </Text>
        </View>

        <View style={styles.socials}>
          {providers.map(p => (
            <PillButton
              key={p.name}
              title={`Continue with ${p.name}`}
              variant="outline"
              icon={p.icon}
              onPress={() => social(p.name)}
              style={styles.social}
            />
          ))}
        </View>

        <PillButton
          title="Sign in with password"
          onPress={() => navigation.navigate('PasswordSignIn')}
          style={styles.primary}
        />

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textMuted }]}>
            Don't have an account?
          </Text>
          <Pressable onPress={() => navigation.navigate('SignUp')} hitSlop={8}>
            <Text style={[styles.link, { color: colors.primary }]}>  Sign up</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: { alignItems: 'flex-end', paddingHorizontal: 20, paddingTop: 8 },
  themeToggle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 24, justifyContent: 'center' },
  header: { alignItems: 'center', marginTop: 8, marginBottom: 40 },
  brand: { fontSize: 34, fontWeight: '800', marginTop: 18 },
  subtitle: { fontSize: 16, marginTop: 20 },
  socials: { gap: 16 },
  social: { height: 58 },
  primary: { marginTop: 40 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 40,
  },
  footerText: { fontSize: 14 },
  link: { fontSize: 14, fontWeight: '700' },
});
