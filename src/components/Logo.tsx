import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '../theme';

type Props = { color?: string; size?: number };

/** "DOMESPACE" wordmark where the O is drawn as a small dome. */
export default function Logo({ color = colors.white, size = 18 }: Props) {
  const dome = size * 0.95;
  return (
    <View style={styles.row}>
      <Text style={[styles.text, { color, fontSize: size }]}>D</Text>
      <Svg width={dome} height={dome} viewBox="0 0 24 24" style={styles.dome}>
        <Path d="M12 1.5v3" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
        <Circle cx={12} cy={13.5} r={8.5} stroke={color} strokeWidth={1.8} fill="none" />
      </Svg>
      <Text style={[styles.text, { color, fontSize: size }]}>MESPACE</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  text: { fontWeight: '300', letterSpacing: 2 },
  dome: { marginHorizontal: 1, marginTop: -2 },
});
