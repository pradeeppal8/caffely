import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { colors } from '../theme';

type Props = {
  size?: number;
  color?: string;
  children?: React.ReactNode;
  style?: ViewStyle;
};

/** Rounded square rotated 45° with upright content — used for icons and avatar. */
export default function Diamond({ size = 64, color = colors.green100, children, style }: Props) {
  return (
    <View style={[{ width: size * 1.3, height: size * 1.3 }, styles.wrap, style]}>
      <View
        style={[
          styles.shape,
          { width: size, height: size, borderRadius: size * 0.24, backgroundColor: color },
        ]}
      />
      <View style={StyleSheet.absoluteFill}>
        <View style={styles.center}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  shape: { transform: [{ rotate: '45deg' }] },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
