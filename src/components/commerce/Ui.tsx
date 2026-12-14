import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { APP_MAX_WIDTH } from '../../hooks/useAppDimensions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Clipboard from '@react-native-clipboard/clipboard';
import { ChevronRight, Copy } from 'lucide-react-native';
import { useAppTheme } from '../../context/ThemeContext';

/** Rounded surface block used to group checkout / order sections. */
export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, style]}>
      {children}
    </View>
  );
}

export function CardTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.cardTitleRow}>
      <Text style={[styles.cardTitle, { color: colors.text }]}>{children}</Text>
      {right}
    </View>
  );
}

export function Rule({ style }: { style?: ViewStyle }) {
  const { colors } = useAppTheme();
  return <View style={[styles.rule, { backgroundColor: colors.divider }, style]} />;
}

/** Icon + title/subtitle + chevron row (e.g. "Choose pick up time"). */
export function ActionRow({
  icon,
  title,
  subtitle,
  onPress,
  right,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  right?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.actionRow, pressed && { opacity: 0.7 }]}>
      <View style={[styles.actionIcon, { borderColor: colors.border }]}>{icon}</View>
      <View style={styles.flex}>
        <Text style={[styles.actionTitle, { color: colors.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.actionSub, { color: colors.textMuted }]}>{subtitle}</Text>
        ) : null}
      </View>
      {right ?? (onPress ? <ChevronRight size={20} color={colors.text} /> : null)}
    </Pressable>
  );
}

/** Label on the left, value on the right. */
export function KV({
  label,
  value,
  strong,
  valueStyle,
  right,
}: {
  label: string;
  value?: string;
  strong?: boolean;
  valueStyle?: TextStyle;
  right?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.kv}>
      <Text style={[styles.kvLabel, { color: strong ? colors.text : colors.textMuted }, strong && styles.bold]}>
        {label}
      </Text>
      {right ?? (
        <Text style={[styles.kvValue, { color: colors.text }, strong && styles.bold, valueStyle]}>{value}</Text>
      )}
    </View>
  );
}

/** KV row whose value can be copied (order / transaction ids). */
export function CopyKV({ label, value }: { label: string; value: string }) {
  const { colors } = useAppTheme();
  return (
    <KV
      label={label}
      right={
        <Pressable
          onPress={() => Clipboard.setString(value)}
          hitSlop={8}
          accessibilityLabel={`Copy ${label}`}
          style={styles.copyRow}>
          <Text style={[styles.kvValue, { color: colors.text }]}>{value}</Text>
          <Copy size={14} color={colors.primary} />
        </Pressable>
      }
    />
  );
}

export function Badge({ label, tone = 'outline' }: { label: string; tone?: 'outline' | 'solid' | 'danger' }) {
  const { colors } = useAppTheme();
  const color = tone === 'danger' ? colors.danger : colors.primary;
  return (
    <View
      style={[
        styles.badge,
        { borderColor: color },
        tone === 'solid' && { backgroundColor: color },
      ]}>
      <Text style={[styles.badgeText, { color: tone === 'solid' ? colors.onPrimary : color }]}>{label}</Text>
    </View>
  );
}

/** Two or three equal tabs with a green active pill. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  style,
}: {
  options: { key: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  style?: ViewStyle;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.segment, { backgroundColor: colors.surface }, style]}>
      {options.map(o => {
        const active = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.segmentItem, active && { backgroundColor: colors.primary }]}>
            <Text style={[styles.segmentText, { color: active ? colors.onPrimary : colors.text }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Bottom sheet with a grab handle, title and a sticky footer. */
export function Sheet({
  visible,
  title,
  onClose,
  footer,
  children,
  titleColor,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
  /** e.g. red for destructive sheets (Logout). */
  titleColor?: string;
}) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" />
      <View style={[styles.sheet, { backgroundColor: colors.dialog, paddingBottom: insets.bottom + 16 }]}>
        <View style={[styles.handle, { backgroundColor: colors.dotInactive }]} />
        <Text style={[styles.sheetTitle, { color: titleColor ?? colors.text }]}>{title}</Text>
        <Rule style={styles.sheetRule} />
        {children}
        {footer ? <View style={styles.sheetFooter}>{footer}</View> : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bold: { fontWeight: '800' },
  card: { borderRadius: 18, borderWidth: 1, padding: 16 },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardTitle: { fontSize: 17, fontWeight: '800' },
  rule: { height: 1, marginVertical: 12 },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 4 },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTitle: { fontSize: 16, fontWeight: '800' },
  actionSub: { fontSize: 12, marginTop: 4 },
  kv: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    gap: 12,
  },
  kvLabel: { fontSize: 13, flexShrink: 1 },
  kvValue: { fontSize: 13, fontWeight: '700' },
  copyRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  badge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  badgeText: { fontSize: 11, fontWeight: '700' },
  segment: { flexDirection: 'row', borderRadius: 12, padding: 4 },
  segmentItem: { flex: 1, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segmentText: { fontSize: 15, fontWeight: '700' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet: { width: '100%', maxWidth: APP_MAX_WIDTH, alignSelf: 'center', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 10, paddingHorizontal: 24 },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, marginBottom: 16 },
  sheetTitle: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
  sheetRule: { marginVertical: 16 },
  sheetFooter: { marginTop: 20 },
});
