import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useAppTheme } from '../../context/ThemeContext';

/** ghost = transparent with a green outline and green text (e.g. "Cancel Order"). */
type Variant = 'primary' | 'secondary' | 'outline' | 'ghost';

type Props = {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Rounded pill button used across splash / onboarding / auth screens. Theme aware. */
export default function PillButton({
  title,
  onPress,
  variant = 'primary',
  disabled,
  icon,
  style,
}: Props) {
  const { colors } = useAppTheme();

  const bg =
    variant === 'primary'
      ? colors.primary
      : variant === 'secondary'
      ? colors.secondaryButton
      : variant === 'ghost'
      ? 'transparent'
      : colors.surface;
  const fg =
    variant === 'primary'
      ? colors.onPrimary
      : variant === 'secondary'
      ? colors.onSecondaryButton
      : variant === 'ghost'
      ? colors.primary
      : colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: bg },
        variant === 'outline' && { borderWidth: 1, borderColor: colors.border },
        variant === 'ghost' && { borderWidth: 1.5, borderColor: colors.primary },
        variant === 'primary' && pressed && { backgroundColor: colors.primaryPressed },
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}>
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <Text style={[styles.text, { color: fg }]} numberOfLines={1} adjustsFontSizeToFit>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 56,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    flexDirection: 'row',
  },
  icon: { position: 'absolute', left: 22 },
  text: { fontSize: 16, fontWeight: '700', letterSpacing: 0.2 },
  pressed: { transform: [{ scale: 0.985 }] },
  disabled: { opacity: 0.5 },
});
