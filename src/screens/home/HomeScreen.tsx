import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAppDimensions } from '../../hooks/useAppDimensions';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  Bell,
  BookOpen,
  CalendarDays,
  Compass,
  HandHeart,
  LucideIcon,
  Megaphone,
  Radio,
} from 'lucide-react-native';
import Logo from '../../components/Logo';
import SectionHeader from '../../components/SectionHeader';
import CampaignCard from '../../components/CampaignCard';
import RemoteImage from '../../components/RemoteImage';
import { TAB_BAR_SPACE } from '../../components/TabBar';
import HomeSkeleton from './HomeSkeleton';
import { colors, radius } from '../../theme';
import { useApp } from '../../context/AppContext';
import useNextPrayer from '../../hooks/useNextPrayer';
import { campaigns, events, jumuah, notice, prayers, programme, today } from '../../data/mock';
import { format12h, formatCountdown, formatGregorian, formatHijri } from '../../utils/dates';

const PADDING = 20;

const QUICK: { label: string; icon: LucideIcon; tab: 'Prayer' | 'Quran' | 'Donate' | 'More' }[] = [
  { label: 'Qibla', icon: Compass, tab: 'Prayer' },
  { label: "Qur'an", icon: BookOpen, tab: 'Quran' },
  { label: 'Live', icon: Radio, tab: 'More' },
  { label: 'Donate', icon: HandHeart, tab: 'Donate' },
];

export default function HomeScreen() {
  const navigation = useNavigation();
  const { profile, isGuest } = useApp();
  const { width } = useAppDimensions();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [slide, setSlide] = useState(0);
  const { now, next, msUntil } = useNextPrayer();

  // Simulated initial data fetch — swap for your API call.
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1400);
    return () => clearTimeout(t);
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const cardWidth = width - PADDING * 2;
  const onCarouselScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setSlide(Math.round(e.nativeEvent.contentOffset.x / (cardWidth + 12)));
  };

  const initials = `${profile.firstName[0] ?? ''}${profile.lastName[0] ?? ''}`.toUpperCase();
  const nextTime = format12h(next.begins);
  const nextJamaah = next.jamaah ? format12h(next.jamaah) : null;
  const grid = [...prayers.filter(p => p.name !== next.name), jumuah].slice(0, 6);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.cream} />
      <View style={styles.topBar}>
        <Logo color={colors.green800} size={16} />
        <View style={styles.topActions}>
          <Pressable style={styles.iconBtn} hitSlop={6} accessibilityLabel="Notifications">
            <Bell size={18} color={colors.green800} />
            <View style={styles.dot} />
          </Pressable>
          <Pressable
            style={styles.avatar}
            onPress={() => navigation.navigate('Profile')}
            accessibilityLabel="My profile">
            <Text style={styles.avatarText}>{isGuest ? 'G' : initials}</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.green800}
            colors={[colors.green800]}
          />
        }>
        {loading ? (
          <HomeSkeleton />
        ) : (
          <>
            {/* Greeting */}
            <Text style={styles.greeting}>Salaam {isGuest ? 'friend' : profile.nickname}</Text>
            <Text style={styles.date}>
              {formatGregorian(now)} <Text style={styles.hijri}>· {formatHijri(now)}</Text>
            </Text>

            {/* Prayer card */}
            <View style={styles.prayerCard}>
              <View style={styles.prayerTop}>
                <View>
                  <Text style={styles.prayerLabel}>Next prayer</Text>
                  <Text style={styles.prayerName}>{next.name}</Text>
                  <Text style={styles.prayerSub}>Begins in {formatCountdown(msUntil)}</Text>
                </View>
                <View style={styles.alignEnd}>
                  <Text style={styles.prayerTime}>
                    {nextTime.time} <Text style={styles.prayerSuffix}>{nextTime.suffix}</Text>
                  </Text>
                  {nextJamaah && (
                    <Text style={styles.prayerSub}>
                      Jamā‘ah {nextJamaah.time} {nextJamaah.suffix}
                    </Text>
                  )}
                </View>
              </View>
              <View style={styles.grid}>
                {grid.map(p => {
                  const t = format12h(p.begins);
                  return (
                    <View key={p.name} style={styles.cell}>
                      <Text style={styles.cellName}>{p.name}</Text>
                      <Text style={styles.cellTime}>
                        {t.time} {t.suffix}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Quick actions */}
            <View style={styles.quickRow}>
              {QUICK.map(q => (
                <Pressable
                  key={q.label}
                  style={styles.quick}
                  onPress={() => navigation.navigate('Main', { screen: q.tab })}>
                  <View style={styles.quickIcon}>
                    <q.icon size={20} color={colors.green800} />
                  </View>
                  <Text style={styles.quickLabel}>{q.label}</Text>
                </Pressable>
              ))}
            </View>

            {/* Notice */}
            <View style={styles.notice}>
              <Megaphone size={18} color="#8A6A12" />
              <View style={styles.flex}>
                <Text style={styles.noticeTitle}>{notice.title}</Text>
                <Text style={styles.noticeBody}>{notice.body}</Text>
              </View>
            </View>

            {/* Campaigns */}
            <SectionHeader
              title="Featured campaigns"
              action="View all"
              onAction={() => navigation.navigate('Main', { screen: 'Donate' })}
            />
            <FlatList
              data={campaigns}
              horizontal
              keyExtractor={c => c.id}
              showsHorizontalScrollIndicator={false}
              snapToInterval={cardWidth + 12}
              decelerationRate="fast"
              onMomentumScrollEnd={onCarouselScroll}
              ItemSeparatorComponent={Separator}
              style={styles.carousel}
              contentContainerStyle={styles.carouselContent}
              renderItem={({ item }) => (
                <CampaignCard
                  campaign={item}
                  style={{ width: cardWidth }}
                  onDonate={() => navigation.navigate('Main', { screen: 'Donate' })}
                />
              )}
            />
            <View style={styles.dots}>
              {campaigns.map((c, i) => (
                <View key={c.id} style={[styles.pageDot, i === slide && styles.pageDotActive]} />
              ))}
            </View>

            {/* Today */}
            <SectionHeader title="Today at the mosque" action="View diary" />
            <View style={styles.todayList}>
              {today.map(item => (
                <View key={item.id} style={[styles.todayRow, item.live && styles.todayLive]}>
                  <View style={styles.todayTime}>
                    <Text style={[styles.todayClock, item.live && styles.white]}>{item.time}</Text>
                    <Text style={[styles.todaySuffix, item.live && styles.white]}>
                      {item.suffix}
                    </Text>
                  </View>
                  <View style={styles.flex}>
                    <Text style={[styles.todayTitle, item.live && styles.white]}>{item.title}</Text>
                    <Text style={[styles.todaySub, item.live && styles.whiteMuted]}>
                      {item.subtitle}
                    </Text>
                  </View>
                  {item.live && (
                    <View style={styles.liveChip}>
                      <View style={styles.liveDot} />
                      <Text style={styles.liveText}>NOW</Text>
                    </View>
                  )}
                </View>
              ))}

              <View style={styles.programme}>
                <Text style={styles.programmeLabel}>ONGOING PROGRAMME</Text>
                <Text style={styles.programmeTitle}>{programme.title}</Text>
                <Text style={styles.todaySub}>{programme.subtitle}</Text>
                <View style={styles.progTrack}>
                  <View style={[styles.progFill, { width: `${programme.progress * 100}%` }]} />
                </View>
              </View>
            </View>

            {/* Events */}
            <SectionHeader title="Current and upcoming events" action="View all" />
            <View style={styles.events}>
              {events.map(ev => (
                <Pressable key={ev.id} style={styles.eventRow}>
                  <RemoteImage uri={ev.image} style={styles.eventImg} />
                  <View style={styles.flex}>
                    <View style={[styles.tag, { backgroundColor: ev.tagBg }]}>
                      <Text style={[styles.tagText, { color: ev.tagColor }]}>{ev.tag}</Text>
                    </View>
                    <Text style={styles.eventTitle} numberOfLines={2}>
                      {ev.title}
                    </Text>
                    <View style={styles.eventMeta}>
                      <CalendarDays size={12} color={colors.textMuted} />
                      <Text style={styles.eventMetaText}>
                        {ev.date} · {ev.time}
                      </Text>
                    </View>
                  </View>
                </Pressable>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Separator() {
  return <View style={styles.sep} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  white: { color: colors.white },
  whiteMuted: { color: 'rgba(255,255,255,0.85)' },
  alignEnd: { alignItems: 'flex-end' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PADDING,
    paddingVertical: 10,
  },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.red,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.green800,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.goldLight, fontWeight: '700', fontSize: 13 },
  scroll: { paddingHorizontal: PADDING, paddingBottom: TAB_BAR_SPACE + 16 },

  greeting: { fontSize: 24, fontWeight: '800', color: colors.text, marginTop: 4 },
  date: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  hijri: { color: colors.green700, fontWeight: '600' },

  prayerCard: {
    backgroundColor: colors.green800,
    borderRadius: radius.lg,
    padding: 16,
    marginTop: 16,
  },
  prayerTop: { flexDirection: 'row', justifyContent: 'space-between' },
  prayerLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  prayerName: { color: colors.white, fontSize: 26, fontWeight: '800', marginTop: 2 },
  prayerSub: { color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 2 },
  prayerTime: { color: colors.goldLight, fontSize: 26, fontWeight: '800', marginTop: 14 },
  prayerSuffix: { fontSize: 14, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  cell: {
    width: '31.5%',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  cellName: { color: 'rgba(255,255,255,0.65)', fontSize: 11 },
  cellTime: { color: colors.white, fontSize: 13, fontWeight: '700', marginTop: 2 },

  quickRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  quick: {
    width: '23%',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.green50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: { fontSize: 11, color: colors.text, marginTop: 6, fontWeight: '600' },

  notice: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.goldSoft,
    borderRadius: radius.md,
    padding: 14,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#F1DFA8',
  },
  noticeTitle: { fontSize: 13, fontWeight: '700', color: '#5B4608' },
  noticeBody: { fontSize: 12, color: '#7A6420', marginTop: 2, lineHeight: 17 },

  carousel: { marginHorizontal: -PADDING },
  carouselContent: { paddingHorizontal: PADDING },
  sep: { width: 12 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12 },
  pageDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  pageDotActive: { width: 18, backgroundColor: colors.green800 },

  todayList: { gap: 8 },
  todayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: 14,
  },
  todayLive: { backgroundColor: colors.gold },
  todayTime: { width: 48, alignItems: 'center' },
  todayClock: { fontSize: 18, fontWeight: '800', color: colors.green800 },
  todaySuffix: { fontSize: 10, color: colors.textMuted, fontWeight: '600' },
  todayTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  todaySub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.white },
  liveText: { color: colors.white, fontSize: 10, fontWeight: '800' },
  programme: {
    backgroundColor: colors.green50,
    borderRadius: radius.md,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.green100,
  },
  programmeLabel: { fontSize: 10, fontWeight: '800', color: colors.green700, letterSpacing: 1 },
  programmeTitle: { fontSize: 14, fontWeight: '700', color: colors.text, marginTop: 4 },
  progTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.green100,
    marginTop: 10,
    overflow: 'hidden',
  },
  progFill: { height: '100%', backgroundColor: colors.green700 },

  events: { gap: 10 },
  eventRow: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: 10,
    alignItems: 'center',
  },
  eventImg: { width: 76, height: 76, borderRadius: 10 },
  tag: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  tagText: { fontSize: 10, fontWeight: '700' },
  eventTitle: { fontSize: 14, fontWeight: '700', color: colors.text, marginTop: 4 },
  eventMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  eventMetaText: { fontSize: 11, color: colors.textMuted },
});
