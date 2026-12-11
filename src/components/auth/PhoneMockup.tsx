import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { ArrowLeft, Bell, ChevronRight, MapPin, Search, Star, Wallet } from 'lucide-react-native';
import { APP_NAME, Palette, useAppTheme } from '../../context/ThemeContext';
import CoffeeLogo from './CoffeeLogo';
import { SHOPS } from '../../data/coffee';

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

/** Take-away cup with a coloured sleeve, drawn in SVG (no image assets needed). */
export function TakeawayCup({ size = 48, sleeve }: { size?: number; sleeve: string }) {
  return (
    <Svg width={size * 0.75} height={size} viewBox="0 0 60 80">
      <Rect x={12} y={1} width={36} height={7} rx={3} fill="#2B2B2B" />
      <Rect x={6} y={7} width={48} height={10} rx={4} fill="#1C1C1C" />
      <Path d="M9 17 H51 L46 77 H14 Z" fill="#F4F4F4" />
      <Path d="M10.2 25 H49.8 L46.9 63 H13.1 Z" fill={sleeve} />
      <Path d="M10.2 25 H20 L17 63 H13.1 Z" fill="#000" opacity={0.08} />
    </Svg>
  );
}

function StatusRow({ color }: { color: string }) {
  return (
    <View style={styles.statusRow}>
      <Text style={[styles.statusTime, { color }]}>9:41</Text>
      <View style={styles.island}>
        <View style={styles.camera} />
      </View>
      <Svg width={34} height={10} viewBox="0 0 34 10">
        <Rect x={0} y={6} width={2.4} height={4} rx={0.6} fill={color} />
        <Rect x={3.6} y={4} width={2.4} height={6} rx={0.6} fill={color} />
        <Rect x={7.2} y={2} width={2.4} height={8} rx={0.6} fill={color} />
        <Rect x={10.8} y={0} width={2.4} height={10} rx={0.6} fill={color} />
        <Rect x={18} y={1} width={14} height={8} rx={2} stroke={color} strokeWidth={1} fill="none" />
        <Rect x={19.5} y={2.5} width={11} height={5} rx={1} fill={color} />
      </Svg>
    </View>
  );
}

/** [side, top%, height%] of the hardware buttons, relative to the phone height. */
const SIDE_BUTTONS: Array<['left' | 'right', number, number]> = [
  ['left', 0.13, 0.035],
  ['left', 0.19, 0.065],
  ['left', 0.27, 0.065],
  ['right', 0.21, 0.1],
];

/**
 * iPhone-style body: metallic rim, black bezel, rounded screen, side buttons.
 * Content is clipped by the screen, and the caller clips the bottom.
 */
export function PhoneFrame({ width, children }: { width: number; children: React.ReactNode }) {
  const { colors } = useAppTheme();
  const height = width * 2.05;
  const radius = width * 0.16;
  return (
    <View style={[styles.phoneWrap, { width: width + 6, height }]}>
      {SIDE_BUTTONS.map(([side, top, h]) => (
        <View
          key={`${side}-${top}`}
          style={[
            styles.sideButton,
            side === 'left' ? styles.sideLeft : styles.sideRight,
            { top: height * top, height: height * h },
          ]}
        />
      ))}
      <View style={[styles.rim, { width, height, borderRadius: radius }]}>
        <View style={[styles.bezel, { borderRadius: radius - 3 }]}>
          <View
            style={[
              styles.screen,
              { borderRadius: radius - 10, backgroundColor: colors.mockScreen },
            ]}>
            <StatusRow color={colors.text} />
            {children}
          </View>
        </View>
      </View>
    </View>
  );
}

function SectionHead({ title, c }: { title: string; c: Palette }) {
  return (
    <View style={styles.sectionHead}>
      <Text style={[styles.sectionTitle, { color: c.text }]}>{title}</Text>
      <View style={styles.row}>
        <Text style={[styles.viewAll, { color: c.primary }]}>View All</Text>
        <ChevronRight size={10} color={c.primary} strokeWidth={3} />
      </View>
    </View>
  );
}

/** Café photo, drawn over an illustrated stand-in that shows while loading / offline. */
function ShopThumb({ tint, rating, image }: { tint: string; rating: string; image?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <View style={[styles.shopThumb, { backgroundColor: tint }]}>
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 90 72" preserveAspectRatio="none">
        <Rect x={0} y={46} width={90} height={26} fill="#000" opacity={0.18} />
        <Rect x={8} y={20} width={30} height={22} rx={2} fill="#fff" opacity={0.18} />
        <Rect x={50} y={14} width={32} height={28} rx={2} fill="#fff" opacity={0.12} />
        <Path d="M60 0 V 8" stroke="#fff" strokeWidth={1} opacity={0.5} />
        <Circle cx={60} cy={10} r={3} fill="#FFE7A8" opacity={0.9} />
        <Path d="M24 0 V 6" stroke="#fff" strokeWidth={1} opacity={0.5} />
        <Circle cx={24} cy={8} r={3} fill="#FFE7A8" opacity={0.9} />
      </Svg>
      {image && !failed ? (
        <Image
          source={{ uri: image }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          onError={() => setFailed(true)}
        />
      ) : null}
      <View style={styles.rating}>
        <Star size={7} color="#FFC107" fill="#FFC107" />
        <Text style={styles.ratingText}>{rating}</Text>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Mock screens shown in onboarding                                    */
/* ------------------------------------------------------------------ */

export function MockHome() {
  const { colors: c } = useAppTheme();
  return (
    <View style={styles.pad}>
      <View style={styles.homeHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>AA</Text>
        </View>
        <View style={styles.flex}>
          <Text style={[styles.tiny, { color: c.textMuted }]}>Good morning! 👋</Text>
          <Text style={[styles.name, { color: c.text }]}>Andrew Ainsley</Text>
        </View>
        <View style={[styles.iconCircle, { borderColor: c.border }]}>
          <Bell size={11} color={c.text} />
          <View style={[styles.bellDot, { backgroundColor: c.danger, borderColor: c.mockScreen }]} />
        </View>
      </View>

      <View style={[styles.banner, { backgroundColor: c.primary }]}>
        <Svg style={StyleSheet.absoluteFill} viewBox="0 0 200 100" preserveAspectRatio="none">
          <Path d="M110 0 L180 0 L145 55 Z" fill="#FFFFFF" opacity={0.08} />
          <Path d="M70 100 L110 35 L150 100 Z" fill="#FFFFFF" opacity={0.06} />
        </Svg>
        <View style={styles.flex}>
          <Text style={styles.bannerBig}>30% OFF</Text>
          <Text style={styles.bannerMid}>Limited Time Offer!</Text>
          <Text style={styles.bannerSmall}>
            Enjoy a fantastic 30% discount on all our coffee creations.
          </Text>
        </View>
        <View style={styles.bannerCup}>
          <TakeawayCup size={84} sleeve="#FFFFFF" />
          <View style={styles.bannerLogo}>
            <CoffeeLogo size={20} color={c.primary} cutoutColor="#FFFFFF" />
          </View>
        </View>
        <View style={styles.bannerDots}>
          {[0, 1, 2, 3, 4].map(i => (
            <View key={i} style={[styles.bannerDot, i === 0 && styles.bannerDotActive]} />
          ))}
        </View>
      </View>

      <SectionHead title="Nearby Shop" c={c} />
      <View style={styles.row}>
        {SHOPS.slice(0, 3).map(s => (
          <View key={s.id} style={styles.shopCard}>
            <ShopThumb tint={s.tint} rating={s.rating.toFixed(1)} image={s.image} />
            <Text numberOfLines={2} style={[styles.shopName, { color: c.text }]}>
              {s.name}
            </Text>
            <View style={styles.row}>
              <MapPin size={7} color={c.primary} />
              <Text style={[styles.micro, { color: c.textMuted }]}> {s.distance}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const TX = [
  { title: 'Classic Brew', date: 'Dec 22, 2023 · 09:41:20 AM', amount: '- $4.20' },
  { title: 'Classic Brew', date: 'Dec 22, 2023 · 09:41:15 AM', amount: '- $3.20' },
  { title: 'Top Up Wallet', date: 'Dec 21, 2023 · 14:25:37 PM', amount: '+ $50.00' },
  { title: 'Minty Fresh Brew', date: 'Dec 20, 2023 · 10:02:11 AM', amount: '- $4.50' },
];

export function MockWallet() {
  const { colors: c } = useAppTheme();
  return (
    <View style={styles.pad}>
      <View style={styles.titleBar}>
        <CoffeeLogo size={18} color={c.primary} cutoutColor={c.mockScreen} />
        <Text style={[styles.barTitle, { color: c.text }]}>Wallet</Text>
        <Search size={13} color={c.text} />
      </View>

      <View style={[styles.walletCard, { backgroundColor: c.primary }]}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardName}>Andrew Ainsley</Text>
          <View style={styles.row}>
            <View style={styles.mc}>
              <View style={[styles.mcDot, styles.mcLeft]} />
              <View style={[styles.mcDot, styles.mcRight]} />
            </View>
            <Text style={styles.visa}>VISA</Text>
            <View style={[styles.chip, styles.chipAmex]} />
            <View style={[styles.chip, styles.chipJcb]} />
          </View>
        </View>
        <Text style={styles.balanceLabel}>Your balance</Text>
        <View style={styles.rowBetween}>
          <Text style={styles.balance}>$948.50</Text>
          <View style={styles.topUp}>
            <Wallet size={9} color="#1A1C22" />
            <Text style={styles.topUpText}> Top Up</Text>
          </View>
        </View>
      </View>

      <SectionHead title="Transaction History" c={c} />
      {TX.map((t, i) => (
        <View
          key={t.date}
          style={[styles.txRow, i > 0 && { borderTopColor: c.divider, borderTopWidth: StyleSheet.hairlineWidth }]}>
          <View style={styles.flex}>
            <Text style={[styles.txTitle, { color: c.text }]}>{t.title}</Text>
            <Text style={[styles.micro, { color: c.textMuted }]}>{t.date}</Text>
          </View>
          <View style={styles.txRight}>
            <Text style={[styles.txTitle, { color: c.text }]}>{t.amount}</Text>
            <Text style={[styles.micro, { color: c.textMuted }]}>{APP_NAME} Wallet</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const MENU = [
  { name: 'Classic Brew', price: '$3.50', sleeve: '#B8754F' },
  { name: 'Minty Fresh Brew', price: '$4.50', sleeve: '#5DBE6E' },
  { name: 'Sunshine Latte', price: '$5.50', sleeve: '#D9CF6A' },
  { name: 'Blueberry Bliss', price: '$5.80', sleeve: '#6A66C9' },
  { name: 'Caramel Cloud', price: '$4.80', sleeve: '#D79B5A' },
  { name: 'Mocha Magic', price: '$5.20', sleeve: '#7B5544' },
];

export function MockMenu() {
  const { colors: c } = useAppTheme();
  return (
    <View style={styles.pad}>
      <View style={styles.titleBar}>
        <ArrowLeft size={14} color={c.text} />
        <Text style={[styles.barTitle, { color: c.text }]}>Popular Menu</Text>
        <View style={styles.spacer14} />
      </View>
      <View style={styles.grid}>
        {MENU.map(m => (
          <View key={m.name} style={styles.menuItem}>
            <View style={[styles.menuThumb, { backgroundColor: c.mockCard }]}>
              <TakeawayCup size={58} sleeve={m.sleeve} />
            </View>
            <Text style={[styles.txTitle, { color: c.text }]}>{m.name}</Text>
            <Text style={[styles.price, { color: c.primary }]}>{m.price}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  spacer14: { width: 14 },
  phoneWrap: { alignItems: 'center' },
  sideButton: { position: 'absolute', width: 4, borderRadius: 2, backgroundColor: '#2E2F34' },
  sideLeft: { left: 0 },
  sideRight: { right: 0 },
  // metallic outer rim
  rim: {
    backgroundColor: '#2A2B30',
    padding: 3,
    borderWidth: 1,
    borderColor: '#4A4B52',
  },
  // black glass bezel around the screen
  bezel: { flex: 1, backgroundColor: '#050506', padding: 7 },
  screen: { flex: 1, overflow: 'hidden' },
  statusRow: {
    height: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginTop: 4,
  },
  statusTime: { fontSize: 10, fontWeight: '700' },
  island: {
    width: 66,
    height: 19,
    borderRadius: 10,
    backgroundColor: '#000',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingRight: 7,
  },
  camera: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#1B2333' },
  bellDot: {
    position: 'absolute',
    top: 4,
    right: 5,
    width: 6,
    height: 6,
    borderRadius: 3,
    borderWidth: 1,
  },
  bannerCup: {
    width: 70,
    alignItems: 'center',
    marginBottom: -30,
    transform: [{ rotate: '-8deg' }],
  },
  bannerLogo: { position: 'absolute', bottom: 38 },
  pad: { paddingHorizontal: 12, paddingTop: 6 },
  homeHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#C99A74',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  avatarText: { color: '#fff', fontSize: 9, fontWeight: '800' },
  tiny: { fontSize: 8 },
  name: { fontSize: 11, fontWeight: '800' },
  iconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  banner: {
    borderRadius: 12,
    padding: 10,
    paddingBottom: 18,
    height: 104,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  bannerBig: { color: '#fff', fontSize: 20, fontWeight: '900' },
  bannerMid: { color: '#fff', fontSize: 9, fontWeight: '800', marginTop: 2 },
  bannerSmall: { color: '#fff', fontSize: 6.5, marginTop: 4, lineHeight: 9, opacity: 0.95 },
  bannerDots: {
    position: 'absolute',
    bottom: 6,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 3,
  },
  bannerDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.55)' },
  bannerDotActive: { width: 8, backgroundColor: '#fff' },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 8,
  },
  sectionTitle: { fontSize: 11, fontWeight: '800' },
  viewAll: { fontSize: 8, fontWeight: '700', marginRight: 2 },
  shopCard: { width: 82, marginRight: 8 },
  shopThumb: { height: 66, borderRadius: 8, overflow: 'hidden' },
  rating: {
    position: 'absolute',
    top: 4,
    left: 4,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 6,
    paddingHorizontal: 4,
    paddingVertical: 1.5,
  },
  ratingText: { color: '#fff', fontSize: 6.5, fontWeight: '700', marginLeft: 2 },
  shopName: { fontSize: 8, fontWeight: '800', marginTop: 5, lineHeight: 11 },
  micro: { fontSize: 6.5 },
  titleBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 2,
  },
  barTitle: { fontSize: 12, fontWeight: '800' },
  walletCard: { borderRadius: 12, padding: 12 },
  cardName: { color: '#fff', fontSize: 9, fontWeight: '800' },
  mc: { width: 14, height: 9, marginRight: 3 },
  mcDot: { position: 'absolute', width: 9, height: 9, borderRadius: 5, left: 0 },
  mcLeft: { backgroundColor: '#EB001B' },
  mcRight: { left: 5, opacity: 0.9, backgroundColor: '#F79E1B' },
  chipAmex: { backgroundColor: '#2E77BC' },
  chipJcb: { backgroundColor: '#0E4C96' },
  visa: { color: '#fff', fontSize: 7, fontWeight: '900', fontStyle: 'italic', marginRight: 3 },
  chip: { width: 12, height: 8, borderRadius: 1.5, marginRight: 2 },
  balanceLabel: { color: '#fff', fontSize: 7, marginTop: 14, opacity: 0.9 },
  balance: { color: '#fff', fontSize: 22, fontWeight: '900' },
  topUp: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  topUpText: { color: '#1A1C22', fontSize: 8, fontWeight: '800' },
  txRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 7 },
  txRight: { alignItems: 'flex-end' },
  txTitle: { fontSize: 9, fontWeight: '800', marginBottom: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  menuItem: { width: '48%', marginBottom: 10 },
  menuThumb: {
    height: 92,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  price: { fontSize: 7.5, fontWeight: '700' },
});
