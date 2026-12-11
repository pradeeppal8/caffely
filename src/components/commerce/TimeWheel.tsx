import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAppTheme } from '../../context/ThemeContext';

const ITEM_H = 52;
const VISIBLE = 3;

const pad = (n: number) => String(n).padStart(2, '0');

function WheelColumn({
  count,
  value,
  onChange,
  label,
}: {
  count: number;
  value: number;
  onChange: (v: number) => void;
  label: string;
}) {
  const { colors } = useAppTheme();
  const ref = useRef<FlatList<number>>(null);
  const [current, setCurrent] = useState(value);
  const data = Array.from({ length: count }, (_, i) => i);

  useEffect(() => {
    // Jump to the initial value once laid out.
    const t = setTimeout(() => ref.current?.scrollToOffset({ offset: value * ITEM_H, animated: false }), 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const settle = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.max(0, Math.min(count - 1, Math.round(e.nativeEvent.contentOffset.y / ITEM_H)));
    setCurrent(i);
    onChange(i);
  };

  return (
    <FlatList
      ref={ref}
      data={data}
      keyExtractor={n => String(n)}
      style={styles.column}
      showsVerticalScrollIndicator={false}
      snapToInterval={ITEM_H}
      decelerationRate="fast"
      contentContainerStyle={styles.columnContent}
      getItemLayout={(_, i) => ({ length: ITEM_H, offset: ITEM_H * i, index: i })}
      onMomentumScrollEnd={settle}
      onScrollEndDrag={e => {
        // Android may not fire momentum end for slow drags.
        if (!e.nativeEvent.velocity || Math.abs(e.nativeEvent.velocity.y) < 0.05) {
          settle(e);
        }
      }}
      accessibilityLabel={label}
      renderItem={({ item }) => {
        const active = item === current;
        return (
          <View style={styles.item}>
            <Text
              style={[
                styles.itemText,
                { color: active ? colors.text : colors.textFaint },
                active && styles.itemActive,
              ]}>
              {pad(item)}
            </Text>
          </View>
        );
      }}
    />
  );
}

/** Hour : minute wheel (24h) with the middle row highlighted. */
export default function TimeWheel({
  hour,
  minute,
  onChange,
}: {
  hour: number;
  minute: number;
  onChange: (h: number, m: number) => void;
}) {
  const { colors } = useAppTheme();
  const h = useRef(hour);
  const m = useRef(minute);
  return (
    <View style={styles.wrap}>
      {/* surfaceAlt, not surface: the sheet itself is surface-coloured in dark mode. */}
      <View style={[styles.band, { backgroundColor: colors.surfaceAlt }]} pointerEvents="none" />
      <WheelColumn
        count={24}
        value={hour}
        label="Hour"
        onChange={v => {
          h.current = v;
          onChange(v, m.current);
        }}
      />
      <Text style={[styles.colon, { color: colors.text }]}>:</Text>
      <WheelColumn
        count={60}
        value={minute}
        label="Minute"
        onChange={v => {
          m.current = v;
          onChange(h.current, v);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    height: ITEM_H * VISIBLE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  band: { position: 'absolute', left: 0, right: 0, top: ITEM_H, height: ITEM_H, borderRadius: 12 },
  column: { width: 90, height: ITEM_H * VISIBLE, flexGrow: 0 },
  columnContent: { paddingVertical: ITEM_H },
  item: { height: ITEM_H, alignItems: 'center', justifyContent: 'center' },
  itemText: { fontSize: 20, fontWeight: '600' },
  itemActive: { fontSize: 26, fontWeight: '800' },
  colon: { fontSize: 26, fontWeight: '800', marginHorizontal: 16 },
});
