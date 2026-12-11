import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ChevronDown,
  ChevronUp,
  Coffee,
  CupSoda,
  Heart,
  Minus,
  Plus,
  Share2,
  X,
} from 'lucide-react-native';
import PillButton from '../../components/auth/PillButton';
import ProductImage from '../../components/coffee/ProductImage';
import { useAppTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import { useStore } from '../../context/StoreContext';
import useKeyboardPadding from '../../hooks/useKeyboardPadding';

/** Nearest shop — where items picked outside a shop page are ordered from. */
const DEFAULT_SHOP_ID = 's1';
import { formatPrice, SHOP_MENU } from '../../data/coffee';
import {
  ADD_ON_GROUPS,
  AddOnGroup,
  formatAddOn,
  SIZES,
  SizeKey,
  TEMPERATURES,
  Temperature,
} from '../../data/coffeeOptions';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductDetail'>;

type Selections = Record<AddOnGroup['key'], string[]>;

const MAX_QTY = 20;

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

function SectionLabel({ children }: { children: React.ReactNode }) {
  const { colors } = useAppTheme();
  return <Text style={[styles.sectionLabel, { color: colors.text }]}>{children}</Text>;
}

function Divider() {
  const { colors } = useAppTheme();
  return <View style={[styles.divider, { backgroundColor: colors.divider }]} />;
}

/** Square selectable tile (Hot/Iced, Tall/Grande/Venti). */
function OptionTile({
  selected,
  onPress,
  icon,
  label,
  sub,
  wide,
}: {
  selected: boolean;
  onPress: () => void;
  icon: React.ReactNode;
  label: string;
  sub?: string;
  wide?: boolean;
}) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={sub ? `${label}, ${sub}` : label}
      style={[
        styles.tile,
        wide ? styles.tileWide : styles.tileSquare,
        { backgroundColor: colors.surface, borderColor: colors.surface },
        selected && { borderColor: colors.primary, backgroundColor: colors.inputFocus },
      ]}>
      {icon}
      <Text style={[styles.tileLabel, { color: colors.text }]}>{label}</Text>
      {sub ? <Text style={[styles.tileSub, { color: colors.textMuted }]}>{sub}</Text> : null}
    </Pressable>
  );
}

function Radio({ selected }: { selected: boolean }) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.radio, { borderColor: colors.primary }]}>
      {selected ? <View style={[styles.radioDot, { backgroundColor: colors.primary }]} /> : null}
    </View>
  );
}

function AddOnSection({
  group,
  selected,
  onToggle,
}: {
  group: AddOnGroup;
  selected: string[];
  onToggle: (id: string) => void;
}) {
  const { colors } = useAppTheme();
  const [open, setOpen] = useState(true);
  const Chevron = open ? ChevronUp : ChevronDown;

  return (
    <View>
      <Pressable
        onPress={() => setOpen(o => !o)}
        style={styles.groupHeader}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}>
        <Text style={[styles.sectionLabel, styles.noMargin, { color: colors.text }]}>
          {group.title}{' '}
          <Text style={[styles.optional, { color: colors.textMuted }]}>(Optional)</Text>
        </Text>
        <View style={styles.row}>
          <Text style={[styles.max, { color: colors.primary }]}>Max {group.max}</Text>
          <Chevron size={18} color={colors.primary} strokeWidth={2.5} />
        </View>
      </Pressable>
      {open
        ? group.options.map(o => {
            const isOn = selected.includes(o.id);
            return (
              <Pressable
                key={o.id}
                onPress={() => onToggle(o.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected: isOn }}
                style={styles.addOnRow}>
                <Text style={[styles.addOnName, { color: colors.text }]}>{o.name}</Text>
                <Text style={[styles.addOnPrice, { color: colors.text }]}>{formatAddOn(o.price)}</Text>
                <Radio selected={isOn} />
              </Pressable>
            );
          })
        : null}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Screen                                                              */
/* ------------------------------------------------------------------ */

export default function ProductDetailScreen({ navigation, route }: Props) {
  const { colors, isDark } = useAppTheme();
  const { basket, addLine, updateLine } = useStore();
  const { padding: keyboardPadding, onLayout: onKeyboardLayout } = useKeyboardPadding();
  const { lineId, shopId: paramShopId } = route.params;
  // Editing an existing basket line (from Checkout) pre-fills every choice.
  const editing = lineId ? basket.lines.find(l => l.lineId === lineId) : undefined;
  const itemId = editing?.itemId ?? route.params.itemId;
  const item = SHOP_MENU.find(m => m.id === itemId) ?? SHOP_MENU[0];
  const isCoffee = item.category === 'coffee';

  const [qty, setQty] = useState(editing?.qty ?? 1);
  const { isFavorite, toggleFavorite } = useApp();
  const favorite = isFavorite(item.id);
  const [temperature, setTemperature] = useState<Temperature | null>(editing?.temperature ?? null);
  const [size, setSize] = useState<SizeKey | null>(editing?.size ?? null);
  const [addOns, setAddOns] = useState<Selections>(
    editing?.addOns ?? { milk: [], syrup: [], topping: [] },
  );
  const [notes, setNotes] = useState(editing?.notes ?? '');

  const toggleAddOn = (group: AddOnGroup, id: string) =>
    setAddOns(prev => {
      const current = prev[group.key];
      if (current.includes(id)) {
        return { ...prev, [group.key]: current.filter(x => x !== id) };
      }
      // At the limit: replace the oldest pick (max 1 behaves like a radio group).
      const next = current.length >= group.max ? [...current.slice(1), id] : [...current, id];
      return { ...prev, [group.key]: next };
    });

  // Coffee needs a temperature and a size before it can be added.
  const ready = !isCoffee || (temperature !== null && size !== null);

  const unitPrice = useMemo(() => {
    const sizePrice = SIZES.find(s => s.key === size)?.price ?? 0;
    const extras = ADD_ON_GROUPS.reduce(
      (sum, g) =>
        sum +
        g.options.filter(o => addOns[g.key].includes(o.id)).reduce((s, o) => s + o.price, 0),
      0,
    );
    return item.price + sizePrice + extras;
  }, [item.price, size, addOns]);

  const total = ready ? unitPrice * qty : 0;

  const addToBasket = () => {
    const line = {
      itemId: item.id,
      qty,
      temperature: isCoffee ? temperature : null,
      size: isCoffee ? size : null,
      addOns,
      notes: notes.trim(),
    };
    if (editing) {
      updateLine(editing.lineId, line);
      navigation.goBack();
      return;
    }
    // Items ordered from Home / Popular Menu go to the shop already in the basket, else the nearest shop.
    const targetShop = paramShopId ?? basket.shopId ?? DEFAULT_SHOP_ID;
    const add = () => {
      addLine(targetShop, line);
      navigation.goBack();
    };
    if (basket.shopId && basket.shopId !== targetShop && basket.lines.length > 0) {
      Alert.alert(
        'Start a new basket?',
        'Your basket has items from another shop. Adding this will clear it.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Start New', style: 'destructive', onPress: add },
        ],
      );
      return;
    }
    add();
  };

  const share = () =>
    Share.share({ message: `${item.name} — ${formatPrice(item.price)}` }).catch(() => {});

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <View style={[styles.flex, { paddingBottom: keyboardPadding }]} onLayout={onKeyboardLayout}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Close">
            <X size={26} color={colors.text} />
          </Pressable>
          <View style={styles.headerRight}>
            <Pressable
              onPress={() => toggleFavorite(item.id)}
              hitSlop={10}
              accessibilityLabel={favorite ? 'Remove from favorites' : 'Add to favorites'}>
              <Heart
                size={24}
                color={favorite ? colors.danger : colors.text}
                fill={favorite ? colors.danger : 'none'}
              />
            </Pressable>
            <Pressable onPress={share} hitSlop={10} accessibilityLabel="Share">
              <Share2 size={24} color={colors.text} />
            </Pressable>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {/* product photo */}
          <View style={[styles.hero, { backgroundColor: colors.isDark ? colors.surfaceAlt : colors.surface }]}>
            <ProductImage item={item} size={250} />
          </View>

          {/* name, price, quantity */}
          <View style={styles.titleRow}>
            <View style={styles.flex}>
              <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
              <Text style={[styles.price, { color: colors.primary }]}>{formatPrice(item.price)}</Text>
            </View>
            <View style={styles.stepper}>
              <Pressable
                onPress={() => setQty(q => Math.max(1, q - 1))}
                disabled={qty <= 1}
                accessibilityLabel="Decrease quantity"
                style={[styles.stepBtn, { borderColor: colors.primary }, qty <= 1 && styles.dim]}>
                <Minus size={16} color={colors.primary} strokeWidth={3} />
              </Pressable>
              <Text style={[styles.qty, { color: colors.text }]}>{qty}</Text>
              <Pressable
                onPress={() => setQty(q => Math.min(MAX_QTY, q + 1))}
                disabled={qty >= MAX_QTY}
                accessibilityLabel="Increase quantity"
                style={[styles.stepBtn, { borderColor: colors.primary }, qty >= MAX_QTY && styles.dim]}>
                <Plus size={16} color={colors.primary} strokeWidth={3} />
              </Pressable>
            </View>
          </View>

          {isCoffee ? (
            <>
              <Divider />
              <SectionLabel>Available in</SectionLabel>
              <View style={styles.tiles}>
                {TEMPERATURES.map(t => (
                  <OptionTile
                    key={t.key}
                    selected={temperature === t.key}
                    onPress={() => setTemperature(t.key)}
                    label={t.label}
                    icon={
                      t.key === 'hot' ? (
                        <Coffee size={24} color={colors.text} />
                      ) : (
                        <CupSoda size={24} color={colors.text} />
                      )
                    }
                  />
                ))}
              </View>

              <Divider />
              <SectionLabel>Size</SectionLabel>
              <View style={styles.tiles}>
                {SIZES.map((s, i) => (
                  <OptionTile
                    key={s.key}
                    wide
                    selected={size === s.key}
                    onPress={() => setSize(s.key)}
                    label={s.label}
                    sub={s.price === 0 ? 'Free' : `+ ${s.price.toFixed(2)}`}
                    icon={<CupSoda size={18 + i * 4} color={colors.text} />}
                  />
                ))}
              </View>

              {ADD_ON_GROUPS.map(g => (
                <View key={g.key}>
                  <Divider />
                  <AddOnSection
                    group={g}
                    selected={addOns[g.key]}
                    onToggle={id => toggleAddOn(g, id)}
                  />
                </View>
              ))}
            </>
          ) : null}

          <Divider />
          <SectionLabel>Notes</SectionLabel>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Example: No added cream"
            placeholderTextColor={colors.placeholder}
            selectionColor={colors.primary}
            multiline
            maxLength={200}
            style={[styles.notes, { backgroundColor: colors.surface, color: colors.text }]}
          />
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: colors.divider }]}>
          <View style={styles.totalBox}>
            <Text style={[styles.totalLabel, { color: colors.textMuted }]}>Total price</Text>
            <Text style={[styles.total, { color: colors.text }]}>
              {total === 0 ? '$0' : formatPrice(total)}
            </Text>
          </View>
          <PillButton
            title={editing ? 'Update Basket' : 'Add to Basket'}
            onPress={addToBasket}
            disabled={!ready}
            style={styles.flex}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerRight: { flexDirection: 'row', gap: 20 },
  content: { paddingHorizontal: 24, paddingBottom: 24 },
  hero: {
    height: 300,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', marginTop: 20 },
  name: { fontSize: 24, fontWeight: '800' },
  price: { fontSize: 16, fontWeight: '700', marginTop: 6 },
  stepper: { flexDirection: 'row', alignItems: 'center' },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dim: { opacity: 0.4 },
  qty: { fontSize: 18, fontWeight: '800', minWidth: 40, textAlign: 'center' },
  divider: { height: 1, marginVertical: 20 },
  sectionLabel: { fontSize: 18, fontWeight: '800', marginBottom: 16 },
  noMargin: { marginBottom: 0 },
  optional: { fontSize: 14, fontWeight: '400' },
  tiles: { flexDirection: 'row', gap: 12 },
  tile: {
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  tileSquare: { width: 88, height: 88 },
  tileWide: { flex: 1, height: 104 },
  tileLabel: { fontSize: 14, fontWeight: '700' },
  tileSub: { fontSize: 12, marginTop: -4 },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  max: { fontSize: 14, fontWeight: '700', marginRight: 6 },
  addOnRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  addOnName: { flex: 1, fontSize: 15, fontWeight: '600' },
  addOnPrice: { fontSize: 15, fontWeight: '600', marginRight: 16 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: { width: 12, height: 12, borderRadius: 6 },
  notes: {
    minHeight: 96,
    borderRadius: 14,
    padding: 16,
    fontSize: 15,
    textAlignVertical: 'top',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 12,
    gap: 20,
  },
  totalBox: { minWidth: 90 },
  totalLabel: { fontSize: 13 },
  total: { fontSize: 24, fontWeight: '800', marginTop: 4 },
});
