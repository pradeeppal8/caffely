import React, { useEffect, useRef } from 'react';
import { Animated, DimensionValue, ViewStyle } from 'react-native';
import { colors } from '../theme';

type Props = {
  width?: DimensionValue;
  height?: DimensionValue;
  radius?: number;
  color?: string;
  style?: ViewStyle;
};

/** Pulsing placeholder block for loading states. */
export default function Skeleton({
  width = '100%',
  height = 14,
  radius = 8,
  color = colors.creamDark,
  style,
}: Props) {
  const opacity = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.55, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[{ width, height, borderRadius: radius, backgroundColor: color, opacity }, style]}
    />
  );
}
