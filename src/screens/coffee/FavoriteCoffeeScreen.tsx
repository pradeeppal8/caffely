import React, { useMemo, useState } from 'react';
import { FlatList, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Heart } from 'lucide-react-native';
import ScreenHeader from '../../components/coffee/ScreenHeader';
import { MenuCard } from '../../components/coffee/HomeSections';
import { useAppTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import { SHOP_MENU } from '../../data/coffee';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'FavoriteCoffee'>;

export default function FavoriteCoffeeScreen({ navigation }: Props) {
  const { colors, isDark } = useAppTheme();
  const { favoriteIds } = useApp();
  const [query, setQuery] = useState('');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return favoriteIds
      .map(id => SHOP_MENU.find(m => m.id === id))
      .filter((m): m is NonNullable<typeof m> => !!m)
      .filter(m => !q || m.name.toLowerCase().includes(q));
  }, [favoriteIds, query]);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <ScreenHeader title="Favorite Coffee" onBack={() => navigation.goBack()} onSearch={setQuery} />
      <FlatList
        data={items}
        keyExtractor={m => m.id}
        numColumns={2}
        columnWrapperStyle={styles.column}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <MenuCard
            item={item}
            onPress={() => navigation.navigate('ProductDetail', { itemId: item.id })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Heart size={40} color={colors.primary} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {query ? 'No matches' : 'No favorites yet'}
            </Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              Tap the ♡ on any coffee to save it here.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { paddingHorizontal: 24, paddingBottom: 32, flexGrow: 1 },
  column: { justifyContent: 'space-between' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyTitle: { fontSize: 20, fontWeight: '800', marginTop: 16 },
  emptyText: { fontSize: 15, marginTop: 8 },
});
