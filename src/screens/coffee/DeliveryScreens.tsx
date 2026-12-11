import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Image,
  PanResponder,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import Clipboard from '@react-native-clipboard/clipboard';
import Svg, { Circle, Path } from 'react-native-svg';
import {
  ArrowLeft,
  Bike,
  Check,
  ChevronLeft,
  Clock,
  Copy,
  Crosshair,
  MessageCircle,
  PhoneCall,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react-native';
import PillButton from '../../components/auth/PillButton';
import SuccessModal from '../../components/auth/SuccessModal';
import RouteMap, { Pt } from '../../components/commerce/RouteMap';
import { Streets, useMapColors, VB_H, VB_W } from '../../components/commerce/StylizedMap';
import { Card, KV, Rule } from '../../components/commerce/Ui';
import { APP_NAME, useAppTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import { useStore } from '../../context/StoreContext';
import { useCalls } from '../../context/CallContext';
import { findShop } from '../../data/coffee';
import { DELIVERY_POINTS, DRIVER, MOODS, TIP_AMOUNTS } from '../../data/driver';
import { deliveryRoomId } from '../../services/realtime';
import type { RootStackParamList } from '../../navigation/types';
import { confirmCancel, tripStart } from './orderActions';

type Nav = NativeStackNavigationProp<RootStackParamList>;

/* ------------------------------------------------------------------ */
/* Demo trip timing (replace with live driver location from dispatch)  */
/* ------------------------------------------------------------------ */

const SEARCH_MS = 4000;
const TO_SHOP_MS = 60000;
const TO_USER_MS = 60000;

const SHOP: Pt = [220, 560];
const ROUTE_TO_SHOP: Pt[] = [[110, 205], [320, 215], [300, 330], [250, 400], [120, 450], [150, 560], SHOP];
const ROUTE_TO_USER: Pt[] = [SHOP, [260, 470], [150, 420], [120, 300], [80, 190], [150, 170], [330, 215]];

function tripState(orderId: string, now = Date.now()) {
  const start = tripStart.get(orderId) ?? now;
  const t = now - start;
  if (t < TO_SHOP_MS) {
    return { stage: 'toShop' as const, progress: t / TO_SHOP_MS };
  }
  if (t < TO_SHOP_MS + TO_USER_MS) {
    return { stage: 'toUser' as const, progress: (t - TO_SHOP_MS) / TO_USER_MS };
  }
  return { stage: 'arrived' as const, progress: 1 };
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

export function DriverAvatar({ size = 56 }: { size?: number }) {
  return (
    <View style={[styles.center, { width: size, height: size, borderRadius: size / 2, backgroundColor: DRIVER.color }]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.32 }]}>{DRIVER.initials}</Text>
    </View>
  );
}

function RoundAction({
  onPress,
  tone,
  label,
  children,
}: {
  onPress: () => void;
  tone: 'danger' | 'primary';
  label: string;
  children: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.roundAction,
        { borderColor: tone === 'danger' ? colors.danger : colors.primary },
        pressed && styles.pressed,
      ]}>
      {children}
    </Pressable>
  );
}

/** ✕ / chat / call row used on tracking and driver info. */
function DriverActions({ orderId, onCancel }: { orderId: string; onCancel?: () => void }) {
  const { colors } = useAppTheme();
  const navigation = useNavigationFromProps();
  const { startCall } = useCalls();
  const roomId = deliveryRoomId(orderId);
  return (
    <View style={styles.actionsRow}>
      {onCancel ? (
        <RoundAction onPress={onCancel} tone="danger" label="Cancel order">
          <X size={24} color={colors.danger} />
        </RoundAction>
      ) : null}
      <RoundAction
        onPress={() => navigation.navigate('Chat', { roomId, role: 'customer', peerName: DRIVER.name })}
        tone="primary"
        label={`Chat with ${DRIVER.name}`}>
        <MessageCircle size={24} color={colors.primary} fill={colors.primary} stroke={colors.background} />
      </RoundAction>
      <RoundAction
        onPress={() => startCall({ roomId, role: 'customer', video: false, peerName: DRIVER.name })}
        tone="primary"
        label={`Call ${DRIVER.name}`}>
        <PhoneCall size={24} color={colors.primary} />
      </RoundAction>
    </View>
  );
}

const useNavigationFromProps = () => useNavigation<Nav>();

function Stars({ value, onChange, size = 40 }: { value: number; onChange: (v: number) => void; size?: number }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.stars}>
      {[1, 2, 3, 4, 5].map(i => (
        <Pressable key={i} onPress={() => onChange(i)} hitSlop={6} accessibilityRole="button" accessibilityLabel={`${i} star${i > 1 ? 's' : ''}`}>
          <Star size={size} color={i <= value ? colors.star : colors.text} fill={i <= value ? colors.star : 'none'} strokeWidth={1.6} />
        </Pressable>
      ))}
    </View>
  );
}

function FlowScreen({
  onBack,
  children,
  footer,
}: {
  onBack?: () => void;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const { colors, isDark } = useAppTheme();
  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      {onBack ? (
        <Pressable onPress={onBack} hitSlop={12} style={styles.back} accessibilityLabel="Back">
          <ArrowLeft size={26} color={colors.text} />
        </Pressable>
      ) : (
        <View style={styles.back} />
      )}
      <ScrollView contentContainerStyle={styles.flowContent} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      <View style={[styles.footer, { borderTopColor: colors.divider }]}>{footer}</View>
    </SafeAreaView>
  );
}

const finishToOrders = (navigation: Pick<Nav, 'reset'>) =>
  navigation.reset({ index: 0, routes: [{ name: 'CoffeeMain', params: { screen: 'Orders' } }] });

/* ------------------------------------------------------------------ */
/* Searching Driver                                                    */
/* ------------------------------------------------------------------ */

function SlideToCancel({ onCancel }: { onCancel: () => void }) {
  const { colors } = useAppTheme();
  const x = useRef(new Animated.Value(0)).current;
  const [width, setWidth] = useState(0);
  const KNOB = 52;
  const max = Math.max(0, width - KNOB - 12);

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderMove: (_, g) => x.setValue(Math.max(0, Math.min(max, g.dx))),
        onPanResponderRelease: (_, g) => {
          if (g.dx > max * 0.75) {
            Animated.timing(x, { toValue: max, duration: 120, useNativeDriver: true }).start(onCancel);
          } else {
            Animated.spring(x, { toValue: 0, useNativeDriver: true }).start();
          }
        },
      }),
    [max, onCancel, x],
  );

  return (
    <View
      style={[styles.slider, { backgroundColor: colors.dialog }]}
      onLayout={e => setWidth(e.nativeEvent.layout.width)}
      accessibilityRole="adjustable"
      accessibilityLabel="Slide to cancel"
      accessibilityActions={[{ name: 'activate', label: 'Cancel search' }]}
      onAccessibilityAction={onCancel}>
      <Text style={[styles.sliderText, { color: colors.text }]}>{'>>'}  Slide to Cancel</Text>
      <Animated.View {...responder.panHandlers} style={[styles.knob, { transform: [{ translateX: x }] }]}>
        <X size={22} color="#FFFFFF" />
      </Animated.View>
    </View>
  );
}

export function SearchingDriverScreen({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'SearchingDriver'>) {
  const { colors } = useAppTheme();
  const map = useMapColors();
  const insets = useSafeAreaInsets();
  const { profile } = useApp();
  const pulse = useRef(new Animated.Value(0)).current;
  const { orderId } = route.params;

  useEffect(() => {
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1800, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    loop.start();
    const found = setTimeout(() => {
      tripStart.set(orderId, Date.now());
      navigation.replace('DriverTracking', { orderId });
    }, SEARCH_MS);
    return () => {
      loop.stop();
      clearTimeout(found);
    };
  }, [navigation, orderId, pulse]);

  const initials = `${profile.firstName[0] ?? ''}${profile.lastName[0] ?? ''}`.toUpperCase();
  const ring = (delay: number) => ({
    opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5 - delay * 0.15, 0] }),
    transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1 + delay * 0.4, 2.4 + delay * 0.4] }) }],
  });

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <Svg style={StyleSheet.absoluteFill} viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice" opacity={0.55}>
        <Streets {...map} />
      </Svg>
      <View style={[styles.searchHeader, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Back">
          <ArrowLeft size={26} color={colors.text} />
        </Pressable>
        <Text style={[styles.searchTitle, { color: colors.text }]}>Searching Driver</Text>
        <View style={styles.spacer} />
      </View>
      <View style={styles.searchTop}>
        <View style={styles.scooter}>
          <View style={styles.speedLines}>
            {[18, 26, 14].map((w, i) => (
              <View key={i} style={[styles.speedLine, { width: w, backgroundColor: colors.primary }]} />
            ))}
          </View>
          <Bike size={52} color={colors.primary} />
        </View>
        <Text style={[styles.searchText, { color: colors.text }]}>Finding you a nearby driver...</Text>
        <Text style={[styles.searchSub, { color: colors.textMuted }]}>This may take a few seconds...</Text>
      </View>
      <View style={styles.radar}>
        {[0, 1].map(i => (
          <Animated.View key={i} style={[styles.ring, { backgroundColor: colors.primary }, ring(i)]} />
        ))}
        <View style={[styles.radarInner, { backgroundColor: colors.primary }]}>
          <View style={[styles.center, styles.userBubble, { backgroundColor: colors.dialog }]}>
            <Text style={[styles.userText, { color: colors.text }]}>{initials}</Text>
          </View>
        </View>
      </View>
      <View style={[styles.sliderWrap, { bottom: insets.bottom + 40 }]}>
        <SlideToCancel onCancel={() => navigation.goBack()} />
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Driver tracking (to shop -> to you -> arrived)                      */
/* ------------------------------------------------------------------ */

export function DriverTrackingScreen({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'DriverTracking'>) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { cancelOrder, completeDelivery } = useStore();
  const { orderId } = route.params;
  if (!tripStart.has(orderId)) {
    tripStart.set(orderId, Date.now());
  }
  const [trip, setTrip] = useState(() => tripState(orderId));
  // Modals render above every screen — only show "arrived" while this screen is on top.
  const focused = useIsFocused();

  useEffect(() => {
    const t = setInterval(() => setTrip(tripState(orderId)), 120);
    return () => clearInterval(t);
  }, [orderId]);

  const routePts = trip.stage === 'toShop' ? ROUTE_TO_SHOP : ROUTE_TO_USER;
  const title =
    trip.stage === 'toShop'
      ? 'Driver is heading to the Coffee Shop...'
      : 'The driver is on his way to your location...';

  const arrivedOk = () => {
    completeDelivery(orderId, DELIVERY_POINTS);
    tripStart.delete(orderId);
    navigation.replace('EarnPoints', { orderId });
  };

  const cancel = () =>
    confirmCancel(() => {
      cancelOrder(orderId);
      tripStart.delete(orderId);
      finishToOrders(navigation);
    });

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <View style={styles.root}>
        <RouteMap route={routePts} progress={trip.progress} driverLabel={DRIVER.initials} driverColor={DRIVER.color} />
        <Pressable
          onPress={() => navigation.goBack()}
          style={[styles.mapBack, styles.mapBackBg, { top: insets.top + 12 }]}
          accessibilityLabel="Back">
          <ChevronLeft size={24} color="#1A1C22" />
        </Pressable>
        <View style={[styles.locate, { backgroundColor: colors.primary }]}>
          <Crosshair size={22} color="#FFFFFF" />
        </View>
      </View>

      <View style={[styles.trackSheet, { backgroundColor: colors.dialog, paddingBottom: insets.bottom + 16 }]}>
        <View style={[styles.handle, { backgroundColor: colors.dotInactive }]} />
        <Text style={[styles.trackTitle, { color: colors.text }]}>{title}</Text>
        <Rule />
        <Pressable
          onPress={() => navigation.navigate('DriverInfo', { orderId })}
          style={styles.driverRow}
          accessibilityRole="button"
          accessibilityLabel={`Driver ${DRIVER.name}, see details`}>
          <DriverAvatar />
          <View style={styles.flex}>
            <Text style={[styles.driverName, { color: colors.text }]}>{DRIVER.name}</Text>
            <Text style={[styles.driverSub, { color: colors.textMuted }]}>{DRIVER.vehicle}</Text>
          </View>
          <View style={styles.driverRight}>
            <View style={styles.ratingRow}>
              <Text style={[styles.driverName, { color: colors.text }]}>{DRIVER.rating}</Text>
              <Star size={16} color={colors.star} fill={colors.star} />
            </View>
            <Text style={[styles.driverSub, { color: colors.textMuted }]}>{DRIVER.plate}</Text>
          </View>
        </Pressable>
        <Rule />
        <DriverActions orderId={orderId} onCancel={cancel} />
      </View>

      <SuccessModal
        visible={focused && trip.stage === 'arrived'}
        icon="check"
        title="Driver Has Arrived!"
        message="The driver has arrived and brought your order."
        onRequestClose={arrivedOk}
        actions={<PillButton title="OK" onPress={arrivedOk} />}
      />
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Driver Information                                                  */
/* ------------------------------------------------------------------ */

export function DriverInfoScreen({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'DriverInfo'>) {
  const { colors, isDark } = useAppTheme();
  const { cancelOrder } = useStore();
  const { orderId } = route.params;
  const stats = [
    { Icon: Star, value: String(DRIVER.lifetimeRating), label: 'Ratings' },
    { Icon: ShoppingBag, value: String(DRIVER.orders), label: 'Orders' },
    { Icon: Clock, value: String(DRIVER.years), label: 'Years' },
  ];
  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <View style={styles.infoHeader}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Back">
          <ArrowLeft size={26} color={colors.text} />
        </Pressable>
        <Text style={[styles.searchTitle, { color: colors.text }]}>Driver Information</Text>
        <View style={styles.spacer} />
      </View>
      <ScrollView contentContainerStyle={styles.infoContent}>
        <View style={styles.centerCol}>
          <DriverAvatar size={120} />
          <Text style={[styles.infoName, { color: colors.text }]}>{DRIVER.name}</Text>
          <Pressable onPress={() => Clipboard.setString(DRIVER.phone)} style={styles.copyRow} accessibilityLabel="Copy phone number">
            <Text style={[styles.infoPhone, { color: colors.text }]}>{DRIVER.phone}</Text>
            <Copy size={16} color={colors.text} />
          </Pressable>
        </View>
        <Card style={styles.gap}>
          <View style={styles.statsRow}>
            {stats.map(s => (
              <View key={s.label} style={styles.stat}>
                <View style={[styles.statIcon, { borderColor: colors.border }]}>
                  <s.Icon size={20} color={colors.text} />
                </View>
                <Text style={[styles.statValue, { color: colors.text }]}>{s.value}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>{s.label}</Text>
              </View>
            ))}
          </View>
        </Card>
        <Card style={styles.gap}>
          <KV label="Member Since" value={DRIVER.memberSince} />
          <KV label="Motorcycle Model" value={DRIVER.vehicle} />
          <KV label="Plate Number" value={DRIVER.plate} />
        </Card>
      </ScrollView>
      <View style={[styles.footer, { borderTopColor: colors.divider }]}>
        <DriverActions
          orderId={orderId}
          onCancel={() =>
            confirmCancel(() => {
              cancelOrder(orderId);
              tripStart.delete(orderId);
              finishToOrders(navigation);
            })
          }
        />
      </View>
    </SafeAreaView>
  );
}

/* ------------------------------------------------------------------ */
/* Post-delivery: points -> mood -> rate driver -> tip -> rate shop    */
/* ------------------------------------------------------------------ */

export function EarnPointsScreen({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'EarnPoints'>) {
  const { colors } = useAppTheme();
  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 5, useNativeDriver: true }).start();
  }, [pop]);
  const scale = pop.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });
  return (
    <FlowScreen footer={<PillButton title="OK" onPress={() => navigation.replace('Mood', route.params)} />}>
      <View style={styles.celebrate}>
        <Svg width={300} height={200} viewBox="0 0 300 200" style={StyleSheet.absoluteFill}>
          {[
            [40, 40, '#7C5CFF'],
            [250, 50, '#00B265'],
            [30, 150, '#FFB020'],
            [270, 150, '#F75555'],
            [150, 20, '#22D3EE'],
          ].map(([cx, cy, c], i) =>
            Array.from({ length: 10 }, (_, k) => {
              const a = (k / 10) * Math.PI * 2;
              return (
                <Path
                  key={`${i}-${k}`}
                  d={`M ${Number(cx) + Math.cos(a) * 6} ${Number(cy) + Math.sin(a) * 6} L ${Number(cx) + Math.cos(a) * 22} ${Number(cy) + Math.sin(a) * 22}`}
                  stroke={String(c)}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />
              );
            }),
          )}
          {[
            [110, 120, '#F75555'],
            [190, 130, '#7C5CFF'],
            [150, 160, '#00B265'],
            [90, 170, '#FFB020'],
            [215, 175, '#22D3EE'],
          ].map(([cx, cy, c], i) => (
            <Circle key={`c${i}`} cx={Number(cx)} cy={Number(cy)} r={5} fill={String(c)} />
          ))}
        </Svg>
        <Animated.Text style={[styles.party, { transform: [{ scale }] }]}>🎉🎊</Animated.Text>
      </View>
      <Text style={[styles.flowTitle, { color: colors.text }]}>Congratulations!</Text>
      <Text style={[styles.flowText, { color: colors.textMuted }]}>
        You earn {DELIVERY_POINTS} points from this order. You can see the points on the {APP_NAME} Points menu.
      </Text>
    </FlowScreen>
  );
}

export function MoodScreen({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'Mood'>) {
  const { colors } = useAppTheme();
  const { saveFeedback } = useStore();
  const [mood, setMood] = useState<string | null>(null);
  const next = () => navigation.replace('RateDriver', route.params);
  return (
    <FlowScreen
      onBack={next}
      footer={
        <View style={styles.twoBtns}>
          <PillButton title="Cancel" variant="secondary" onPress={next} style={styles.flex} />
          <PillButton
            title="Submit"
            disabled={!mood}
            onPress={() => {
              saveFeedback(route.params.orderId, { mood: mood ?? undefined });
              next();
            }}
            style={styles.flex}
          />
        </View>
      }>
      <Text style={[styles.flowTitle, { color: colors.text }]}>What's Your Mood!</Text>
      <Text style={[styles.flowText, { color: colors.textMuted }]}>about this order?</Text>
      <View style={styles.moodGrid}>
        {MOODS.map(m => {
          const active = m.label === mood;
          return (
            <Pressable
              key={m.label}
              onPress={() => setMood(m.label)}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              accessibilityLabel={m.label}
              style={[styles.moodTile, active && { borderColor: colors.primary, backgroundColor: colors.inputFocus }]}>
              <Text style={styles.moodEmoji}>{m.emoji}</Text>
            </Pressable>
          );
        })}
      </View>
    </FlowScreen>
  );
}

export function RateDriverScreen({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'RateDriver'>) {
  const { colors } = useAppTheme();
  const { orders, saveFeedback } = useStore();
  const { startCall } = useCalls();
  const [rating, setRating] = useState(0);
  const order = orders.find(o => o.id === route.params.orderId);
  const shop = order ? findShop(order.shopId) : undefined;
  const skip = () => navigation.replace('RateShop', route.params);
  return (
    <FlowScreen
      onBack={skip}
      footer={
        <View style={styles.twoBtns}>
          <PillButton title="Cancel" variant="secondary" onPress={skip} style={styles.flex} />
          <PillButton
            title="Submit"
            disabled={rating === 0}
            onPress={() => {
              saveFeedback(route.params.orderId, { driverRating: rating });
              navigation.replace('Tip', { ...route.params, rating });
            }}
            style={styles.flex}
          />
        </View>
      }>
      <View style={styles.centerCol}>
        <DriverAvatar size={150} />
      </View>
      <Text style={[styles.flowTitle, { color: colors.text }]}>Let's rate your driver's delivery service</Text>
      <Text style={[styles.flowText, { color: colors.textMuted }]}>
        How was the delivery of your order from {shop?.name ?? APP_NAME}?
      </Text>
      <Stars value={rating} onChange={setRating} />
      <Rule style={styles.ruleGap} />
      <Text style={[styles.flowText, { color: colors.text }]}>Haven't received your order?</Text>
      <Pressable
        onPress={() =>
          startCall({ roomId: deliveryRoomId(route.params.orderId), role: 'customer', video: false, peerName: DRIVER.name })
        }
        hitSlop={8}>
        <Text style={[styles.link, { color: colors.primary }]}>Call your driver</Text>
      </Pressable>
    </FlowScreen>
  );
}

export function TipScreen({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'Tip'>) {
  const { colors } = useAppTheme();
  const { payTip } = useStore();
  const { startCall } = useCalls();
  const [amount, setAmount] = useState<number | null>(2);
  const { orderId, rating } = route.params;
  const next = () => navigation.replace('RateShop', { orderId });
  const pay = () => {
    if (!amount) {
      return;
    }
    if (!payTip(orderId, amount)) {
      Alert.alert('Not enough balance', 'Top up your wallet to add a tip.');
      return;
    }
    next();
  };
  return (
    <FlowScreen
      onBack={next}
      footer={
        <View style={styles.twoBtns}>
          <PillButton title="No, Thanks!" variant="secondary" onPress={next} style={styles.flex} />
          <PillButton title="Pay Tip" onPress={pay} disabled={!amount} style={styles.flex} />
        </View>
      }>
      <View style={styles.centerCol}>
        <DriverAvatar size={150} />
      </View>
      <Text style={[styles.flowTitle, { color: colors.text }]}>
        {rating >= 5 ? 'Wow 5 Star! 🤩' : `Thanks for the ${rating} star${rating > 1 ? 's' : ''}!`}
      </Text>
      <Text style={[styles.flowText, { color: colors.textMuted }]}>
        Do you want to add additional tip to make your driver's day?
      </Text>
      <View style={styles.tipGrid}>
        {TIP_AMOUNTS.map(a => {
          const active = a === amount;
          return (
            <Pressable
              key={a}
              onPress={() => setAmount(a)}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              style={[
                styles.tip,
                { borderColor: active ? colors.primary : colors.border },
                active && { backgroundColor: colors.primary },
              ]}>
              <Text style={[styles.tipText, { color: active ? colors.onPrimary : colors.text }]}>${a}</Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        onPress={() => startCall({ roomId: deliveryRoomId(orderId), role: 'customer', video: false, peerName: DRIVER.name })}
        hitSlop={8}>
        <Text style={[styles.link, { color: colors.primary }]}>Call your driver</Text>
      </Pressable>
    </FlowScreen>
  );
}

export function RateShopScreen({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'RateShop'>) {
  const { colors } = useAppTheme();
  const { orders, saveFeedback } = useStore();
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const order = orders.find(o => o.id === route.params.orderId);
  const shop = order ? findShop(order.shopId) : undefined;
  const done = () => navigation.replace('FeedbackThanks');
  return (
    <FlowScreen
      onBack={done}
      footer={
        <View style={styles.twoBtns}>
          <PillButton title="Cancel" variant="secondary" onPress={done} style={styles.flex} />
          <PillButton
            title="Submit"
            disabled={rating === 0}
            onPress={() => {
              // TODO: send the review to the shop-reviews API.
              saveFeedback(route.params.orderId, { shopRating: rating, review: review.trim() });
              done();
            }}
            style={styles.flex}
          />
        </View>
      }>
      <View style={styles.centerCol}>
        <View style={[styles.shopPhoto, { backgroundColor: shop?.tint ?? colors.surface }]}>
          {shop ? <Image source={{ uri: shop.image }} style={StyleSheet.absoluteFill} /> : null}
        </View>
      </View>
      <Text style={[styles.flowTitle, { color: colors.text }]}>Enjoyed your coffee?</Text>
      <Text style={[styles.flowText, { color: colors.textMuted }]}>Rate the shop, your feedback is matters.</Text>
      <Stars value={rating} onChange={setRating} />
      <Rule style={styles.ruleGap} />
      <Text style={[styles.reviewLabel, { color: colors.text }]}>Leave your review</Text>
      <TextInput
        value={review}
        onChangeText={setReview}
        placeholder={`Amazing coffee shop with a variety of options. I enjoyed the "Classic Brew" 🥰`}
        placeholderTextColor={colors.placeholder}
        selectionColor={colors.primary}
        multiline
        maxLength={500}
        style={[styles.review, { backgroundColor: colors.surface, color: colors.text }]}
      />
    </FlowScreen>
  );
}

export function FeedbackThanksScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'FeedbackThanks'>) {
  const { colors } = useAppTheme();
  return (
    <FlowScreen footer={<PillButton title="OK" onPress={() => finishToOrders(navigation)} />}>
      <View style={styles.thanks}>
        <View style={[styles.thanksIcon, { backgroundColor: colors.primary }]}>
          <Check size={44} color="#FFFFFF" strokeWidth={3.5} />
        </View>
        <Text style={[styles.flowTitle, { color: colors.text }]}>Thank you for your feedback!</Text>
        <Text style={[styles.flowText, { color: colors.textMuted }]}>See you on the next order!</Text>
      </View>
    </FlowScreen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  centerCol: { alignItems: 'center' },
  avatarText: { color: '#FFFFFF', fontWeight: '900' },
  pressed: { opacity: 0.75 },
  spacer: { width: 26 },
  gap: { marginTop: 16 },
  // searching
  searchHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24 },
  searchTitle: { fontSize: 22, fontWeight: '800' },
  searchTop: { alignItems: 'center', marginTop: 36 },
  scooter: { flexDirection: 'row', alignItems: 'center' },
  speedLines: { gap: 6, marginRight: 6 },
  speedLine: { height: 4, borderRadius: 2, alignSelf: 'flex-end' },
  searchText: { fontSize: 20, fontWeight: '800', marginTop: 24 },
  searchSub: { fontSize: 14, marginTop: 12 },
  radar: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 110, height: 110, borderRadius: 55 },
  radarInner: { width: 110, height: 110, borderRadius: 55, alignItems: 'center', justifyContent: 'center' },
  userBubble: { width: 84, height: 84, borderRadius: 42 },
  userText: { fontSize: 26, fontWeight: '900' },
  sliderWrap: { position: 'absolute', left: 60, right: 60 },
  slider: { height: 64, borderRadius: 32, justifyContent: 'center', paddingHorizontal: 6 },
  sliderText: { textAlign: 'center', fontSize: 15, fontWeight: '600', marginLeft: 40 },
  knob: {
    position: 'absolute',
    left: 6,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F75555',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // tracking
  mapBack: { position: 'absolute', left: 20, width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  mapBackBg: { backgroundColor: '#BDEBD2' },
  locate: { position: 'absolute', right: 20, bottom: 24, width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  trackSheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 24, paddingTop: 10 },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, marginBottom: 16 },
  trackTitle: { fontSize: 17, fontWeight: '800' },
  driverRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  driverName: { fontSize: 16, fontWeight: '800' },
  driverSub: { fontSize: 12, marginTop: 6 },
  driverRight: { alignItems: 'flex-end' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionsRow: { flexDirection: 'row', justifyContent: 'center', gap: 28, paddingTop: 4 },
  roundAction: { width: 60, height: 60, borderRadius: 30, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  // driver info
  infoHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingTop: 12, paddingBottom: 16 },
  infoContent: { paddingHorizontal: 24, paddingBottom: 24 },
  infoName: { fontSize: 22, fontWeight: '800', marginTop: 16 },
  copyRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  infoPhone: { fontSize: 15 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  stat: { alignItems: 'center' },
  statIcon: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontSize: 18, fontWeight: '800', marginTop: 12 },
  statLabel: { fontSize: 12, marginTop: 6 },
  // flow
  back: { paddingHorizontal: 24, paddingTop: 12, height: 50, justifyContent: 'center' },
  flowContent: { paddingHorizontal: 24, paddingBottom: 24, alignItems: 'stretch', flexGrow: 1 },
  flowTitle: { fontSize: 24, fontWeight: '800', textAlign: 'center', marginTop: 24, lineHeight: 34 },
  flowText: { fontSize: 15, lineHeight: 23, textAlign: 'center', marginTop: 12 },
  footer: { borderTopWidth: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 },
  twoBtns: { flexDirection: 'row', gap: 12 },
  celebrate: { height: 200, width: 300, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginTop: 40 },
  party: { fontSize: 72 },
  moodGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 24, rowGap: 14 },
  moodTile: { width: '31%', aspectRatio: 1, borderRadius: 16, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  moodEmoji: { fontSize: 52 },
  stars: { flexDirection: 'row', justifyContent: 'center', gap: 14, marginTop: 24 },
  ruleGap: { marginVertical: 24 },
  link: { fontSize: 15, fontWeight: '800', textAlign: 'center', marginTop: 12 },
  tipGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginTop: 24, marginBottom: 12 },
  tip: { width: 56, height: 56, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  tipText: { fontSize: 16, fontWeight: '800' },
  shopPhoto: { width: 170, height: 170, borderRadius: 16, overflow: 'hidden' },
  reviewLabel: { fontSize: 15, fontWeight: '700', marginBottom: 10 },
  review: { minHeight: 110, borderRadius: 16, padding: 16, fontSize: 15, textAlignVertical: 'top' },
  thanks: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  thanksIcon: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
});
