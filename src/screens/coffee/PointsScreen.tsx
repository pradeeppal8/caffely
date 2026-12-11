import React, { useState } from 'react';
import { Alert, FlatList, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Svg, { Path } from 'react-native-svg';
import { ChevronRight, ScanLine } from 'lucide-react-native';
import ScreenHeader from '../../components/coffee/ScreenHeader';
import { APP_NAME, useAppTheme } from '../../context/ThemeContext';
import { useStore } from '../../context/StoreContext';
import { formatDateTime, POINTS_PER_DOLLAR } from '../../data/rewards';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Points'>;

const PREVIEW = 6;

function Separator() {
  const { colors } = useAppTheme();
  return <View style={[styles.sep, { backgroundColor: colors.divider }]} />;
}

export default function PointsScreen({ navigation }: Props) {
  const { colors, isDark } = useAppTheme();
  const { pointsHistory, pointsBalance } = useStore();
  const [showAll, setShowAll] = useState(false);
  const history = showAll ? pointsHistory : pointsHistory.slice(0, PREVIEW);

  const info = () =>
    Alert.alert(
      `${APP_NAME} Points`,
      `Earn points with every order. ${POINTS_PER_DOLLAR} points = $1.00, and you can use them to pay.`,
    );

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <ScreenHeader title={`${APP_NAME} Points`} onBack={() => navigation.goBack()} onInfo={info} />

      <FlatList
        data={history}
        keyExtractor={e => e.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <View style={[styles.card, { backgroundColor: colors.primary }]}>
              <Svg style={StyleSheet.absoluteFill} viewBox="0 0 340 150" preserveAspectRatio="none">
                <Path d="M170 0 L250 0 L210 70 Z" fill="#FFFFFF" opacity={0.08} />
                <Path d="M120 150 L180 60 L240 150 Z" fill="#FFFFFF" opacity={0.06} />
                <Path d="M250 30 L340 0 L340 110 Z" fill="#000000" opacity={0.06} />
              </Svg>
              <View style={styles.cardTop}>
                <Text style={styles.cardLabel}>Total {APP_NAME} Points</Text>
                <ScanLine size={22} color="#FFFFFF" />
              </View>
              <Text style={styles.balance}>{pointsBalance}</Text>
              <Text style={styles.cardNote}>
                {POINTS_PER_DOLLAR} points = $1.00. You can use these points as payment
              </Text>
            </View>

            <View style={styles.historyHead}>
              <Text style={[styles.historyTitle, { color: colors.text }]}>Points History</Text>
              <Pressable
                onPress={() => setShowAll(s => !s)}
                hitSlop={10}
                style={styles.viewAll}
                accessibilityRole="button">
                <Text style={[styles.viewAllText, { color: colors.primary }]}>
                  {showAll ? 'Show Less' : 'View All'}
                </Text>
                <ChevronRight size={18} color={colors.primary} strokeWidth={2.5} />
              </Pressable>
            </View>
          </>
        }
        ItemSeparatorComponent={Separator}
        renderItem={({ item }) => {
          const earned = item.amount > 0;
          return (
            <View style={styles.row}>
              <View style={styles.flex}>
                <Text style={[styles.rowTitle, { color: colors.text }]}>
                  {earned ? 'You earn points' : 'You use points'}
                </Text>
                <Text style={[styles.rowDate, { color: colors.textMuted }]}>{formatDateTime(item.at)}</Text>
              </View>
              <Text style={[styles.amount, { color: colors.text }]}>
                {earned ? `+ ${item.amount}` : `- ${Math.abs(item.amount)}`}
              </Text>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  list: { paddingHorizontal: 24, paddingBottom: 32 },
  card: { borderRadius: 20, padding: 20, overflow: 'hidden' },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardLabel: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  balance: { color: '#FFFFFF', fontSize: 40, fontWeight: '900', marginTop: 10 },
  cardNote: { color: '#FFFFFF', fontSize: 12, marginTop: 10, opacity: 0.95 },
  historyHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 28,
    marginBottom: 8,
  },
  historyTitle: { fontSize: 20, fontWeight: '800' },
  viewAll: { flexDirection: 'row', alignItems: 'center' },
  viewAllText: { fontSize: 15, fontWeight: '700', marginRight: 4 },
  sep: { height: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16 },
  rowTitle: { fontSize: 16, fontWeight: '800' },
  rowDate: { fontSize: 12, marginTop: 8 },
  amount: { fontSize: 17, fontWeight: '800' },
});
