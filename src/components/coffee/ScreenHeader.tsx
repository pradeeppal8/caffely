import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ArrowLeft, Info, Search, X } from 'lucide-react-native';
import { useAppTheme } from '../../context/ThemeContext';

type Props = {
  title: string;
  onBack: () => void;
  /** Shows a search icon that turns the header into a search field. */
  onSearch?: (query: string) => void;
  /** Shows an (i) icon on the right. */
  onInfo?: () => void;
};

/** "← Title  [icon]" header used by the account sub-screens. */
export default function ScreenHeader({ title, onBack, onSearch, onInfo }: Props) {
  const { colors } = useAppTheme();
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');

  const close = () => {
    setSearching(false);
    setQuery('');
    onSearch?.('');
  };

  if (searching) {
    return (
      <View style={styles.header}>
        <View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
          <Search size={18} color={colors.placeholder} />
          <TextInput
            autoFocus
            value={query}
            onChangeText={t => {
              setQuery(t);
              onSearch?.(t);
            }}
            placeholder={`Search ${title.toLowerCase()}`}
            placeholderTextColor={colors.placeholder}
            selectionColor={colors.primary}
            returnKeyType="search"
            style={[styles.searchInput, { color: colors.text }]}
          />
          <Pressable onPress={close} hitSlop={10} accessibilityLabel="Close search">
            <X size={18} color={colors.text} />
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.header}>
      <Pressable onPress={onBack} hitSlop={12} accessibilityLabel="Back">
        <ArrowLeft size={26} color={colors.text} />
      </Pressable>
      <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
        {title}
      </Text>
      {onSearch ? (
        <Pressable onPress={() => setSearching(true)} hitSlop={12} accessibilityLabel="Search">
          <Search size={24} color={colors.text} />
        </Pressable>
      ) : onInfo ? (
        <Pressable onPress={onInfo} hitSlop={12} accessibilityLabel="Info">
          <Info size={24} color={colors.text} />
        </Pressable>
      ) : (
        <View style={styles.spacer} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
    minHeight: 64,
  },
  title: { flex: 1, fontSize: 22, fontWeight: '800', textAlign: 'center', marginHorizontal: 12 },
  spacer: { width: 26 },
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
});
