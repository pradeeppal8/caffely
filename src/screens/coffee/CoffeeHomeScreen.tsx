import React from 'react';
import { FlatList, Image, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Bell } from 'lucide-react-native';
import PromoCarousel from '../../components/coffee/PromoCarousel';
import LocationPrompt from '../../components/coffee/LocationPrompt';
import { BasketBar } from '../../components/commerce/OrderParts';
import { MenuCard, SectionTitle, ShopCard } from '../../components/coffee/HomeSections';
import { useAppTheme } from '../../context/ThemeContext';
import { useNotifications } from '../../context/NotificationsContext';
import { useApp } from '../../context/AppContext';
import { HOME_MENU_PREVIEW, HOME_SHOP_PREVIEW, MENU, PROMOS, SHOPS, Shop } from '../../data/coffee';

function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 12) {
    return 'Good morning!';
  }
  if (h < 17) {
    return 'Good afternoon!';
  }
  return 'Good evening!';
}

function ShopSeparator() {
  return <View style={styles.shopGap} />;
}

export default function CoffeeHomeScreen() {
  const { colors, isDark } = useAppTheme();
  const { unread } = useNotifications();
  const { profile } = useApp();
  const navigation = useNavigation();

  const fullName = `${profile.firstName} ${profile.lastName}`.trim() || 'Coffee Lover';
  const initials = fullName
    .split(/\s+/)
    .map(p => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <SafeAreaView edges={['top']} style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* header */}
        <View style={styles.header}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            {profile.avatarUri ? (
              <Image source={{ uri: profile.avatarUri }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>{initials}</Text>
            )}
          </View>
          <View style={styles.flex}>
            <Text style={[styles.greeting, { color: colors.textMuted }]}>{greeting()} 👋</Text>
            <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
              {fullName}
            </Text>
          </View>
          <Pressable
            onPress={() => navigation.navigate('Notifications')}
            style={[styles.bell, { borderColor: colors.border }]}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={unread ? `Notifications, ${unread} unread` : 'Notifications'}>
            <Bell size={22} color={colors.text} />
            {/* Unread count in the theme colour (hidden when everything is read). */}
            {unread > 0 ? (
              <View
                style={[styles.bellBadge, { backgroundColor: colors.primary, borderColor: colors.background }]}>
                <Text style={[styles.bellBadgeText, { color: colors.onPrimary }]}>
                  {unread > 9 ? '9+' : unread}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </View>

        <PromoCarousel promos={PROMOS} />

        <SectionTitle title="Nearby Shop" onViewAll={() => navigation.navigate('NearbyShops')} />
        <FlatList<Shop>
          data={SHOPS.slice(0, HOME_SHOP_PREVIEW)}
          keyExtractor={s => s.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.hList}
          ItemSeparatorComponent={ShopSeparator}
          renderItem={({ item }) => (
            <ShopCard
              shop={item}
              onPress={() => navigation.navigate('ShopDetail', { shopId: item.id })}
            />
          )}
        />

        <SectionTitle title="Popular Menu" onViewAll={() => navigation.navigate('PopularMenu')} />
        <View style={styles.grid}>
          {MENU.slice(0, HOME_MENU_PREVIEW).map(m => (
            <MenuCard
              key={m.id}
              item={m}
              onPress={() => navigation.navigate('ProductDetail', { itemId: m.id })}
            />
          ))}
        </View>
      </ScrollView>

      <BasketBar bottomInset={false} />
      <LocationPrompt />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  content: { paddingBottom: 100 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 20,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    overflow: 'hidden',
  },
  avatarImage: { width: '100%', height: '100%' },
  avatarText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  greeting: { fontSize: 14 },
  name: { fontSize: 19, fontWeight: '800', marginTop: 4 },
  bell: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 22,
    height: 22,
    paddingHorizontal: 5,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBadgeText: { fontSize: 11, fontWeight: '800', includeFontPadding: false },
  hList: { paddingHorizontal: 24 },
  shopGap: { width: 14 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
  },
});
