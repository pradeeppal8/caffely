import React, { useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAppDimensions } from '../../hooks/useAppDimensions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Svg, { Path } from 'react-native-svg';
import PillButton from '../../components/auth/PillButton';
import { MockWallet, PhoneFrame } from '../../components/auth/PhoneMockup';
import ThemedImage, { ThemedSource } from '../../components/ThemedImage';
import { APP_NAME, useAppTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

/**
 * A slide shows either a supplied phone-mockup image or a code-drawn mockup.
 * Image mockups come with two extra layers so their green UI parts (banner, buttons, prices…)
 * follow the theme colour from the admin panel: `tint` (white shape → drawn in the theme colour)
 * and `shade` (puts the original light and shadow back on top).
 */
type MockupImage = ThemedSource & { aspect: number };
type Slide = {
  key: string;
  title: string;
  body: string;
  image?: MockupImage;
  Mock?: React.ComponentType;
};

const SLIDES: Slide[] = [
  {
    key: 'anytime',
    title: 'Get Your Coffee -\nAnytime, Anywhere',
    body: `Choose the way you want to enjoy your coffee with ${APP_NAME}. Just a few taps on the app, and your coffee is ready for you.`,
    image: {
      source: require('../../assets/images/onboarding_home.png'),
      tint: require('../../assets/images/onboarding_home_tint.png'),
      shade: require('../../assets/images/onboarding_home_shade.png'),
      bgTint: require('../../assets/images/onboarding_home_bg_tint.png'),
      bgShade: require('../../assets/images/onboarding_home_bg_shade.png'),
      aspect: 1070 / 1470,
    },
  },
  {
    key: 'wallet',
    title: 'Seamless Payments with\nOur Secure Wallet',
    body: `Say goodbye to hassle and hello to seamless transactions with ${APP_NAME}'s secure wallet. Making payments has never been easier.`,
    Mock: MockWallet,
  },
  {
    key: 'explore',
    title: 'Explore the World of\nCoffee Right Now',
    body: `Dive into the fascinating world of coffee with ${APP_NAME}. Discover unique and delightful coffee flavors, one sip at a time.`,
    image: {
      source: require('../../assets/images/onboarding_menu.png'),
      tint: require('../../assets/images/onboarding_menu_tint.png'),
      shade: require('../../assets/images/onboarding_menu_shade.png'),
      bgTint: require('../../assets/images/onboarding_menu_bg_tint.png'),
      bgShade: require('../../assets/images/onboarding_menu_bg_shade.png'),
      aspect: 1059 / 1485,
    },
  },
];

const TEXT_AREA_MIN = 210;


export default function OnboardingScreen({ navigation }: Props) {
  const { colors, appBackground } = useAppTheme();
  // The mockups show a dark app screen: repaint it with the admin's background when that is a
  // dark colour too (their white text would be unreadable on a light one).
  const mockupScreen = appBackground && colors.isDark ? colors.background : undefined;
  const insets = useSafeAreaInsets();
  const { width, height } = useAppDimensions();

  const listRef = useRef<FlatList<Slide>>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const [index, setIndex] = useState(0);
  const [listH, setListH] = useState(height * 0.78);

  const heroH = Math.max(listH - TEXT_AREA_MIN, listH * 0.55);
  const curveDepth = Math.round(width * 0.1);
  const curveH = curveDepth + 4;
  const phoneW = Math.min(width * 0.74, heroH * 0.62, 320);
  const topPad = insets.top + 20;
  // Green space above the curve that the phone can use.
  const avail = heroH - topPad - curveDepth;

  /**
   * Phone mockup size + position. Phones: wide and cropped by the curve (as in the design).
   * Short screens (TV / landscape): shrink so at least `minVisible` of the phone shows.
   * Tall screens (tablets): the whole phone fits, so centre it in the green area.
   */
  const placeMockup = (aspect: number, maxW: number, minVisible: number) => {
    const w = Math.max(120, Math.min(maxW, (avail / minVisible) * aspect));
    const h = w / aspect;
    return { w, h, top: h < avail ? topPad + (avail - h) / 2 : topPad };
  };
  const isLast = index === SLIDES.length - 1;

  const finish = () => navigation.replace('AuthWelcome');

  const next = () => {
    if (isLast) {
      finish();
      return;
    }
    listRef.current?.scrollToOffset({ offset: (index + 1) * width, animated: true });
    setIndex(index + 1);
  };

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  const onListLayout = (e: LayoutChangeEvent) => setListH(e.nativeEvent.layout.height);

  const renderItem = ({ item }: { item: Slide }) => {
    const { Mock } = item;
    // Image mockups only show the top of the phone, so draw them wider; the curve crops the bottom.
    const place = item.image
      ? placeMockup(item.image.aspect, width * 0.86, 0.8)
      : placeMockup(1 / 2.05, phoneW, 0.6);
    return (
      <View style={{ width, height: listH }}>
        <View style={[styles.hero, { height: heroH, backgroundColor: colors.primary }]}>
          <View style={[styles.phoneWrap, { top: place.top }]}>
            {item.image ? (
              // The supplied mockup already includes the phone body and side buttons.
              <ThemedImage
                image={item.image}
                color={colors.primary}
                background={mockupScreen}
                style={{ width: place.w, height: place.h }}
              />
            ) : Mock ? (
              <PhoneFrame width={place.w}>
                <Mock />
              </PhoneFrame>
            ) : null}
          </View>
          {/* Bowl-shaped edge: dark sheet rises at the sides and dips in the middle,
              so the phone shows a little more in the centre (as in the design). */}
          <Svg
            width={width}
            height={curveH}
            style={styles.curve}
            viewBox={`0 0 ${width} ${curveH}`}>
            <Path
              d={`M0 0 Q ${width / 2} ${curveDepth * 2} ${width} 0 L ${width} ${curveH} L 0 ${curveH} Z`}
              fill={colors.background}
            />
          </Svg>
        </View>
        <View style={[styles.textArea, { backgroundColor: colors.background }]}>
          <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
          <Text style={[styles.body, { color: colors.textMuted }]}>{item.body}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={s => s.key}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        style={styles.flex}
        onLayout={onListLayout}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
          useNativeDriver: false,
        })}
        scrollEventThrottle={16}
        onMomentumScrollEnd={onMomentumEnd}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
      />

      <View style={{ backgroundColor: colors.background }}>
        <View style={styles.dots}>
          {SLIDES.map((s, i) => {
            const range = [(i - 1) * width, i * width, (i + 1) * width];
            const dotW = scrollX.interpolate({
              inputRange: range,
              outputRange: [8, 32, 8],
              extrapolate: 'clamp',
            });
            const bg = scrollX.interpolate({
              inputRange: range,
              outputRange: [colors.dotInactive, colors.primary, colors.dotInactive],
              extrapolate: 'clamp',
            });
            return <Animated.View key={s.key} style={[styles.dot, { width: dotW, backgroundColor: bg }]} />;
          })}
        </View>

        <View style={[styles.divider, { backgroundColor: colors.divider }]} />

        <View style={[styles.actions, { paddingBottom: insets.bottom + 20 }]}>
          {isLast ? (
            <PillButton title="Get Started" onPress={finish} style={styles.flex} />
          ) : (
            <>
              <PillButton title="Skip" variant="secondary" onPress={finish} style={styles.flex} />
              <View style={styles.gap} />
              <PillButton title="Continue" onPress={next} style={styles.flex} />
            </>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  hero: { overflow: 'hidden' },
  phoneWrap: { position: 'absolute', alignSelf: 'center' },
  curve: { position: 'absolute', bottom: -1, left: 0 },
  textArea: { flex: 1, paddingHorizontal: 24, paddingTop: 4, alignItems: 'center' },
  title: {
    fontSize: 25,
    fontWeight: '800',
    lineHeight: 36,
    textAlign: 'center',
  },
  body: { fontSize: 15, lineHeight: 24, textAlign: 'center', marginTop: 14 },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 18 },
  dot: { height: 8, borderRadius: 4, marginHorizontal: 4 },
  divider: { height: 1 },
  actions: { flexDirection: 'row', paddingHorizontal: 24, paddingTop: 20 },
  gap: { width: 14 },
});
