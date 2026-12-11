import React, { useEffect, useRef } from 'react';
import { Animated, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Svg, { Rect } from 'react-native-svg';
import { Check } from 'lucide-react-native';
import PillButton from '../../components/auth/PillButton';
import { useAppTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'AllSet'>;

const CIRCLE = 190;

/** Green circle with a phone and a check mark that pop in one after another. */
function AllSetIllustration({ color }: { color: string }) {
  const circle = useRef(new Animated.Value(0)).current;
  const phone = useRef(new Animated.Value(0)).current;
  const check = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.sequence([
      Animated.spring(circle, { toValue: 1, friction: 6, tension: 70, useNativeDriver: true }),
      Animated.spring(phone, { toValue: 1, friction: 7, tension: 60, useNativeDriver: true }),
      Animated.spring(check, { toValue: 1, friction: 4, tension: 90, useNativeDriver: true }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [circle, phone, check]);

  const circleScale = circle.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });
  const phoneY = phone.interpolate({ inputRange: [0, 1], outputRange: [40, 0] });

  return (
    <View style={styles.illustration}>
      <Animated.View
        style={[
          styles.circle,
          { backgroundColor: color, opacity: circle, transform: [{ scale: circleScale }] },
        ]}
      />
      <Animated.View style={[styles.layer, { opacity: phone, transform: [{ translateY: phoneY }] }]}>
        <Svg width={84} height={140} viewBox="0 0 84 140">
          <Rect x={2} y={2} width={80} height={136} rx={18} fill="#FFFFFF" stroke="#1A1C22" strokeWidth={4} />
          <Rect x={28} y={11} width={28} height={8} rx={4} fill="#1A1C22" />
        </Svg>
      </Animated.View>
      <Animated.View
        style={[styles.layer, styles.checkWrap, { transform: [{ scale: check }] }]}>
        <View style={[styles.check, { backgroundColor: color }]}>
          <Check size={20} color="#FFFFFF" strokeWidth={3.5} />
        </View>
      </Animated.View>
    </View>
  );
}

export default function AllSetScreen({ navigation }: Props) {
  const { colors, isDark } = useAppTheme();

  const start = () => navigation.reset({ index: 0, routes: [{ name: 'CoffeeMain' }] });

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <View style={styles.center}>
        <AllSetIllustration color={colors.primary} />
        <Text style={[styles.title, { color: colors.text }]}>You're All Set!</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Your coffee adventure begins!
        </Text>
      </View>
      <View style={[styles.footer, { borderTopColor: colors.divider }]}>
        <PillButton title="Start Exploring" onPress={start} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  illustration: {
    width: CIRCLE,
    height: CIRCLE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    position: 'absolute',
    width: CIRCLE,
    height: CIRCLE,
    borderRadius: CIRCLE / 2,
  },
  layer: { position: 'absolute' },
  checkWrap: { top: CIRCLE / 2 - 4 },
  check: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 28, fontWeight: '800', marginTop: 32 },
  subtitle: { fontSize: 16, marginTop: 14, textAlign: 'center' },
  footer: { borderTopWidth: 1, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 16 },
});
