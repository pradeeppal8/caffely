import React from 'react';
import { FlatList, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft } from 'lucide-react-native';
import { ShopCard } from '../../components/coffee/HomeSections';
import { useAppTheme } from '../../context/ThemeContext';
import { SHOPS } from '../../data/coffee';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'NearbyShops'>;

export default function NearbyShopsScreen({ navigation }: Props) {
  const { colors, isDark } = useAppTheme();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Back">
          <ArrowLeft size={26} color={colors.text} />
        </Pressable>
        <Text style={[styles.title, { color: colors.text }]}>Nearby Shop</Text>
        <View style={styles.headerSpacer} />
      </View>

      <FlatList
        data={SHOPS}
        keyExtractor={s => s.id}
        numColumns={2}
        columnWrapperStyle={styles.column}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ShopCard
            shop={item}
            style={styles.card}
            imageHeight={130}
            onPress={() => navigation.navigate('ShopDetail', { shopId: item.id })}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 20,
  },
  title: { fontSize: 22, fontWeight: '800' },
  headerSpacer: { width: 26 },
  list: { paddingHorizontal: 24, paddingBottom: 32 },
  column: { justifyContent: 'space-between' },
  card: { width: '47.5%', marginBottom: 22 },
});
