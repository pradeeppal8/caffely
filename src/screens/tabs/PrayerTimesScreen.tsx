import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Compass } from 'lucide-react-native';
import { colors, radius } from '../../theme';
import { jumuah, prayers } from '../../data/mock';
import { format12h, formatCountdown, formatGregorian, formatHijri } from '../../utils/dates';
import useNextPrayer from '../../hooks/useNextPrayer';
import { TAB_BAR_SPACE } from '../../components/TabBar';

const fmt = (t?: string) => {
  if (!t) {
    return '—';
  }
  const f = format12h(t);
  return `${f.time} ${f.suffix}`;
};

export default function PrayerTimesScreen() {
  const { now, next, msUntil } = useNextPrayer();
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Prayer times</Text>
        <Text style={styles.date}>
          {formatGregorian(now)} · <Text style={styles.hijri}>{formatHijri(now)}</Text>
        </Text>

        <View style={styles.banner}>
          <Text style={styles.bannerLabel}>Next: {next.name}</Text>
          <Text style={styles.bannerValue}>in {formatCountdown(msUntil)}</Text>
        </View>

        <View style={styles.table}>
          <View style={[styles.row, styles.headRow]}>
            <Text style={[styles.cell, styles.head, styles.nameCol]}>Prayer</Text>
            <Text style={[styles.cell, styles.head]}>Begins</Text>
            <Text style={[styles.cell, styles.head]}>Jamā‘ah</Text>
          </View>
          {prayers.map(p => {
            const active = p.name === next.name;
            return (
              <View key={p.name} style={[styles.row, active && styles.activeRow]}>
                <Text style={[styles.cell, styles.nameCol, styles.name, active && styles.activeText]}>
                  {p.name}
                </Text>
                <Text style={[styles.cell, active && styles.activeText]}>{fmt(p.begins)}</Text>
                <Text style={[styles.cell, styles.bold, active && styles.activeGold]}>
                  {fmt(p.jamaah)}
                </Text>
              </View>
            );
          })}
          <View style={styles.row}>
            <Text style={[styles.cell, styles.nameCol, styles.name]}>{jumuah.name}</Text>
            <Text style={styles.cell}>—</Text>
            <Text style={[styles.cell, styles.bold]}>{fmt(jumuah.begins)}</Text>
          </View>
        </View>

        <View style={styles.qibla}>
          <Compass size={22} color={colors.green800} />
          <View>
            <Text style={styles.qiblaTitle}>Qibla direction</Text>
            <Text style={styles.qiblaSub}>119° from North (Manchester)</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  content: { padding: 20, paddingBottom: TAB_BAR_SPACE + 16 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  date: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  hijri: { color: colors.green700, fontWeight: '600' },
  banner: {
    marginTop: 16,
    backgroundColor: colors.green800,
    borderRadius: radius.lg,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bannerLabel: { color: colors.white, fontSize: 18, fontWeight: '700' },
  bannerValue: { color: colors.goldLight, fontSize: 16, fontWeight: '700' },
  table: { marginTop: 16, backgroundColor: colors.white, borderRadius: radius.lg, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  headRow: { backgroundColor: colors.green50 },
  activeRow: { backgroundColor: colors.green700 },
  cell: { flex: 1, fontSize: 14, color: colors.text },
  nameCol: { flex: 1.2 },
  head: { fontSize: 12, fontWeight: '700', color: colors.green800 },
  name: { fontWeight: '600' },
  bold: { fontWeight: '700' },
  activeText: { color: colors.white },
  activeGold: { color: colors.goldLight },
  qibla: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: 16,
  },
  qiblaTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  qiblaSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
});
