import React, { useEffect, useRef, useState } from 'react';
import { Animated, GestureResponderEvent, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { G, Path, Rect } from 'react-native-svg';
import { useAppTheme } from '../../context/ThemeContext';

type Props = {
  /** Pin position, 0-1 of the map size. */
  pin: { x: number; y: number };
  /** Text in the pin bubble (e.g. initials). */
  pinLabel: string;
  /** Tap on the map; coordinates are 0-1 of the map size. */
  onPressMap?: (p: { x: number; y: number }) => void;
};

export const VB_W = 400;
export const VB_H = 700;

/** Street grid drawn once (rotated city blocks + a few avenues and a river). */
export function Streets({ minor, major, water, land }: { minor: string; major: string; water: string; land: string }) {
  const lines: string[] = [];
  for (let i = -20; i <= 30; i++) {
    lines.push(`M ${i * 34} -400 L ${i * 34} 1100`);
  }
  for (let j = -20; j <= 40; j++) {
    lines.push(`M -400 ${j * 30} L 900 ${j * 30}`);
  }
  return (
    <>
      <Rect x={0} y={0} width={VB_W} height={VB_H} fill={land} />
      <G rotation={-28} origin={`${VB_W / 2}, ${VB_H / 2}`}>
        <Path d={lines.join(' ')} stroke={minor} strokeWidth={3} />
        <Path d="M -400 220 L 900 220 M -400 470 L 900 470 M 120 -400 L 120 1100 M 290 -400 L 290 1100" stroke={major} strokeWidth={9} />
      </G>
      <Path d="M 0 610 C 90 560 160 640 250 600 C 320 570 360 620 400 600 L 400 700 L 0 700 Z" fill={water} />
      <Path d="M 330 0 C 300 80 360 140 340 220 L 400 240 L 400 0 Z" fill={water} />
    </>
  );
}

/**
 * Lightweight stand-in for a real map (no API key needed). Tapping moves the pin.
 * Swap for react-native-maps when a Google Maps key is available.
 */
/** Theme colours for the street drawing. */
export function useMapColors() {
  const { isDark } = useAppTheme();
  return {
    land: isDark ? '#2A2D35' : '#ECEEF1',
    minor: isDark ? '#3A3E48' : '#FFFFFF',
    major: isDark ? '#4A4F5B' : '#D9DDE3',
    water: isDark ? '#1E2B36' : '#C9DDF0',
  };
}

export default function StylizedMap({ pin, pinLabel, onPressMap }: Props) {
  const { colors, isDark } = useAppTheme();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const pos = useRef(new Animated.ValueXY({ x: pin.x, y: pin.y })).current;

  useEffect(() => {
    Animated.spring(pos, { toValue: { x: pin.x, y: pin.y }, friction: 7, useNativeDriver: false }).start();
  }, [pin.x, pin.y, pos]);

  const onLayout = (e: LayoutChangeEvent) =>
    setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });

  const onPress = (e: GestureResponderEvent) => {
    if (!size.w || !size.h) {
      return;
    }
    onPressMap?.({ x: e.nativeEvent.locationX / size.w, y: e.nativeEvent.locationY / size.h });
  };

  const left = pos.x.interpolate({ inputRange: [0, 1], outputRange: [0, size.w] });
  const top = pos.y.interpolate({ inputRange: [0, 1], outputRange: [0, size.h] });

  return (
    <Pressable style={styles.root} onLayout={onLayout} onPress={onPress} accessibilityLabel="Map. Tap to move the pin.">
      <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice">
        <Streets
          land={isDark ? '#2A2D35' : '#ECEEF1'}
          minor={isDark ? '#3A3E48' : '#FFFFFF'}
          major={isDark ? '#4A4F5B' : '#D9DDE3'}
          water={isDark ? '#1E2B36' : '#C9DDF0'}
        />
      </Svg>
      {size.w > 0 ? (
        <Animated.View pointerEvents="none" style={[styles.pin, { left, top }]}>
          <View style={[styles.pinHalo, { backgroundColor: colors.primary }]} />
          <View style={[styles.pinBubble, { backgroundColor: colors.primary }]}>
            <Text style={styles.pinText}>{pinLabel}</Text>
          </View>
          <View style={[styles.pinTip, { borderTopColor: colors.primary }]} />
        </Animated.View>
      ) : null}
    </Pressable>
  );
}

const PIN = 52;

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  // Anchor: the tip of the pin sits on the chosen point.
  pin: { position: 'absolute', width: PIN, marginLeft: -PIN / 2, marginTop: -PIN - 10, alignItems: 'center' },
  pinHalo: { position: 'absolute', top: -8, width: PIN + 16, height: PIN + 16, borderRadius: (PIN + 16) / 2, opacity: 0.25 },
  pinBubble: {
    width: PIN,
    height: PIN,
    borderRadius: PIN / 2,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinText: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
  pinTip: {
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -2,
  },
});
