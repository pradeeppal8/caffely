import React, { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { APP_MAX_WIDTH } from '../../hooks/useAppDimensions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useAppTheme } from '../../context/ThemeContext';

type Props = {
  visible: boolean;
  value: Date;
  minimumDate?: Date;
  maximumDate?: Date;
  onConfirm: (d: Date) => void;
  onClose: () => void;
};

/**
 * Native date picker.
 * Android: the system calendar dialog. iOS: a bottom sheet with a spinner + Cancel/Done.
 */
export default function DatePickerSheet({
  visible,
  value,
  minimumDate,
  maximumDate,
  onConfirm,
  onClose,
}: Props) {
  const { colors, isDark } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    if (!visible) {
      return;
    }
    setDraft(value);
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value,
        mode: 'date',
        minimumDate,
        maximumDate,
        onValueChange: (_event, date) => {
          onConfirm(date);
          onClose();
        },
        onDismiss: onClose,
      });
    }
    // Only react to the sheet being opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (Platform.OS === 'android') {
    return null;
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" />
      <View style={[styles.sheet, { backgroundColor: colors.dialog, paddingBottom: insets.bottom + 8 }]}>
        <View style={[styles.bar, { borderBottomColor: colors.divider }]}>
          <Pressable onPress={onClose} hitSlop={10}>
            <Text style={[styles.action, { color: colors.textMuted }]}>Cancel</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              onConfirm(draft);
              onClose();
            }}
            hitSlop={10}>
            <Text style={[styles.action, styles.done, { color: colors.primary }]}>Done</Text>
          </Pressable>
        </View>
        <DateTimePicker
          value={draft}
          mode="date"
          display="spinner"
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          themeVariant={isDark ? 'dark' : 'light'}
          textColor={colors.text}
          onValueChange={(_, d) => setDraft(d)}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: { width: '100%', maxWidth: APP_MAX_WIDTH, alignSelf: 'center', borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  action: { fontSize: 16, fontWeight: '600' },
  done: { fontWeight: '800' },
});
