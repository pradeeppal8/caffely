import React, { useMemo, useState } from 'react';
import { Alert, FlatList, Image, Pressable, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { ChevronRight, Heart, MapPin, Search, Star, Triangle, X } from 'lucide-react-native';
import CoffeeLogo from '../../components/auth/CoffeeLogo';
import { Segmented } from '../../components/commerce/Ui';
import { useAppTheme } from '../../context/ThemeContext';
import { useStore } from '../../context/StoreContext';
import { getShopDetails, Shop, SHOPS } from '../../data/coffee';

type Tab = 'all' | 'favorites';
const TABS: { key: Tab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'favorites', label: 'Favorites' },
];

const CITIES = ['New York', 'Brooklyn', 'Queens'];

function Stars({ rating }: { rating: number }) {
  const { colors } = useAppTheme();
  const full = Math.round(rating);
  return (
    <View style={styles.stars}>
      {[0, 1, 2, 3, 4].map(i => (
        <Star
          key={i}
          size={13}
          color={colors.star}
          fill={i < full ? colors.star : 'none'}
        />
      ))}
    </View>
  );
}

function ShopRow({ shop }: { shop: Shop }) {
  const { colors } = useAppTheme();
  const navigation = useNavigation();
  const [failed, setFailed] = useState(false);
  const reviews = getShopDetails(shop).reviews;
  return (
    <Pressable
      onPress={() => navigation.navigate('ShopDetail', { shopId: shop.id })}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.75 }]}
      accessibilityRole="button">
      <View style={[styles.thumb, { backgroundColor: shop.tint }]}>
        {!failed ? (
          <Image source={{ uri: shop.image }} style={StyleSheet.absoluteFill} onError={() => setFailed(true)} />
        ) : null}
      </View>
      <View style={styles.flex}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
          {shop.name}
        </Text>
        <View style={styles.meta}>
          <MapPin size={13} color={colors.primary} fill={colors.primary} stroke={colors.background} />
          <Text style={[styles.metaText, { color: colors.textMuted }]} numberOfLines={1}>
            {shop.distance} ({shop.address})
          </Text>
        </View>
        <View style={styles.meta}>
          <Stars rating={shop.rating} />
          <Text style={[styles.metaText, { color: colors.textMuted }]}>
            {shop.rating.toFixed(1)} ({reviews} reviews)
          </Text>
        </View>
      </View>
      <ChevronRight size={22} color={colors.text} />
    </Pressable>
  );
}

function Separator() {
  const { colors } = useAppTheme();
  return <View style={[styles.sep, { backgroundColor: colors.divider }]} />;
}

export default function ShopTabScreen() {
  const { colors, isDark } = useAppTheme();
  const { favoriteShopIds } = useStore();
  const [tab, setTab] = useState<Tab>('all');
  const [city, setCity] = useState(CITIES[0]);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');

  const shops = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SHOPS.filter(s => tab === 'all' || favoriteShopIds.includes(s.id)).filter(
      s => !q || `${s.name} ${s.address}`.toLowerCase().includes(q),
    );
  }, [tab, favoriteShopIds, query]);

  const pickCity = () =>
    Alert.alert(
      'Choose city',
      undefined,
      CITIES.map(c => ({ text: c, onPress: () => setCity(c) })),
      { cancelable: true },
    );

  return (
    <SafeAreaView edges={['top']} style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <View style={styles.header}>
        {searching ? (
          <View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
            <Search size={18} color={colors.placeholder} />
            <TextInput
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder="Search shops"
              placeholderTextColor={colors.placeholder}
              selectionColor={colors.primary}
              style={[styles.searchInput, { color: colors.text }]}
            />
            <Pressable
              onPress={() => {
                setSearching(false);
                setQuery('');
              }}
              hitSlop={10}
              accessibilityLabel="Close search">
              <X size={18} color={colors.text} />
            </Pressable>
          </View>
        ) : (
          <>
            <CoffeeLogo size={28} color={colors.primary} />
            <Text style={[styles.title, { color: colors.text }]}>Shop</Text>
            <Pressable onPress={() => setSearching(true)} hitSlop={12} accessibilityLabel="Search shops">
              <Search size={24} color={colors.text} />
            </Pressable>
          </>
        )}
      </View>

      <View style={styles.location}>
        <MapPin size={20} color={colors.text} />
        <Text style={[styles.locationLabel, { color: colors.text }]}>Your location</Text>
        <Pressable onPress={pickCity} style={styles.city} hitSlop={8} accessibilityRole="button">
          <Text style={[styles.cityText, { color: colors.text }]}>{city}</Text>
          <Triangle size={10} color={colors.primary} fill={colors.primary} style={styles.caret} />
        </Pressable>
      </View>

      <Segmented options={TABS} value={tab} onChange={setTab} style={styles.tabs} />

      <FlatList
        data={shops}
        keyExtractor={s => s.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ItemSeparatorComponent={Separator}
        renderItem={({ item }) => <ShopRow shop={item} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Heart size={40} color={colors.primary} />
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              {tab === 'favorites' ? 'Tap ♡ on a shop page to save it here.' : 'No shops found.'}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 12,
    minHeight: 64,
  },
  title: { fontSize: 22, fontWeight: '800' },
  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    gap: 10,
  },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: 0 },
  location: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 24, marginBottom: 16 },
  locationLabel: { flex: 1, fontSize: 16, fontWeight: '600' },
  city: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cityText: { fontSize: 16, fontWeight: '800' },
  caret: { transform: [{ rotate: '180deg' }] },
  tabs: { marginHorizontal: 24 },
  list: { padding: 24, paddingTop: 12, flexGrow: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
  thumb: { width: 88, height: 88, borderRadius: 12, overflow: 'hidden' },
  name: { fontSize: 16, fontWeight: '800' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  metaText: { fontSize: 12, flexShrink: 1 },
  stars: { flexDirection: 'row', gap: 2 },
  sep: { height: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 14 },
  emptyText: { fontSize: 15, textAlign: 'center' },
});
