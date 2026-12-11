import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookOpen, Clock, Heart, House, LayoutGrid, LucideIcon } from 'lucide-react-native';
import { colors, radius } from '../theme';

const ICONS: Record<string, LucideIcon> = {
  Home: House,
  Prayer: Clock,
  Quran: BookOpen,
  Donate: Heart,
  More: LayoutGrid,
};

export const TAB_BAR_SPACE = 96;

/** Floating green pill tab bar. */
export default function TabBar({ state, navigation, descriptors }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const Icon = ICONS[route.name] ?? LayoutGrid;
          const { options } = descriptors[route.key];

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={options.title ?? route.name}
              style={styles.item}>
              <View style={[styles.iconWrap, focused && styles.iconActive]}>
                <Icon
                  size={20}
                  color={focused ? colors.goldLight : 'rgba(255,255,255,0.85)'}
                  strokeWidth={focused ? 2.2 : 1.8}
                />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16 },
  bar: {
    flexDirection: 'row',
    height: 60,
    borderRadius: radius.pill,
    backgroundColor: colors.green800,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', height: '100%' },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconActive: { backgroundColor: 'rgba(255,255,255,0.12)' },
});
