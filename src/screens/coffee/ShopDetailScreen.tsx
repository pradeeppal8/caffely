import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAppDimensions } from '../../hooks/useAppDimensions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ArrowLeft,
  BadgePercent,
  ChevronRight,
  Heart,
  LucideIcon,
  MapPin,
  Share2,
  Star,
} from 'lucide-react-native';
import { MenuCard } from '../../components/coffee/HomeSections';
import { BasketBar } from '../../components/commerce/OrderParts';
import { useStore } from '../../context/StoreContext';
import { useAppTheme } from '../../context/ThemeContext';
import {
  getShopDetails,
  MENU_CATEGORIES,
  MenuCategory,
  SHOP_MENU,
  SHOPS,
} from '../../data/coffee';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ShopDetail'>;

const HERO_H = 300;

function RoundButton({
  Icon,
  onPress,
  label,
  active,
}: {
  Icon: LucideIcon;
  onPress: () => void;
  label: string;
  active?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={styles.roundBtn}>
      <Icon
        size={20}
        color={active ? '#F75555' : '#FFFFFF'}
        fill={active ? '#F75555' : 'none'}
        strokeWidth={2}
      />
    </Pressable>
  );
}

function InfoRow({
  icon,
  children,
  onPress,
  last,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
  onPress?: () => void;
  last?: boolean;
}) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.infoRow,
        !last && { borderBottomColor: colors.divider, borderBottomWidth: 1 },
        pressed && { opacity: 0.7 },
      ]}>
      <View style={styles.infoIcon}>{icon}</View>
      <View style={styles.flex}>{children}</View>
      <ChevronRight size={20} color={colors.text} />
    </Pressable>
  );
}

export default function ShopDetailScreen({ navigation, route }: Props) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { width } = useAppDimensions();

  const shop = SHOPS.find(s => s.id === route.params.shopId) ?? SHOPS[0];
  const details = useMemo(() => getShopDetails(shop), [shop]);

  const [photo, setPhoto] = useState(0);
  const { favoriteShopIds, toggleFavoriteShop, basket } = useStore();
  const favorite = favoriteShopIds.includes(shop.id);
  const [category, setCategory] = useState<MenuCategory>('coffee');

  const items = useMemo(() => SHOP_MENU.filter(m => m.category === category), [category]);

  const onPhotoScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    setPhoto(Math.round(e.nativeEvent.contentOffset.x / width));

  const share = () =>
    Share.share({ message: `${shop.name} — ⭐ ${shop.rating} · ${shop.distance} away` }).catch(
      () => {},
    );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + (basket.lines.length ? 110 : 24) }}>
        {/* photo carousel */}
        <View style={{ height: HERO_H + insets.top }}>
          <FlatList
            data={details.gallery}
            keyExtractor={(uri, i) => `${i}-${uri}`}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onPhotoScroll}
            renderItem={({ item }) => (
              <View style={{ width, height: HERO_H + insets.top, backgroundColor: shop.tint }}>
                <Image source={{ uri: item }} style={StyleSheet.absoluteFill} resizeMode="cover" />
              </View>
            )}
          />
          <View style={[styles.heroShade, { height: insets.top + 70 }]} pointerEvents="none" />
          <View style={[styles.heroBar, { top: insets.top + 8 }]}>
            <RoundButton Icon={ArrowLeft} label="Back" onPress={() => navigation.goBack()} />
            <View style={styles.heroRight}>
              <RoundButton
                Icon={Heart}
                label={favorite ? 'Remove from favorites' : 'Add to favorites'}
                active={favorite}
                onPress={() => toggleFavoriteShop(shop.id)}
              />
              <RoundButton Icon={Share2} label="Share" onPress={share} />
            </View>
          </View>
          <View style={styles.dots} pointerEvents="none">
            {details.gallery.map((uri, i) => (
              <View
                key={`${i}-${uri}`}
                style={[styles.dot, i === photo && [styles.dotActive, { backgroundColor: colors.primary }]]}
              />
            ))}
          </View>
        </View>

        {/* name + info rows */}
        <View style={styles.section}>
          <Pressable style={styles.nameRow}>
            <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
              {shop.name}
            </Text>
            <ChevronRight size={24} color={colors.text} />
          </Pressable>
          <View style={[styles.rule, { backgroundColor: colors.divider }]} />

          <InfoRow icon={<Star size={20} color={colors.star} fill={colors.star} />}>
            <Text style={[styles.infoMain, { color: colors.text }]}>
              {shop.rating.toFixed(1)}{' '}
              <Text style={[styles.infoSub, { color: colors.textMuted }]}>
                ({details.reviews} reviews)
              </Text>
            </Text>
          </InfoRow>
          <InfoRow icon={<MapPin size={20} color={colors.primary} fill={colors.primary} stroke={colors.background} />}>
            <Text style={[styles.infoMain, { color: colors.text }]}>{shop.distance}</Text>
            <Text style={[styles.infoSub, styles.infoSubGap, { color: colors.textMuted }]}>
              {details.service}
            </Text>
          </InfoRow>
          <InfoRow icon={<BadgePercent size={20} color={colors.background} fill={colors.primary} />} last>
            <Text style={[styles.infoMain, { color: colors.text }]}>
              {details.promos} promos are available
            </Text>
          </InfoRow>
        </View>

        {/* category chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}>
          {MENU_CATEGORIES.map(c => {
            const active = c.key === category;
            return (
              <Pressable
                key={c.key}
                onPress={() => setCategory(c.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[
                  styles.chip,
                  active
                    ? { backgroundColor: colors.primary, borderColor: colors.primary }
                    : { borderColor: colors.border },
                ]}>
                <Text style={[styles.chipText, { color: active ? colors.onPrimary : colors.text }]}>
                  {c.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* menu grid */}
        <View style={styles.grid}>
          {items.map(m => (
            <MenuCard
              key={m.id}
              item={m}
              onPress={() => navigation.navigate('ProductDetail', { itemId: m.id, shopId: shop.id })}
            />
          ))}
        </View>
      </ScrollView>
      <BasketBar />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  heroShade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  heroBar: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  heroRight: { flexDirection: 'row', gap: 12 },
  roundBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(24,26,32,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dots: {
    position: 'absolute',
    bottom: 14,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginHorizontal: 3,
    backgroundColor: 'rgba(255,255,255,0.75)',
  },
  dotActive: { width: 22 },
  section: { paddingHorizontal: 24 },
  nameRow: { flexDirection: 'row', alignItems: 'center', paddingTop: 20, paddingBottom: 16 },
  name: { flex: 1, fontSize: 26, fontWeight: '800', marginRight: 8 },
  rule: { height: 1 },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16 },
  infoIcon: { width: 32 },
  infoMain: { fontSize: 16, fontWeight: '800' },
  infoSub: { fontSize: 13, fontWeight: '400' },
  infoSubGap: { marginTop: 6 },
  chips: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 20, gap: 10 },
  chip: {
    height: 40,
    paddingHorizontal: 22,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { fontSize: 15, fontWeight: '700' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
  },
});
