import React from 'react';
import { Pressable, StyleSheet, Text, TextStyle, ViewStyle } from 'react-native';
import { colors, radius } from '../theme';

type Variant = 'primary' | 'gold' | 'outlineDanger' | 'ghost';

type Props = {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
};

export default function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  style,
  textStyle,
}: Props) {
  const v = variants[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        v.container,
        disabled && (variant === 'primary' ? styles.primaryDisabled : styles.disabled),
        pressed && !disabled && styles.pressed,
        style,
      ]}>
      <Text
        style={[
          styles.text,
          v.text,
          disabled && variant === 'primary' && styles.primaryDisabledText,
          textStyle,
        ]}>
        {title}
      </Text>
    </Pressable>
  );
}

const variants: Record<Variant, { container: ViewStyle; text: TextStyle }> = {
  primary: { container: { backgroundColor: colors.green800 }, text: { color: colors.white } },
  gold: { container: { backgroundColor: colors.gold }, text: { color: colors.white } },
  outlineDanger: {
    container: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.red },
    text: { color: colors.red },
  },
  ghost: { container: { backgroundColor: 'transparent' }, text: { color: colors.green800 } },
};

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  text: { fontSize: 16, fontWeight: '600' },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.5 },
  primaryDisabled: { backgroundColor: colors.green200 },
  primaryDisabledText: { color: colors.white },
});
