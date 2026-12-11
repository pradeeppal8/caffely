import React from 'react';
import { Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import Logo from '../components/Logo';
import Button from '../components/Button';
import { colors } from '../theme';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

/** Soft mosque silhouette + glow drawn in SVG so no image assets are required. */
function Backdrop() {
  return (
    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 360 780" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <RadialGradient id="glow" cx="50%" cy="30%" r="70%">
          <Stop offset="0" stopColor="#3C8B69" stopOpacity="0.9" />
          <Stop offset="1" stopColor={colors.green800} stopOpacity="1" />
        </RadialGradient>
      </Defs>
      <Rect width="360" height="780" fill="url(#glow)" />
      {/* Canopy umbrellas */}
      <Path d="M-40 140 Q 60 40 160 140 Z" fill="#fff" opacity={0.05} />
      <Path d="M200 120 Q 300 20 400 120 Z" fill="#fff" opacity={0.05} />
      <Path d="M60 140 L60 520 M300 120 L300 520" stroke="#fff" strokeWidth={6} opacity={0.05} />
      {/* Skyline */}
      <Path
        d="M0 640 L0 560 L30 560 L30 470 L36 450 L42 470 L42 560 L90 560 Q 90 500 140 480 Q 180 460 180 420 Q 180 460 220 480 Q 270 500 270 560 L318 560 L318 470 L324 450 L330 470 L330 560 L360 560 L360 640 Z"
        fill="#fff"
        opacity={0.07}
      />
      <Path d="M0 780 L0 640 L360 640 L360 780 Z" fill="#000" opacity={0.08} />
    </Svg>
  );
}

export default function WelcomeScreen({ navigation }: Props) {
  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.green800} />
      <Backdrop />
      <SafeAreaView style={styles.safe}>
        <View style={styles.logo}>
          <Logo size={20} />
        </View>

        <View style={styles.hero}>
          <Text style={styles.arabic}>السَّلَامُ عَلَيْكُمْ</Text>
          <Text style={styles.title}>Welcome to Aspiring{'\n'}Communities</Text>
          <Text style={styles.subtitle}>
            Prayer times, the Qur’an and everything happening at your mosque, in one place.
          </Text>
        </View>

        <View style={styles.actions}>
          <Button title="Get started" variant="gold" onPress={() => navigation.navigate('SignIn')} />
          <Pressable onPress={() => navigation.navigate('SignIn')} style={styles.linkBtn}>
            <Text style={styles.link}>I’ve used this app before</Text>
          </Pressable>
          <View style={styles.footer}>
            <Text style={styles.footerText}>MADE WITH </Text>
            <Text style={styles.heart}>♥</Text>
            <Text style={styles.footerText}> BY </Text>
            <Logo size={8} />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.green800 },
  safe: { flex: 1, paddingHorizontal: 24 },
  logo: { alignItems: 'center', marginTop: 12 },
  hero: { alignItems: 'center', marginTop: 72 },
  arabic: {
    color: colors.goldLight,
    fontSize: 44,
    fontWeight: '600',
    marginBottom: 20,
    writingDirection: 'rtl',
  },
  title: {
    color: colors.white,
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 36,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 16,
    paddingHorizontal: 8,
  },
  actions: { marginTop: 'auto', paddingBottom: 12 },
  linkBtn: { alignItems: 'center', paddingVertical: 18 },
  link: { color: colors.white, fontSize: 15, fontWeight: '500' },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  footerText: { color: colors.white, fontSize: 8, letterSpacing: 1 },
  heart: { color: colors.white, fontSize: 9 },
});
