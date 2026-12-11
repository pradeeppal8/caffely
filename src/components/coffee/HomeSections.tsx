import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { ChevronRight, MapPin, Star, Store } from 'lucide-react-native';
import { useAppTheme } from '../../context/ThemeContext';
import { formatPrice, MenuItem, Shop } from '../../data/coffee';
import ProductImage from './ProductImage';

export function SectionTitle({ title, onViewAll }: { title: string; onViewAll?: () => void }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.sectionRow}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      <Pressable onPress={onViewAll} hitSlop={10} style={styles.viewAll} accessibilityRole="button">
        <Text style={[styles.viewAllText, { color: colors.primary }]}>View All</Text>
        <ChevronRight size={18} color={colors.primary} strokeWidth={2.5} />
      </Pressable>
    </View>
  );
}

export const SHOP_CARD_W = 150;

type ShopCardProps = {
  shop: Shop;
  onPress?: () => void;
  /** Override the fixed carousel width, e.g. `{ width: '47.5%' }` in a grid. */
  style?: ViewStyle;
  imageHeight?: number;
};

export function ShopCard({ shop, onPress, style, imageHeight = 120 }: ShopCardProps) {
  const { colors } = useAppTheme();
  const [failed, setFailed] = useState(false);
  return (
    <Pressable onPress={onPress} style={[styles.shopCard, style]} accessibilityRole="button">
      <View style={[styles.shopImage, { height: imageHeight, backgroundColor: shop.tint }]}>
        <Store size={30} color="rgba(255,255,255,0.55)" />
        {!failed && (
          <Image
            source={{ uri: shop.image }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            onError={() => setFailed(true)}
          />
        )}
        <View style={styles.rating}>
          <Star size={11} color={colors.star} fill={colors.star} />
          <Text style={styles.ratingText}>{shop.rating.toFixed(1)}</Text>
        </View>
      </View>
      <Text numberOfLines={2} style={[styles.shopName, { color: colors.text }]}>
        {shop.name}
      </Text>
      <View style={styles.distance}>
        <MapPin size={12} color={colors.primary} fill={colors.primary} stroke={colors.background} />
        <Text style={[styles.distanceText, { color: colors.textMuted }]}>{shop.distance}</Text>
      </View>
    </Pressable>
  );
}

export function MenuCard({ item, onPress }: { item: MenuItem; onPress?: () => void }) {
  const { colors } = useAppTheme();
  return (
    <Pressable onPress={onPress} style={styles.menuCard} accessibilityRole="button">
      <View style={[styles.menuThumb, { backgroundColor: colors.isDark ? colors.surfaceAlt : colors.surface }]}>
        <ProductImage item={item} size={118} fill />
      </View>
      <Text numberOfLines={1} style={[styles.menuName, { color: colors.text }]}>
        {item.name}
      </Text>
      <Text style={[styles.price, { color: colors.primary }]}>{formatPrice(item.price)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginTop: 28,
    marginBottom: 16,
  },
  sectionTitle: { fontSize: 20, fontWeight: '800' },
  viewAll: { flexDirection: 'row', alignItems: 'center' },
  viewAllText: { fontSize: 15, fontWeight: '700', marginRight: 4 },
  shopCard: { width: SHOP_CARD_W },
  shopImage: {
    borderRadius: 14,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rating: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(24,26,32,0.75)',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  ratingText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700', marginLeft: 4 },
  shopName: { fontSize: 15, fontWeight: '800', marginTop: 10, lineHeight: 21 },
  distance: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  distanceText: { fontSize: 12, marginLeft: 4 },
  menuCard: { width: '47.5%', marginBottom: 20 },
  menuThumb: {
    aspectRatio: 1,
    borderRadius: 16,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  menuName: { fontSize: 16, fontWeight: '800' },
  price: { fontSize: 14, fontWeight: '700', marginTop: 6 },
});
