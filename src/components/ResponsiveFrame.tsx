import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../context/ThemeContext';
import { useAppDimensions } from '../hooks/useAppDimensions';

/** Centres the whole app in a phone-width column on tablets / TVs (no-op on phones). */
export default function ResponsiveFrame({ children }: { children: React.ReactNode }) {
  const { colors } = useAppTheme();
  const { width, isWide } = useAppDimensions();
  // Same view tree on every size so rotating / resizing never remounts the navigator.
  return (
    <View style={[styles.outer, { backgroundColor: isWide ? (colors.isDark ? '#0E0F13' : '#E9EBEF') : colors.background }]}>
      <View
        style={[
          styles.column,
          { width, backgroundColor: colors.background },
          isWide && styles.edges,
          isWide && (colors.isDark ? styles.edgesDark : styles.edgesLight),
        ]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { flex: 1, alignItems: 'center' },
  column: { flex: 1, overflow: 'hidden' },
  edges: { borderLeftWidth: StyleSheet.hairlineWidth, borderRightWidth: StyleSheet.hairlineWidth },
  edgesDark: { borderColor: '#262A35' },
  edgesLight: { borderColor: '#D9DCE2' },
});
