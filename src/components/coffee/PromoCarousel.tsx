import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAppDimensions } from '../../hooks/useAppDimensions';
import Svg, { Path } from 'react-native-svg';
import { useAppTheme } from '../../context/ThemeContext';
import type { Promo } from '../../data/coffee';

import ThemedImage, { ThemedSource } from '../ThemedImage';

/** Hand holding the branded cup — its logo takes the theme colour. */
const HAND_CUP: ThemedSource = {
  source: require('../../assets/images/banner_cup_hand.png'),
  tint: require('../../assets/images/banner_cup_hand_tint.png'),
  shade: require('../../assets/images/banner_cup_hand_shade.png'),
};

const BANNER_H = 172;
const AUTO_MS = 4000;
const GAP = 24;

function PromoBanner({ promo, width }: { promo: Promo; width: number }) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.banner, { width, backgroundColor: colors.primary }]}>
      {/* soft geometric shapes in the background */}
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 340 172" preserveAspectRatio="none">
        <Path d="M190 0 L300 0 L250 90 Z" fill="#FFFFFF" opacity={0.07} />
        <Path d="M120 172 L190 60 L260 172 Z" fill="#FFFFFF" opacity={0.06} />
        <Path d="M260 40 L340 0 L340 120 Z" fill="#000000" opacity={0.06} />
      </Svg>

      <View style={styles.copy}>
        <Text style={styles.headline} numberOfLines={1} adjustsFontSizeToFit>
          {promo.headline}
        </Text>
        <Text style={styles.tagline}>{promo.tagline}</Text>
        <Text style={styles.body} numberOfLines={3}>
          {promo.body}
        </Text>
      </View>

      {/* hand holding the branded cup, cropped by the banner's bottom edge */}
      <View style={styles.cupSpace} />
      <ThemedImage image={HAND_CUP} color={colors.primary} style={styles.handCup} />
    </View>
  );
}

/** Auto-advancing promo banners with page dots (pauses while the user drags). */
export default function PromoCarousel({ promos }: { promos: Promo[] }) {
  const { width } = useAppDimensions();
  const bannerW = width - 48;
  // Gap = side padding, so neighbouring banners sit fully off-screen (no slivers at the edges).
  const step = bannerW + GAP;

  const listRef = useRef<FlatList<Promo>>(null);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const dragging = useRef(false);

  const goTo = (i: number) => {
    indexRef.current = i;
    setIndex(i);
  };

  useEffect(() => {
    const t = setInterval(() => {
      if (dragging.current) {
        return;
      }
      const next = (indexRef.current + 1) % promos.length;
      indexRef.current = next;
      setIndex(next);
      listRef.current?.scrollToOffset({ offset: next * step, animated: true });
    }, AUTO_MS);
    return () => clearInterval(t);
  }, [promos.length, step]);

  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    dragging.current = false;
    goTo(Math.round(e.nativeEvent.contentOffset.x / step));
  };

  return (
    <View>
      <FlatList
        ref={listRef}
        data={promos}
        keyExtractor={p => p.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={step}
        decelerationRate="fast"
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={Separator}
        onScrollBeginDrag={() => {
          dragging.current = true;
        }}
        onMomentumScrollEnd={onEnd}
        getItemLayout={(_, i) => ({ length: step, offset: step * i, index: i })}
        renderItem={({ item }) => <PromoBanner promo={item} width={bannerW} />}
      />
      <View style={styles.dots} pointerEvents="none">
        {promos.map((p, i) => (
          <View key={p.id} style={[styles.dot, i === index && styles.dotActive]} />
        ))}
      </View>
    </View>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  listContent: { paddingHorizontal: 24 },
  separator: { width: GAP },
  banner: {
    height: BANNER_H,
    borderRadius: 22,
    overflow: 'hidden',
    flexDirection: 'row',
    paddingLeft: 20,
  },
  copy: { flex: 1, justifyContent: 'center', paddingRight: 8, paddingBottom: 14 },
  headline: { color: '#FFFFFF', fontSize: 34, fontWeight: '900' },
  tagline: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', marginTop: 6 },
  body: { color: '#FFFFFF', fontSize: 11.5, lineHeight: 17, marginTop: 8, opacity: 0.95 },
  cupSpace: { width: 120 },
  // 1120x1404 source; slightly taller than the banner so the wrist is cropped like the design.
  handCup: { position: 'absolute', right: -6, bottom: -26, height: 200, width: 200 * (1120 / 1404) },
  dots: {
    position: 'absolute',
    bottom: 14,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginHorizontal: 3,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  dotActive: { width: 18, backgroundColor: '#FFFFFF' },
});
