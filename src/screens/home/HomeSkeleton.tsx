import React from 'react';
import { StyleSheet, View } from 'react-native';
import Skeleton from '../../components/Skeleton';
import { colors, radius } from '../../theme';

/** Loading state that mirrors the Home layout. */
export default function HomeSkeleton() {
  const onGreen = 'rgba(255,255,255,0.14)';
  return (
    <View style={styles.wrap}>
      <Skeleton width={110} height={20} />
      <Skeleton width={160} height={10} style={styles.mt8} />

      <View style={styles.card}>
        <Skeleton width={90} height={14} color={onGreen} />
        <Skeleton width={70} height={10} color={onGreen} style={styles.mt8} />
        <View style={styles.row}>
          <Skeleton width="30%" height={40} radius={10} color={onGreen} />
          <Skeleton width="30%" height={40} radius={10} color={onGreen} />
        </View>
        <Skeleton height={34} radius={10} color={onGreen} style={styles.mt16} />
      </View>

      <View style={styles.tiles}>
        {[0, 1, 2, 3].map(i => (
          <Skeleton key={i} width="22%" height={64} radius={radius.md} color={colors.green50} />
        ))}
      </View>

      <Skeleton width={140} height={14} style={styles.mt24} />
      <Skeleton height={200} radius={radius.lg} style={styles.mt12} />
      <Skeleton width={180} height={14} style={styles.mt24} />
      <Skeleton height={70} radius={radius.md} style={styles.mt12} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingTop: 16 },
  card: {
    marginTop: 16,
    backgroundColor: colors.green800,
    borderRadius: radius.lg,
    padding: 16,
  },
  row: { flexDirection: 'row', gap: 12, marginTop: 16 },
  tiles: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  mt8: { marginTop: 8 },
  mt12: { marginTop: 12 },
  mt16: { marginTop: 16 },
  mt24: { marginTop: 24 },
});
