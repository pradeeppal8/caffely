import React, { useEffect, useRef, useState } from 'react';
import { Animated, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import CoffeeLogo from '../../components/auth/CoffeeLogo';
import LoadingSpinner from '../../components/auth/LoadingSpinner';
import { APP_NAME, useAppTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const SPLASH_MS = 2200;

export default function SplashScreen({ navigation }: Props) {
  const { colors, isDark } = useAppTheme();
  const insets = useSafeAreaInsets();
  // Starts fully visible: it sits exactly on top of the native launch screen (LaunchScreen.kt),
  // so the switch from native to JS is invisible.
  const fade = useRef(new Animated.Value(1)).current;

  const { inviteCode, signedIn, ready } = useApp();
  const inviteRef = useRef(inviteCode);
  inviteRef.current = inviteCode;
  const [timeUp, setTimeUp] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setTimeUp(true), SPLASH_MS);
    return () => clearTimeout(t);
  }, [fade]);

  // After the splash time, once the saved session has been read: signed in → Home,
  // otherwise the onboarding / sign-up flow.
  useEffect(() => {
    if (!timeUp || !ready) {
      return;
    }
    const code = inviteRef.current;
    if (signedIn) {
      navigation.reset({ index: 0, routes: [{ name: 'CoffeeMain' }] });
    } else if (code) {
      // Opened from a friend's referral QR: go straight to Sign Up with the code filled in.
      navigation.reset({
        index: 1,
        routes: [{ name: 'AuthWelcome' }, { name: 'SignUp', params: { referral: code } }],
      });
    } else {
      navigation.replace('Onboarding');
    }
  }, [timeUp, ready, signedIn, navigation]);

  const scale = fade.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] });

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <Animated.View style={[styles.center, { opacity: fade, transform: [{ scale }] }]}>
        <CoffeeLogo size={124} color={colors.primary} />
        <Animated.Text style={[styles.brand, { color: colors.text }]}>{APP_NAME}</Animated.Text>
      </Animated.View>
      <View style={[styles.loader, { bottom: insets.bottom + 72 }]}>
        <LoadingSpinner size={46} stroke={6} color={colors.primary} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center' },
  brand: { fontSize: 34, fontWeight: '800', marginTop: 18, letterSpacing: 0.3 },
  loader: { position: 'absolute', alignSelf: 'center' },
});
