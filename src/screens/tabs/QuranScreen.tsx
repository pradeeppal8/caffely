import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius } from '../../theme';
import { TAB_BAR_SPACE } from '../../components/TabBar';

const SURAHS = [
  { n: 1, name: 'Al-Fatihah', ar: 'الفاتحة', ayat: 7 },
  { n: 2, name: 'Al-Baqarah', ar: 'البقرة', ayat: 286 },
  { n: 3, name: "Ali 'Imran", ar: 'آل عمران', ayat: 200 },
  { n: 4, name: "An-Nisa'", ar: 'النساء', ayat: 176 },
  { n: 5, name: "Al-Ma'idah", ar: 'المائدة', ayat: 120 },
  { n: 6, name: "Al-An'am", ar: 'الأنعام', ayat: 165 },
  { n: 7, name: "Al-A'raf", ar: 'الأعراف', ayat: 206 },
  { n: 18, name: 'Al-Kahf', ar: 'الكهف', ayat: 110 },
  { n: 36, name: 'Ya-Sin', ar: 'يس', ayat: 83 },
  { n: 55, name: 'Ar-Rahman', ar: 'الرحمن', ayat: 78 },
  { n: 67, name: 'Al-Mulk', ar: 'الملك', ayat: 30 },
  { n: 112, name: 'Al-Ikhlas', ar: 'الإخلاص', ayat: 4 },
];

export default function QuranScreen() {
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <FlatList
        data={SURAHS}
        keyExtractor={s => String(s.n)}
        contentContainerStyle={styles.content}
        ListHeaderComponent={<Text style={styles.title}>Qur’an</Text>}
        ItemSeparatorComponent={Sep}
        renderItem={({ item }) => (
          <Pressable style={styles.row}>
            <View style={styles.num}>
              <Text style={styles.numText}>{item.n}</Text>
            </View>
            <View style={styles.flex}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.ayat}>{item.ayat} ayat</Text>
            </View>
            <Text style={styles.ar}>{item.ar}</Text>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

function Sep() {
  return <View style={styles.sep} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  content: { padding: 20, paddingBottom: TAB_BAR_SPACE + 16 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: 14,
  },
  num: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.green50,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '45deg' }],
  },
  numText: { color: colors.green800, fontWeight: '700', transform: [{ rotate: '-45deg' }] },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  ayat: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  ar: { fontSize: 20, color: colors.green800, fontWeight: '600' },
  sep: { height: 8 },
});
