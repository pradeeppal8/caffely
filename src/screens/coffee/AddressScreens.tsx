import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  GestureResponderEvent,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAppDimensions } from '../../hooks/useAppDimensions';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ArrowLeft,
  ChevronDown,
  Crosshair,
  EllipsisVertical,
  MapPin,
  MapPinned,
  Plus,
  Search,
  Share2,
  Star,
  Trash2,
  X,
} from 'lucide-react-native';
import PillButton from '../../components/auth/PillButton';
import { AuthField, Checkbox } from '../../components/auth/FormControls';
import CountryPicker, { COUNTRIES, Country } from '../../components/auth/CountryPicker';
import StylizedMap from '../../components/commerce/StylizedMap';
import { Badge, Card, Rule } from '../../components/commerce/Ui';
import { useAppTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import { useStore } from '../../context/StoreContext';
import { Address, PLACES, Place } from '../../data/account';
import useKeyboardPadding from '../../hooks/useKeyboardPadding';
import type { RootStackParamList } from '../../navigation/types';

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function useFullName() {
  const { profile } = useApp();
  return `${profile.firstName} ${profile.lastName}`.trim();
}

/** "+91 98765 43210" -> { country: India, number: "98765 43210" } */
function splitPhone(phone: string): { country: Country; number: string } {
  const match = [...COUNTRIES]
    .sort((a, b) => b.dial.length - a.dial.length)
    .find(c => phone.startsWith(c.dial + ' ') || phone === c.dial);
  return match
    ? { country: match, number: phone.slice(match.dial.length).trim() }
    : { country: COUNTRIES[0], number: phone };
}

function Header({
  title,
  left,
  right,
}: {
  title: string;
  left: React.ReactNode;
  right?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.header}>
      <View style={styles.headerSide}>{left}</View>
      <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
        {title}
      </Text>
      <View style={[styles.headerSide, styles.headerRight]}>{right}</View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Saved Address                                                       */
/* ------------------------------------------------------------------ */

type MenuState = { address: Address; x: number; y: number } | null;

function AddressCard({
  address,
  onChange,
  onMenu,
}: {
  address: Address;
  onChange: () => void;
  onMenu: (e: GestureResponderEvent) => void;
}) {
  const { colors } = useAppTheme();
  const fullName = useFullName();
  const recipient = address.recipient || fullName;
  return (
    <Card>
      <View style={styles.cardHead}>
        <Text style={[styles.cardLabel, { color: colors.text }]} numberOfLines={1}>
          {address.label}
        </Text>
        {address.primary ? <Badge label="Main address" /> : null}
        <View style={styles.flex} />
        <Pressable
          onPress={() =>
            Share.share({ message: `${address.label}: ${recipient} (${address.phone})\n${address.line}` }).catch(
              () => {},
            )
          }
          hitSlop={10}
          accessibilityLabel={`Share ${address.label}`}>
          <Share2 size={20} color={colors.text} />
        </Pressable>
      </View>
      <Rule />
      <Text style={[styles.recipient, { color: colors.text }]}>
        {recipient}
        <Text style={[styles.phone, { color: colors.textMuted }]}>{`  ( ${address.phone} )`}</Text>
      </Text>
      <Text style={[styles.line, { color: colors.textMuted }]}>{address.line}</Text>
      <View style={styles.pinRow}>
        <MapPinned size={14} color={colors.textMuted} />
        <Text style={[styles.pinText, { color: colors.textMuted }]}>Pinpoint already</Text>
      </View>
      <View style={styles.cardActions}>
        <PillButton title="Change Address" variant="ghost" onPress={onChange} style={styles.changeBtn} />
        {!address.primary ? (
          <Pressable
            onPress={onMenu}
            style={[styles.moreBtn, { borderColor: colors.primary }]}
            accessibilityRole="button"
            accessibilityLabel={`More options for ${address.label}`}>
            <EllipsisVertical size={18} color={colors.primary} />
          </Pressable>
        ) : null}
      </View>
    </Card>
  );
}

export function SavedAddressScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'SavedAddress'>) {
  const { colors, isDark } = useAppTheme();
  const { width } = useAppDimensions();
  const { addresses, setPrimaryAddress, deleteAddress } = useStore();
  const [menu, setMenu] = useState<MenuState>(null);

  // Primary first, like the design.
  const sorted = useMemo(() => [...addresses].sort((a, b) => Number(b.primary) - Number(a.primary)), [addresses]);

  const MENU_W = 230;
  const confirmDelete = (a: Address) =>
    Alert.alert('Delete address?', `"${a.label}" will be removed.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteAddress(a.id) },
    ]);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <Header
        title="Saved Address"
        left={
          <Pressable onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Back">
            <ArrowLeft size={26} color={colors.text} />
          </Pressable>
        }
        right={
          <Pressable onPress={() => navigation.navigate('AddAddress', {})} hitSlop={12} accessibilityLabel="Add new address">
            <Plus size={26} color={colors.text} />
          </Pressable>
        }
      />
      <FlatList
        data={sorted}
        keyExtractor={a => a.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <AddressCard
            address={item}
            onChange={() => navigation.navigate('AddAddress', { addressId: item.id })}
            onMenu={e =>
              setMenu({
                address: item,
                x: Math.min(e.nativeEvent.pageX - MENU_W + 20, width - MENU_W - 16),
                y: e.nativeEvent.pageY + 20,
              })
            }
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MapPin size={40} color={colors.primary} />
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>No saved addresses yet.</Text>
          </View>
        }
      />

      {/* ⋮ popover */}
      <Modal visible={!!menu} transparent animationType="fade" onRequestClose={() => setMenu(null)}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setMenu(null)} accessibilityLabel="Close menu" />
        {menu ? (
          <View style={[styles.menu, { left: menu.x, top: menu.y, width: MENU_W, backgroundColor: colors.dialog, borderColor: colors.border }]}>
            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setPrimaryAddress(menu.address.id);
                setMenu(null);
              }}>
              <Star size={18} color={colors.text} />
              <Text style={[styles.menuText, { color: colors.text }]}>Set As Primary Address</Text>
            </Pressable>
            <Pressable
              style={styles.menuItem}
              onPress={() => {
                const a = menu.address;
                setMenu(null);
                confirmDelete(a);
              }}>
              <Trash2 size={18} color={colors.danger} />
              <Text style={[styles.menuText, { color: colors.danger }]}>Delete Address</Text>
            </Pressable>
          </View>
        ) : null}
      </Modal>
    </SafeAreaView>
  );
}

/* ------------------------------------------------------------------ */
/* Add New Address (map)                                               */
/* ------------------------------------------------------------------ */

export function AddAddressScreen({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'AddAddress'>) {
  const { colors, isDark } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { addresses } = useStore();
  const fullName = useFullName();
  const editing = route.params?.addressId ? addresses.find(a => a.id === route.params.addressId) : undefined;

  const [place, setPlace] = useState<Place>(
    () => PLACES.find(p => p.line === editing?.line) ?? PLACES[0],
  );
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? PLACES.filter(p => `${p.city} ${p.line}`.toLowerCase().includes(q)) : PLACES;
  }, [query]);

  const nearest = (p: { x: number; y: number }) =>
    PLACES.reduce((best, cur) =>
      Math.hypot(cur.x - p.x, cur.y - p.y) < Math.hypot(best.x - p.x, best.y - p.y) ? cur : best,
    );

  const initials = fullName
    .split(/\s+/)
    .map(s => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <View style={{ paddingTop: insets.top, backgroundColor: colors.background }}>
        {searching ? (
          <View style={styles.header}>
            <View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
              <Search size={18} color={colors.placeholder} />
              <TextInput
                autoFocus
                value={query}
                onChangeText={setQuery}
                placeholder="Search address"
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
          </View>
        ) : (
          <Header
            title={editing ? 'Change Address' : 'Add New Address'}
            left={
              <Pressable onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Close">
                <X size={26} color={colors.text} />
              </Pressable>
            }
            right={
              <Pressable onPress={() => setSearching(true)} hitSlop={12} accessibilityLabel="Search address">
                <Search size={24} color={colors.text} />
              </Pressable>
            }
          />
        )}
      </View>

      <View style={styles.flex}>
        <StylizedMap pin={place} pinLabel={initials || '•'} onPressMap={p => setPlace(nearest(p))} />
        <Pressable
          onPress={() => setPlace(PLACES[0])}
          style={[styles.locate, { backgroundColor: colors.primary }]}
          accessibilityRole="button"
          accessibilityLabel="Use my current location">
          <Crosshair size={22} color="#FFFFFF" />
        </Pressable>

        {searching ? (
          <View style={[styles.results, { backgroundColor: colors.dialog, borderColor: colors.border }]}>
            <FlatList
              data={results}
              keyExtractor={p => p.id}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => {
                    setPlace(item);
                    setSearching(false);
                    setQuery('');
                  }}
                  style={styles.resultRow}>
                  <MapPin size={18} color={colors.primary} />
                  <View style={styles.flex}>
                    <Text style={[styles.resultCity, { color: colors.text }]}>{item.city}</Text>
                    <Text style={[styles.resultLine, { color: colors.textMuted }]}>{item.line}</Text>
                  </View>
                </Pressable>
              )}
              ListEmptyComponent={<Text style={[styles.resultLine, styles.noResults, { color: colors.textMuted }]}>No places found.</Text>}
            />
          </View>
        ) : null}
      </View>

      <View style={[styles.mapSheet, { backgroundColor: colors.background, paddingBottom: insets.bottom + 12 }]}>
        <View style={[styles.handle, { backgroundColor: colors.dotInactive }]} />
        <Text style={[styles.city, { color: colors.text }]}>{place.city}</Text>
        <Text style={[styles.sheetLine, { color: colors.textMuted }]}>{place.line}</Text>
        <PillButton
          title="Select Location & Continue Fill Address"
          onPress={() =>
            navigation.navigate('AddressDetails', { line: place.line, addressId: editing?.id })
          }
          style={styles.sheetBtn}
        />
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Address Details form                                                */
/* ------------------------------------------------------------------ */

export function AddressDetailsScreen({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'AddressDetails'>) {
  const { colors, isDark } = useAppTheme();
  const { addresses, saveAddress } = useStore();
  const fullName = useFullName();
  const { padding, onLayout } = useKeyboardPadding();
  const editing = route.params.addressId ? addresses.find(a => a.id === route.params.addressId) : undefined;
  const initialPhone = splitPhone(editing?.phone ?? '');

  const [label, setLabel] = useState(editing?.label ?? '');
  const [note, setNote] = useState(editing?.note ?? '');
  const [name, setName] = useState(editing?.recipient || fullName);
  const [country, setCountry] = useState<Country>(initialPhone.country);
  const [phone, setPhone] = useState(initialPhone.number);
  const [primary, setPrimary] = useState(editing?.primary ?? addresses.length === 0);
  const [pickerOpen, setPickerOpen] = useState(false);

  const digits = phone.replace(/\D/g, '');
  const valid = label.trim().length > 0 && name.trim().length >= 2 && digits.length >= 6;

  const save = () => {
    if (!valid) {
      return;
    }
    saveAddress({
      id: editing?.id,
      label: label.trim(),
      note: note.trim(),
      // Keep "follow the profile name" when the user didn't change it.
      recipient: name.trim() === fullName ? '' : name.trim(),
      phone: `${country.dial} ${phone.trim()}`,
      line: route.params.line,
      primary,
    });
    // React Navigation 7: navigate() would push a second list; popTo() goes back past the map.
    navigation.popTo('SavedAddress');
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <View style={[styles.flex, { paddingBottom: padding }]} onLayout={onLayout}>
        <Header
          title="Address Details"
          left={
            <Pressable onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Back">
              <ArrowLeft size={26} color={colors.text} />
            </Pressable>
          }
        />
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <View style={styles.addressTop}>
            <MapPin size={20} color={colors.primary} fill={colors.primary} stroke={colors.background} />
            <Text style={[styles.addressTopText, { color: colors.text }]}>{route.params.line}</Text>
          </View>
          <Rule />
          <AuthField label="Address Labels" value={label} onChangeText={setLabel} placeholder="e.g. Home, Work Office" maxLength={30} />
          <AuthField label="Note to Courier (optional)" value={note} onChangeText={setNote} placeholder="Note" maxLength={120} />
          <AuthField label="Recipient's Name" value={name} onChangeText={setName} placeholder="Full name" autoCapitalize="words" />
          <AuthField
            label="Recipient's Phone Number"
            icon={
              <Pressable onPress={() => setPickerOpen(true)} hitSlop={8} style={styles.countryBtn} accessibilityLabel={`Country code ${country.dial}`}>
                <Text style={styles.flag}>{country.flag}</Text>
                <ChevronDown size={14} color={colors.textMuted} />
                <Text style={[styles.dial, { color: colors.text }]}>{country.dial}</Text>
              </Pressable>
            }
            value={phone}
            onChangeText={t => setPhone(t.replace(/[^\d ]/g, ''))}
            placeholder="Phone Number"
            keyboardType="phone-pad"
            maxLength={18}
          />
          <View style={styles.primaryRow}>
            <Checkbox checked={primary} onChange={setPrimary} label="Set As Primary Address" />
          </View>
        </ScrollView>
        <View style={[styles.footer, { borderTopColor: colors.divider }]}>
          <PillButton title="Save" onPress={save} disabled={!valid} />
        </View>
      </View>
      <CountryPicker visible={pickerOpen} selected={country} onSelect={setCountry} onClose={() => setPickerOpen(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
    minHeight: 64,
  },
  headerSide: { width: 40 },
  headerRight: { alignItems: 'flex-end' },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 22, fontWeight: '800' },
  list: { paddingHorizontal: 24, paddingBottom: 32, gap: 16, flexGrow: 1 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cardLabel: { fontSize: 17, fontWeight: '800', flexShrink: 1 },
  recipient: { fontSize: 15, fontWeight: '800' },
  phone: { fontSize: 13, fontWeight: '400' },
  line: { fontSize: 13, marginTop: 8, lineHeight: 19 },
  pinRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  pinText: { fontSize: 12 },
  cardActions: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 },
  changeBtn: { flex: 1, height: 44 },
  moreBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  menu: { position: 'absolute', borderRadius: 16, borderWidth: 1, paddingVertical: 6, elevation: 8 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, height: 48 },
  menuText: { fontSize: 15, fontWeight: '700' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingTop: 80 },
  emptyText: { fontSize: 15 },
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
  locate: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  results: { position: 'absolute', left: 16, right: 16, top: 8, maxHeight: 320, borderRadius: 16, borderWidth: 1, elevation: 6 },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  resultCity: { fontSize: 15, fontWeight: '800' },
  resultLine: { fontSize: 12, marginTop: 2 },
  noResults: { padding: 16 },
  mapSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 24, paddingTop: 10, marginTop: -20 },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, marginBottom: 14 },
  city: { fontSize: 20, fontWeight: '800' },
  sheetLine: { fontSize: 14, marginTop: 6 },
  sheetBtn: { marginTop: 18 },
  form: { paddingHorizontal: 24, paddingBottom: 24 },
  addressTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  addressTopText: { flex: 1, fontSize: 15, fontWeight: '700' },
  countryBtn: { flexDirection: 'row', alignItems: 'center' },
  flag: { fontSize: 20, marginRight: 4 },
  dial: { fontSize: 15, fontWeight: '600', marginLeft: 10 },
  primaryRow: { marginTop: 24 },
  footer: { borderTopWidth: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 },
});
