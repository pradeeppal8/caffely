import React from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { APP_MAX_WIDTH } from '../../hooks/useAppDimensions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check } from 'lucide-react-native';
import { useAppTheme } from '../../context/ThemeContext';

export type Country = { code: string; name: string; dial: string; flag: string };

export const COUNTRIES: Country[] = [
  { code: 'US', name: 'United States', dial: '+1', flag: '🇺🇸' },
  { code: 'IN', name: 'India', dial: '+91', flag: '🇮🇳' },
  { code: 'GB', name: 'United Kingdom', dial: '+44', flag: '🇬🇧' },
  { code: 'CA', name: 'Canada', dial: '+1', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', dial: '+61', flag: '🇦🇺' },
  { code: 'AE', name: 'United Arab Emirates', dial: '+971', flag: '🇦🇪' },
  { code: 'SA', name: 'Saudi Arabia', dial: '+966', flag: '🇸🇦' },
  { code: 'DE', name: 'Germany', dial: '+49', flag: '🇩🇪' },
  { code: 'FR', name: 'France', dial: '+33', flag: '🇫🇷' },
  { code: 'SG', name: 'Singapore', dial: '+65', flag: '🇸🇬' },
];

type Props = {
  visible: boolean;
  selected: Country;
  onSelect: (c: Country) => void;
  onClose: () => void;
};

/** Bottom sheet listing countries with flag + dial code. */
export default function CountryPicker({ visible, selected, onSelect, onClose }: Props) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" />
      <View
        style={[
          styles.sheet,
          { backgroundColor: colors.dialog, paddingBottom: insets.bottom + 12 },
        ]}>
        <View style={[styles.handle, { backgroundColor: colors.dotInactive }]} />
        <Text style={[styles.title, { color: colors.text }]}>Select Country</Text>
        <FlatList
          data={COUNTRIES}
          keyExtractor={c => c.code}
          renderItem={({ item }) => {
            const active = item.code === selected.code;
            return (
              <Pressable
                onPress={() => {
                  onSelect(item);
                  onClose();
                }}
                style={({ pressed }) => [
                  styles.row,
                  pressed && { backgroundColor: colors.surface },
                ]}>
                <Text style={styles.flag}>{item.flag}</Text>
                <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
                <Text style={[styles.dial, { color: colors.textMuted }]}>{item.dial}</Text>
                <View style={styles.check}>
                  {active ? <Check size={18} color={colors.primary} strokeWidth={3} /> : null}
                </View>
              </Pressable>
            );
          }}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: {
    width: '100%',
    maxWidth: APP_MAX_WIDTH,
    alignSelf: 'center',
    maxHeight: '60%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 10,
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, marginBottom: 14 },
  title: { fontSize: 18, fontWeight: '800', textAlign: 'center', marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, height: 54 },
  flag: { fontSize: 22, marginRight: 14 },
  name: { flex: 1, fontSize: 15, fontWeight: '600' },
  dial: { fontSize: 15, marginRight: 12 },
  check: { width: 20 },
});
