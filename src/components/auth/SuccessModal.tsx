import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Modal, StatusBar, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useAppTheme } from '../../context/ThemeContext';
import LoadingSpinner from './LoadingSpinner';

export type SuccessIcon = 'user' | 'lock' | 'location' | 'check';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  /** Glyph inside the green badge. */
  icon?: SuccessIcon;
  /** Buttons shown instead of the loading spinner (e.g. the location prompt). */
  actions?: React.ReactNode;
  /** Android back button. */
  onRequestClose?: () => void;
};

/* ------------------------------------------------------------------ */
/* Animated badge: circle pops in, dots burst out of it, then float    */
/* ------------------------------------------------------------------ */

const BADGE_W = 180;
const BADGE_H = 160;
const CX = 90;
const CY = 80;
const BADGE_R = 58;

/** Confetti dots: position, radius, float distance and float period (ms). */
const DOTS = [
  { x: 22, y: 22, r: 8, amp: 6, period: 2600 },
  { x: 158, y: 42, r: 7, amp: 5, period: 2200 },
  { x: 88, y: 12, r: 2.5, amp: 4, period: 1800 },
  { x: 14, y: 104, r: 4.5, amp: 5, period: 2400 },
  { x: 166, y: 98, r: 2.5, amp: 4, period: 2000 },
  { x: 150, y: 130, r: 2.5, amp: 4, period: 2300 },
  { x: 46, y: 146, r: 3.5, amp: 5, period: 2100 },
  { x: 106, y: 150, r: 2, amp: 3, period: 1900 },
  { x: 8, y: 66, r: 2, amp: 3, period: 2500 },
];

function FloatingDot({
  dot,
  color,
  delay,
}: {
  dot: (typeof DOTS)[number];
  color: string;
  delay: number;
}) {
  const burst = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: 1,
          duration: dot.period / 2,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: dot.period / 2,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    const burstIn = Animated.sequence([
      Animated.delay(delay),
      Animated.spring(burst, { toValue: 1, friction: 6, tension: 70, useNativeDriver: true }),
    ]);
    burstIn.start(({ finished }) => finished && floatLoop.start());
    return () => {
      burstIn.stop();
      floatLoop.stop();
    };
  }, [burst, float, delay, dot.period]);

  // Fly out from the badge centre to the dot's resting spot, then bob up and down.
  const translateX = burst.interpolate({ inputRange: [0, 1], outputRange: [CX - dot.x, 0] });
  const burstY = burst.interpolate({ inputRange: [0, 1], outputRange: [CY - dot.y, 0] });
  const floatY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -dot.amp] });
  const scale = burst.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1.25, 1] });

  return (
    <Animated.View
      style={[
        styles.dot,
        {
          left: dot.x - dot.r,
          top: dot.y - dot.r,
          width: dot.r * 2,
          height: dot.r * 2,
          borderRadius: dot.r,
          backgroundColor: color,
          opacity: burst,
          transform: [{ translateX }, { translateY: Animated.add(burstY, floatY) }, { scale }],
        },
      ]}
    />
  );
}

function SuccessBadge({ color, icon }: { color: string; icon: SuccessIcon }) {
  const pop = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const ripple = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    const rippleLoop = Animated.loop(
      Animated.timing(ripple, {
        toValue: 1,
        duration: 1800,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    );
    const popIn = Animated.spring(pop, {
      toValue: 1,
      friction: 5,
      tension: 80,
      useNativeDriver: true,
    });
    popIn.start(({ finished }) => {
      if (finished) {
        pulseLoop.start();
        rippleLoop.start();
      }
    });
    return () => {
      popIn.stop();
      pulseLoop.stop();
      rippleLoop.stop();
    };
  }, [pop, pulse, ripple]);

  const badgeScale = Animated.multiply(
    pop.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }),
    pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }),
  );
  const rippleScale = ripple.interpolate({ inputRange: [0, 1], outputRange: [1, 1.35] });
  const rippleOpacity = ripple.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0] });

  const circle = {
    left: CX - BADGE_R,
    top: CY - BADGE_R,
    width: BADGE_R * 2,
    height: BADGE_R * 2,
    borderRadius: BADGE_R,
    backgroundColor: color,
  };

  return (
    <View style={styles.badgeArea}>
      <Animated.View
        style={[styles.abs, circle, { opacity: rippleOpacity, transform: [{ scale: rippleScale }] }]}
      />
      {DOTS.map((d, i) => (
        <FloatingDot key={`${d.x}-${d.y}`} dot={d} color={color} delay={180 + i * 55} />
      ))}
      <Animated.View
        style={[styles.abs, styles.center, circle, { opacity: pop, transform: [{ scale: badgeScale }] }]}>
        <Svg width={60} height={60} viewBox="0 0 60 60">
          {icon === 'check' ? (
            <>
              <Path
                d="M17 12 H 43 C 46 12 48 14 48 17 V 43 C 48 46 46 48 43 48 H 17 C 14 48 12 46 12 43 V 17 C 12 14 14 12 17 12 Z"
                fill="#FFFFFF"
              />
              <Path
                d="M21 30.5 L 27.5 37 L 39.5 24"
                stroke={color}
                strokeWidth={4.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </>
          ) : icon === 'location' ? (
            <>
              <Path
                d="M30 7 C 20 7 12.5 14.5 12.5 24.5 C 12.5 37.5 30 53 30 53 C 30 53 47.5 37.5 47.5 24.5 C 47.5 14.5 40 7 30 7 Z"
                fill="#FFFFFF"
              />
              <Circle cx={30} cy={24.5} r={6.5} fill={color} />
            </>
          ) : icon === 'lock' ? (
            <>
              <Path
                d="M19 27 V 20 C 19 13.5 24 9 30 9 C 36 9 41 13.5 41 20 V 27"
                stroke="#FFFFFF"
                strokeWidth={5}
                fill="none"
              />
              <Path
                d="M14 31 C 14 28.8 15.8 27 18 27 H 42 C 44.2 27 46 28.8 46 31 V 48 C 46 50.2 44.2 52 42 52 H 18 C 15.8 52 14 50.2 14 48 Z"
                fill="#FFFFFF"
              />
              <Circle cx={30} cy={38} r={3.5} fill={color} />
              <Path d="M30 40 V 45" stroke={color} strokeWidth={3.5} strokeLinecap="round" />
            </>
          ) : (
            <>
              <Circle cx={30} cy={20} r={11} fill="#FFFFFF" />
              <Path
                d="M11 46 C 11 37 19 33 30 33 C 41 33 49 37 49 46 C 49 50 46 52 42 52 H 18 C 14 52 11 50 11 46 Z"
                fill="#FFFFFF"
              />
            </>
          )}
        </Svg>
      </Animated.View>
    </View>
  );
}

/** "Sign in Successful!" style dialog shown just before redirecting to the home screen. */
export default function SuccessModal({
  visible,
  title,
  message,
  icon = 'user',
  actions,
  onRequestClose,
}: Props) {
  const { colors, isDark } = useAppTheme();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      anim.setValue(0);
      Animated.timing(anim, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.back(1.4)),
        useNativeDriver: true,
      }).start();
    }
  }, [visible, anim]);

  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] });
  const overlay = isDark ? 'rgba(10,11,14,0.78)' : 'rgba(17,24,39,0.55)';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onRequestClose}>
      <StatusBar barStyle="light-content" backgroundColor={overlay} />
      <View style={[styles.backdrop, { backgroundColor: overlay }]}>
        <Animated.View
          accessibilityViewIsModal
          accessibilityLiveRegion="polite"
          style={[
            styles.card,
            { backgroundColor: colors.dialog, opacity: anim, transform: [{ scale }] },
          ]}>
          <SuccessBadge color={colors.primary} icon={icon} />
          <Text style={[styles.title, { color: colors.primary }]}>{title}</Text>
          <Text style={[styles.message, { color: colors.text }]}>{message}</Text>
          {actions ? (
            <View style={styles.actions}>{actions}</View>
          ) : (
            <View style={styles.spinner}>
              <LoadingSpinner size={44} stroke={6} color={colors.primary} />
            </View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  badgeArea: { width: BADGE_W, height: BADGE_H },
  abs: { position: 'absolute' },
  center: { alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute' },
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  actions: { alignSelf: 'stretch', marginTop: 28, gap: 14 },
  card: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 28,
    alignItems: 'center',
    paddingTop: 32,
    paddingBottom: 36,
    paddingHorizontal: 24,
  },
  title: { fontSize: 22, fontWeight: '800', marginTop: 20, textAlign: 'center' },
  message: { fontSize: 15, lineHeight: 26, textAlign: 'center', marginTop: 14 },
  spinner: { marginTop: 28 },
});
