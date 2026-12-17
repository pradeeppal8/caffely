import React, { useMemo } from 'react';
import { Alert, Image, Pressable, SectionList, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ArrowLeft,
  BadgePercent,
  ChevronRight,
  CreditCard,
  LucideIcon,
  Settings,
  ShieldCheck,
  SquareCheckBig,
} from 'lucide-react-native';
import { TakeawayCup } from '../../components/auth/PhoneMockup';
import { cupPhotoForSleeve } from '../../data/coffee';
import { useAppTheme } from '../../context/ThemeContext';
import { useNotifications } from '../../context/NotificationsContext';
import {
  AppNotification,
  groupByDay,
  NotificationIcon,
  timeLabel,
} from '../../data/notifications';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;

const ICONS: Record<NotificationIcon, LucideIcon> = {
  update: SquareCheckBig,
  security: ShieldCheck,
  payment: CreditCard,
  promo: BadgePercent,
};

function NotificationRow({ item, onPress }: { item: AppNotification; onPress: () => void }) {
  const { colors } = useAppTheme();
  const Icon = item.icon ? ICONS[item.icon] : null;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${item.read ? '' : 'Unread. '}${item.title}`}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surface }]}>
      {Icon ? (
        <View style={[styles.iconCircle, { borderColor: colors.border }]}>
          <Icon size={22} color={colors.text} strokeWidth={1.8} />
        </View>
      ) : (
        <View style={[styles.thumb, { backgroundColor: colors.surfaceAlt }]}>
          {cupPhotoForSleeve(item.productSleeve) ? (
            <Image source={cupPhotoForSleeve(item.productSleeve)!} style={styles.thumbImg} resizeMode="contain" />
          ) : (
            <TakeawayCup size={46} sleeve={item.productSleeve ?? colors.primary} />
          )}
        </View>
      )}

      <View style={styles.body}>
        <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
        {item.body ? (
          <Text style={[styles.text, { color: colors.textMuted }]}>{item.body}</Text>
        ) : null}
        <Text style={[styles.time, { color: colors.textFaint }]}>{timeLabel(item.createdAt)}</Text>
      </View>

      <View style={styles.trailing}>
        {!item.read ? <View style={[styles.unread, { backgroundColor: colors.primary }]} /> : null}
        <ChevronRight size={20} color={colors.text} />
      </View>
    </Pressable>
  );
}

export default function NotificationsScreen({ navigation }: Props) {
  const { colors, isDark } = useAppTheme();
  const { items, markRead } = useNotifications();
  const sections = useMemo(() => groupByDay(items), [items]);

  const open = (id: string) => {
    markRead(id); // also lowers the count on the Home bell
    // TODO: navigate to the order / offer / settings this notification is about.
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Back">
          <ArrowLeft size={26} color={colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Notification</Text>
        <Pressable
          onPress={() => Alert.alert('Notification settings', 'Coming soon.')}
          hitSlop={12}
          accessibilityLabel="Notification settings">
          <Settings size={24} color={colors.text} />
        </Pressable>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={n => n.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>{section.title}</Text>
            <View style={[styles.sectionLine, { backgroundColor: colors.divider }]} />
          </View>
        )}
        renderItem={({ item }) => <NotificationRow item={item} onPress={() => open(item.id)} />}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.textMuted }]}>No notifications yet.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerTitle: { fontSize: 22, fontWeight: '800' },
  list: { paddingBottom: 24 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 12,
    marginBottom: 4,
  },
  sectionTitle: { fontSize: 14, fontWeight: '600', marginRight: 12 },
  sectionLine: { flex: 1, height: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbImg: { width: 42, height: 48 },
  body: { flex: 1, marginLeft: 16 },
  title: { fontSize: 16, fontWeight: '800', lineHeight: 23 },
  text: { fontSize: 13, lineHeight: 19, marginTop: 4 },
  time: { fontSize: 12, marginTop: 6 },
  trailing: { flexDirection: 'row', alignItems: 'center', marginLeft: 10 },
  unread: { width: 8, height: 8, borderRadius: 4, marginRight: 10 },
  empty: { textAlign: 'center', marginTop: 80, fontSize: 15 },
});
